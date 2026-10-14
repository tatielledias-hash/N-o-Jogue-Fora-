import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CriarResgateDto } from './dto/criar-resgate.dto';
import { ReservaEntity } from './reserva.entity';

@Injectable()
export class ResgatesService {
    constructor(
        @InjectRepository(ReservaEntity)
        private readonly reservaRepository: Repository<ReservaEntity>,
    ) { }

    async criar(criarResgateDto: CriarResgateDto) {
        const novaReserva = this.reservaRepository.create({
            ...criarResgateDto,
            status: 'PENDENTE',
            data_reserva: new Date(),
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
        const reserva = await this.buscarPorId(id);

        reserva.status = novoStatus;
        return await this.reservaRepository.save(reserva);
    }
}