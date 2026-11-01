import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Request,
  Param,
  ParseIntPipe,
} from '@nestjs/common';

import { AvaliacoesService } from './avaliacoes.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('avaliacoes')
@UseGuards(JwtAuthGuard)
export class AvaliacoesController {
  constructor(
    private readonly avaliacoesService: AvaliacoesService,
  ) {}

  @Post()
  criar(
    @Request() req: { usuario: { id_usuario: number } },
    @Body()
    dados: {
      nota: number;
      comentario?: string;
      id_usuario_avaliado: number;
      id_reserva: number;
    },
  ) {
    return this.avaliacoesService.criar(
      req.usuario.id_usuario,
      dados,
    );
  }

  @Get('usuario/:id')
  listarDoUsuario(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.avaliacoesService.listarDoUsuario(id);
  }
}