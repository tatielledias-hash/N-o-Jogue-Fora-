import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ResgatesController } from './resgates.controller';
import { ResgatesService } from './resgates.service';
import { ReservaEntity } from './reserva.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ReservaEntity])],
  controllers: [ResgatesController],
  providers: [ResgatesService],
})
export class ResgatesModule {}