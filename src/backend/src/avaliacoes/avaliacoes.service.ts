import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AvaliacaoEntity } from './avaliacao.entity';
import { ReservaEntity } from '../resgates/reserva.entity';
import { ItemEntity } from '../itens/item.entity';

interface CriarAvaliacaoDto {
  nota: number;
  comentario?: string;
  id_usuario_avaliado: number;
  id_reserva: number;
}

function normalizarStatus(status?: string | null): string {
  return String(status ?? '')
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

@Injectable()
export class AvaliacoesService {
  constructor(
    @InjectRepository(AvaliacaoEntity)
    private readonly avaliacaoRepository: Repository<AvaliacaoEntity>,

    @InjectRepository(ReservaEntity)
    private readonly reservaRepository: Repository<ReservaEntity>,

    @InjectRepository(ItemEntity)
    private readonly itemRepository: Repository<ItemEntity>,
  ) {}

  async criar(
    idUsuarioAvaliador: number,
    dados: CriarAvaliacaoDto,
  ) {
    const avaliadorId = Number(idUsuarioAvaliador);
    const nota = Number(dados?.nota);
    const idReserva = Number(dados?.id_reserva);
    const idUsuarioAvaliado = Number(dados?.id_usuario_avaliado);

    if (
      !Number.isInteger(avaliadorId) ||
      avaliadorId <= 0
    ) {
      throw new BadRequestException('Usuário avaliador inválido.');
    }

    if (
      !Number.isInteger(nota) ||
      nota < 1 ||
      nota > 5
    ) {
      throw new BadRequestException(
        'A nota deve ser um número inteiro de 1 a 5.',
      );
    }

    if (
      !Number.isInteger(idReserva) ||
      idReserva <= 0 ||
      !Number.isInteger(idUsuarioAvaliado) ||
      idUsuarioAvaliado <= 0
    ) {
      throw new BadRequestException(
        'Resgate ou usuário avaliado inválido.',
      );
    }

    if (idUsuarioAvaliado === avaliadorId) {
      throw new BadRequestException(
        'Você não pode avaliar a si mesmo.',
      );
    }

    const reserva = await this.reservaRepository.findOne({
      where: { id_reserva: idReserva },
    });

    if (!reserva) {
      throw new NotFoundException('Resgate não encontrado.');
    }

    const statusNormalizado = normalizarStatus(reserva.status);
    if (
      statusNormalizado !== 'CONCLUIDO' &&
      statusNormalizado !== 'CONCLUIDA'
    ) {
      throw new BadRequestException(
        'Só é possível avaliar uma retirada concluída.',
      );
    }

    const item = await this.itemRepository.findOne({
      where: { id_item: reserva.id_item },
    });

    if (!item) {
      throw new NotFoundException('Item não encontrado.');
    }

    // Quem solicitou é o usuário registrado na reserva.
    const idResgatante = Number(reserva.id_usuario);

    // Quem doou é o proprietário do item.
    const idDoador = Number(item.id_usuario);

    const ehDoador = avaliadorId === idDoador;
    const ehResgatante = avaliadorId === idResgatante;

    if (!ehDoador && !ehResgatante) {
      throw new ForbiddenException(
        'Você não participa deste resgate.',
      );
    }

    // Cada participante só pode avaliar a outra pessoa.
    const idUsuarioEsperado = ehDoador
      ? idResgatante
      : idDoador;

    if (idUsuarioAvaliado !== idUsuarioEsperado) {
      throw new ForbiddenException(
        'Você só pode avaliar a outra pessoa deste resgate.',
      );
    }

    const avaliacaoExistente = await this.avaliacaoRepository.findOne({
      where: {
        id_usuario_avaliador: avaliadorId,
        id_reserva: idReserva,
      },
    });

    if (avaliacaoExistente) {
      throw new BadRequestException(
        'Você já avaliou este resgate.',
      );
    }

    const novaAvaliacao = this.avaliacaoRepository.create({
      nota,
      comentario: dados.comentario?.trim() || null,
      id_usuario_avaliador: avaliadorId,
      id_usuario_avaliado: idUsuarioEsperado,
      id_reserva: idReserva,
    });

    return this.avaliacaoRepository.save(novaAvaliacao);
  }

  async listarDoUsuario(idUsuario: number) {
    return this.avaliacaoRepository.find({
      where: { id_usuario_avaliado: Number(idUsuario) },
      order: { data_avaliacao: 'DESC' },
    });
  }
}