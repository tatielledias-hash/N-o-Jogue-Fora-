import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Demanda } from './demanda.entity';

@Injectable()
export class DemandasService {
  constructor(
    @InjectRepository(Demanda)
    private readonly demandaRepository: Repository<Demanda>,
  ) {}

  findAll(): Promise<Demanda[]> {
    return this.demandaRepository.find();
  }

  async create(dados: Partial<Demanda>): Promise<Demanda> {
    const nova = this.demandaRepository.create({
      id: dados.id || Date.now().toString(),
      titulo: dados.titulo,
      categoria: dados.categoria || 'Geral',
      descricao: dados.descricao,
      localizacao: dados.localizacao || 'Próximo',
      urgencia: dados.urgencia || 'Média',
      usuario: dados.usuario || 'Usuário Atual',
    });
    return this.demandaRepository.save(nova);
  }
}