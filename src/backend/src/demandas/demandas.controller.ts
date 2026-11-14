import { Controller, Get, Post, Body } from '@nestjs/common';
import { DemandasService } from './demandas.service';
import { Demanda } from './demanda.entity';

@Controller('demandas')
export class DemandasController {
  constructor(private readonly demandasService: DemandasService) {}

  @Get()
  findAll(): Promise<Demanda[]> {
    return this.demandasService.findAll();
  }

  @Post()
  create(@Body() dados: Partial<Demanda>): Promise<Demanda> {
    return this.demandasService.create(dados);
  }
}