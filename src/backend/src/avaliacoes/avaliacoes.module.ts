
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AvaliacoesController } from './avaliacoes.controller';
import { AvaliacoesService } from './avaliacoes.service';
import { AvaliacaoEntity } from './avaliacao.entity';
import { ReservaEntity } from '../resgates/reserva.entity';
import { ItemEntity } from '../itens/item.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AvaliacaoEntity,
      ReservaEntity,
      ItemEntity,
    ]),
    AuthModule,
  ],
  controllers: [AvaliacoesController],
  providers: [AvaliacoesService],
  exports: [AvaliacoesService],
})
export class AvaliacoesModule {}
