import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ItemEntity } from './item.entity';
import { LocalizacaoEntity } from './localizacao.entity';
import { CategoriaEntity } from './categoria.entity';
import { UsuarioEntity } from '../usuarios/usuario.entity';

import { ItensService } from './itens.service';
import { AuthModule } from '../auth/auth.module';
import { ItensController } from './itens.controller';


@Module({
  imports: [
    TypeOrmModule.forFeature([
      ItemEntity,
      CategoriaEntity,
      LocalizacaoEntity,
      UsuarioEntity,
    ]),
    AuthModule,
  ],
  controllers: [ItensController],
  providers: [ItensService],
  exports: [ItensService],
})
export class ItensModule {}