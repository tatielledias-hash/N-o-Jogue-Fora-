import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { In, Repository } from 'typeorm';
import { CriarResgateDto } from './dto/criar-resgate.dto';
import { ReservaEntity } from './reserva.entity';
import { AvaliacaoEntity } from '../avaliacoes/avaliacao.entity';
import { ItemEntity, StatusItem } from '../itens/item.entity';
import { UsuarioEntity } from '../usuarios/usuario.entity';

@Injectable()
export class ResgatesService {
  constructor(
    @InjectRepository(ReservaEntity)
    private readonly reservaRepository: Repository<ReservaEntity>,
    @InjectRepository(ItemEntity)
    private readonly itemRepository: Repository<ItemEntity>,
    @InjectRepository(UsuarioEntity)
    private readonly usuarioRepository: Repository<UsuarioEntity>,
    @InjectRepository(AvaliacaoEntity)
    private readonly avaliacaoRepository: Repository<AvaliacaoEntity>,
  ) {}

  async criar(criarResgateDto: CriarResgateDto, idUsuario: number) {
    const item = await this.itemRepository.findOne({
      where: { id_item: criarResgateDto.id_item },
    });

    if (!item) {
      throw new NotFoundException('Item não encontrado.');
    }

    if (item.status !== StatusItem.DISPONIVEL) {
      throw new ConflictException(
        'Este item não está mais disponível para resgate.',
      );
    }

    const fichas = criarResgateDto.fichas_utilizadas === 0 ? 0 : 1;

    const usuario = await this.usuarioRepository.findOne({
      where: { id_usuario: idUsuario },
    });

    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    if (fichas > 0 && Number(usuario.saldo_fichas ?? 0) < fichas) {
      throw new BadRequestException('Saldo de fichas insuficiente.');
    }

    const codigoQr = randomBytes(24).toString('hex');
    const novaReserva = this.reservaRepository.create({
      ...criarResgateDto,
      fichas_utilizadas: fichas,
      id_usuario: idUsuario,
      status: 'PENDENTE',
      data_reserva: new Date(),
      qr_code: codigoQr,
    });

    const reservaSalva = await this.reservaRepository.save(novaReserva);

    if (fichas > 0) {
      usuario.saldo_fichas = Number(usuario.saldo_fichas ?? 0) - fichas;
      await this.usuarioRepository.save(usuario);
    }

    item.status = StatusItem.RESERVADO;
    await this.itemRepository.save(item);

    return {
      mensagem: 'Reserva criada e salva no banco de dados com sucesso!',
      dados: reservaSalva,
    };
  }

  async listarTodos() {
    return await this.reservaRepository.find();
  }

  async listarPorUsuario(idUsuario: number) {
    const itensDoados = await this.itemRepository.find({
      where: { id_usuario: idUsuario },
    });

    const idsItensDoados = itensDoados.map((item) => item.id_item);

    const condicoes =
      idsItensDoados.length > 0
        ? [{ id_usuario: idUsuario }, { id_item: In(idsItensDoados) }]
        : [{ id_usuario: idUsuario }];

    const reservas = await this.reservaRepository.find({
      where: condicoes,
      order: { data_reserva: 'DESC' },
    });

    return Promise.all(
      reservas.map(async (reserva) => {
        const item = await this.itemRepository.findOne({
          where: { id_item: reserva.id_item },
          relations: { categoria: true },
        });

        if (!item) {
          return null;
        }

        const ehResgatante = reserva.id_usuario === idUsuario;
        const ehDoador = item.id_usuario === idUsuario;

        const idUsuarioAvaliado = ehDoador
          ? reserva.id_usuario
          : item.id_usuario;

        const usuarioAvaliado = await this.usuarioRepository.findOne({
          where: { id_usuario: idUsuarioAvaliado },
        });

        const avaliacaoExistente = await this.avaliacaoRepository.findOne({
          where: {
            id_usuario_avaliador: idUsuario,
            id_reserva: reserva.id_reserva,
          },
        });

        return {
          ...reserva,
          item: {
            id_item: item.id_item,
            titulo: item.titulo,
            foto: item.foto,
            tipo_item: item.tipo_item,
            categoria_nome: item.categoria?.nome,
          },
          eh_resgatante: ehResgatante,
          eh_doador: ehDoador,
          id_usuario_avaliado: idUsuarioAvaliado,
          nome_usuario_avaliado: usuarioAvaliado?.nome ?? 'Usuário',
          ja_avaliou: !!avaliacaoExistente,
        };
      }),
    ).then((resultado) => resultado.filter(Boolean));
  }

  async buscarPorId(id: number) {
    const reserva = await this.reservaRepository.findOne({
      where: { id_reserva: id },
    });

    if (!reserva) {
      throw new NotFoundException(`Reserva com ID ${id} não foi encontrada.`);
    }

    return reserva;
  }

  async detalhar(id: number, idUsuario: number) {
    const reserva = await this.buscarPorId(id);
    const item = await this.itemRepository.findOne({
      where: { id_item: reserva.id_item },
    });

    const ehResgatante = reserva.id_usuario === idUsuario;
    const ehDoador = item?.id_usuario === idUsuario;

    if (!ehResgatante && !ehDoador) {
      throw new ForbiddenException('Você não tem acesso a este resgate.');
    }

    const { qr_code, ...dados } = reserva;

    return {
      ...dados,
      qr_code: ehResgatante ? qr_code : undefined,
      eh_resgatante: ehResgatante,
      eh_doador: ehDoador,
    };
  }

  async atualizarStatus(id: number, novoStatus: string) {
    if (novoStatus === 'CONCLUIDO') {
      throw new BadRequestException(
        'Use a confirmação do QR Code para concluir uma reserva.',
      );
    }

    const reserva = await this.buscarPorId(id);

    reserva.status = novoStatus;
    return await this.reservaRepository.save(reserva);
  }

  async confirmarRetirada(id: number, codigo: string, idUsuario: number) {
    const reserva = await this.buscarPorId(id);
    const item = await this.itemRepository.findOne({
      where: { id_item: reserva.id_item },
    });

    if (!item || item.id_usuario !== idUsuario) {
      throw new ForbiddenException(
        'Somente o doador pode confirmar a retirada.',
      );
    }

    const codigoSalvo = reserva.qr_code;

    if (!codigoSalvo || !this.codigosIguais(codigoSalvo, codigo)) {
      throw new UnauthorizedException('QR Code inválido para esta reserva.');
    }

    if (reserva.status !== 'PENDENTE') {
      throw new ConflictException(
        'Esta reserva já foi confirmada ou não está pendente.',
      );
    }

    reserva.status = 'CONCLUIDO';
    const reservaAtualizada = await this.reservaRepository.save(reserva);

    item.status = StatusItem.DOADO;
    await this.itemRepository.save(item);

    const doador = await this.usuarioRepository.findOne({
      where: { id_usuario: idUsuario },
    });

    if (doador) {
      doador.saldo_fichas = Number(doador.saldo_fichas ?? 0) + 1;
      await this.usuarioRepository.save(doador);
    }

    return {
      mensagem: 'Retirada confirmada com sucesso.',
      dados: {
        id_reserva: reservaAtualizada.id_reserva,
        id_usuario_resgatante: reservaAtualizada.id_usuario,
        id_item: reservaAtualizada.id_item,
        status: reservaAtualizada.status,
        saldo_fichas_doador: doador?.saldo_fichas,
      },
    };
  }

  private codigosIguais(codigoSalvo: string, codigoRecebido: string) {
    const salvo = Buffer.from(codigoSalvo, 'utf8');
    const recebido = Buffer.from(codigoRecebido, 'utf8');

    return salvo.length === recebido.length && timingSafeEqual(salvo, recebido);
  }
}