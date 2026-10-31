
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
  ) {}

  async criar(
    idUsuarioAvaliador: number,
    dados: CriarAvaliacaoDto,
  ) {
    if (!Number.isInteger(dados.nota) || dados.nota < 1 || dados.nota > 5) {
      throw new BadRequestException('A nota deve ser um número inteiro de 1 a 5.');
    }

    if (
      !Number.isInteger(dados.id_reserva) ||
      !Number.isInteger(dados.id_usuario_avaliado)
    ) {
      throw new BadRequestException('Resgate ou usuário avaliado inválido.');
    }

    if (dados.id_usuario_avaliado === idUsuarioAvaliador) {
      throw new BadRequestException('Você não pode avaliar a si mesmo.');
    }

    const reserva = await this.reservaRepository.findOne({
      where: { id_reserva: dados.id_reserva },
    });

    if (!reserva) {
      throw new NotFoundException('Resgate não encontrado.');
    }

    if (reserva.status?.toUpperCase() !== 'CONCLUIDO') {
      throw new BadRequestException(
        'Só é possível avaliar um resgate concluído.',
      );
    }

    if (reserva.id_usuario !== idUsuarioAvaliador) {
      throw new ForbiddenException(
        'Você não pode avaliar usando um resgate de outro usuário.',
      );
    }

    const avaliacaoExistente = await this.avaliacaoRepository.findOne({
      where: {
        id_usuario_avaliador: idUsuarioAvaliador,
        id_reserva: dados.id_reserva,
      },
    });

    if (avaliacaoExistente) {
      throw new BadRequestException('Você já avaliou este resgate.');
    }

    const novaAvaliacao = this.avaliacaoRepository.create({
      nota: dados.nota,
      comentario: dados.comentario?.trim() || null,
      id_usuario_avaliador: idUsuarioAvaliador,
      id_usuario_avaliado: dados.id_usuario_avaliado,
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
