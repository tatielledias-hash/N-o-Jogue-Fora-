import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Demanda } from './demanda.entity';
import { DemandasService } from './demandas.service';
import { DemandasController } from './demandas.controller';
import { UsuarioEntity } from '../usuarios/usuario.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Demanda, UsuarioEntity])],
  controllers: [DemandasController],
  providers: [DemandasService],
})
export class DemandasModule {}