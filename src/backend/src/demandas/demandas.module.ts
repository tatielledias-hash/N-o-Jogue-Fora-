import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Demanda } from './demanda.entity';
import { DemandasService } from './demandas.service';
import { DemandasController } from './demandas.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Demanda])],
  controllers: [DemandasController],
  providers: [DemandasService],
})
export class DemandasModule {}