import { BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { Repository } from 'typeorm';
import { CriarResgateDto } from './dto/criar-resgate.dto';
import { ReservaEntity } from './reserva.entity';
import { ItemEntity } from '../itens/item.entity';

@Injectable()
export class ResgatesService {
    constructor(
        @InjectRepository(ReservaEntity)
        private readonly reservaRepository: Repository<ReservaEntity>,

        @InjectRepository(ItemEntity)
        private readonly itemRepository: Repository<ItemEntity>,
    ) { }
    

    async criar(criarResgateDto: CriarResgateDto, idUsuario: number) {
        const codigoQr = randomBytes(24).toString('hex');
        const novaReserva = this.reservaRepository.create({
            ...criarResgateDto,
            id_usuario: idUsuario,
            status: 'PENDENTE',
            data_reserva: new Date(),
            qr_code: codigoQr,
        });

        const reservaSalva = await this.reservaRepository.save(novaReserva);

        return {
            mensagem: 'Reserva criada e salva no banco de dados com sucesso!',
            dados: reservaSalva,
        };
    }

   async listarTodos() {
  return await this.reservaRepository.find();
}

   async listarPorUsuario(idUsuario: number) {
    const reservas = await this.reservaRepository.find({
        where: { id_usuario: idUsuario },
        order: { data_reserva: 'DESC' },
    });

    return Promise.all(
        reservas.map(async (reserva) => {
            const item = await this.itemRepository.findOne({
                where: { id_item: reserva.id_item },
                relations: { categoria: true },
            });

            return {
                ...reserva,
                item: item
                    ? {
                        titulo: item.titulo,
                        foto: item.foto,
                        tipo_item: item.tipo_item,
                        categoria_nome: item.categoria?.nome,
                    }
                    : null,
            };
        }),
    );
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

    async confirmarRetirada(id: number, codigo: string) {
        const reserva = await this.buscarPorId(id);
        const codigoSalvo = reserva.qr_code;

        if (!codigoSalvo || !this.codigosIguais(codigoSalvo, codigo)) {
            throw new UnauthorizedException('QR Code inválido para esta reserva.');
        }

        if (reserva.status !== 'PENDENTE') {
            throw new ConflictException('Esta reserva já foi confirmada ou não está pendente.');
        }

        reserva.status = 'CONCLUIDO';
        const reservaAtualizada = await this.reservaRepository.save(reserva);

        return {
            mensagem: 'Retirada confirmada com sucesso.',
            dados: {
                id_reserva: reservaAtualizada.id_reserva,
                id_usuario_resgatante: reservaAtualizada.id_usuario,
                id_item: reservaAtualizada.id_item,
                status: reservaAtualizada.status,
            },
        };
    }

    private codigosIguais(codigoSalvo: string, codigoRecebido: string) {
        const salvo = Buffer.from(codigoSalvo, 'utf8');
        const recebido = Buffer.from(codigoRecebido, 'utf8');

        return salvo.length === recebido.length && timingSafeEqual(salvo, recebido);
    }
}
