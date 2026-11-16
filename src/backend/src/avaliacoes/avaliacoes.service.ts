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
    if (
      !Number.isInteger(dados.nota) ||
      dados.nota < 1 ||
      dados.nota > 5
    ) {
      throw new BadRequestException(
        'A nota deve ser um número inteiro de 1 a 5.',
      );
    }

    if (
      !Number.isInteger(dados.id_reserva) ||
      !Number.isInteger(dados.id_usuario_avaliado)
    ) {
      throw new BadRequestException(
        'Resgate ou usuário avaliado inválido.',
      );
    }

    if (dados.id_usuario_avaliado === idUsuarioAvaliador) {
      throw new BadRequestException(
        'Você não pode avaliar a si mesmo.',
      );
    }

    const reserva = await this.reservaRepository.findOne({
      where: { id_reserva: dados.id_reserva },
    });

    if (!reserva) {
      throw new NotFoundException('Resgate não encontrado.');
    }

    if (reserva.status?.trim().toUpperCase() !== 'CONCLUIDO') {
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
    const idResgatante = reserva.id_usuario;

    // Quem doou é o proprietário do item.
    const idDoador = item.id_usuario;

    const ehDoador = idUsuarioAvaliador === idDoador;
    const ehResgatante = idUsuarioAvaliador === idResgatante;

    if (!ehDoador && !ehResgatante) {
      throw new ForbiddenException(
        'Você não participa deste resgate.',
      );
    }

    // Cada participante só pode avaliar a outra pessoa.
    const idUsuarioEsperado = ehDoador
      ? idResgatante
      : idDoador;

    if (dados.id_usuario_avaliado !== idUsuarioEsperado) {
      throw new ForbiddenException(
        'Você só pode avaliar a outra pessoa deste resgate.',
      );
    }

    const avaliacaoExistente = await this.avaliacaoRepository.findOne({
      where: {
        id_usuario_avaliador: idUsuarioAvaliador,
        id_reserva: dados.id_reserva,
      },
    });

    if (avaliacaoExistente) {
      throw new BadRequestException(
        'Você já avaliou este resgate.',
      );
    }

    const novaAvaliacao = this.avaliacaoRepository.create({
      nota: dados.nota,
      comentario: dados.comentario?.trim() || null,
      id_usuario_avaliador: idUsuarioAvaliador,
      id_usuario_avaliado: idUsuarioEsperado,
      id_reserva: dados.id_reserva,
    });

    return this.avaliacaoRepository.save(novaAvaliacao);
  }

  async listarDoUsuario(idUsuario: number) {
    return this.avaliacaoRepository.find({
      where: { id_usuario_avaliado: idUsuario },
      order: { data_avaliacao: 'DESC' },
    });
  }
}