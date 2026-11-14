
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';

import { AppController } from './app.controller';
import { AppService } from './app.service';

import { ResgatesModule } from './resgates/resgates.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { AuthModule } from './auth/auth.module';
import { ItensModule } from './itens/itens.module';
import { AvaliacoesModule } from './avaliacoes/avaliacoes.module';
import { DemandasModule } from './demandas/demandas.module';

@Module({
  imports: [
    // Carrega as variáveis do arquivo .env
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Configuração do banco SQLite
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: 'nao_joga_fora.sqlite',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: true,
    }),

     ResgatesModule,
    UsuariosModule,
    AuthModule,
    ItensModule,
    AvaliacoesModule,
    DemandasModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
