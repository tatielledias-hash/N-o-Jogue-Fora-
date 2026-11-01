import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ResgatesController } from './resgates.controller';
import { ResgatesService } from './resgates.service';
import { ReservaEntity } from './reserva.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([ReservaEntity]), AuthModule],
  controllers: [ResgatesController],
  providers: [ResgatesService],
})
export class ResgatesModule {}
