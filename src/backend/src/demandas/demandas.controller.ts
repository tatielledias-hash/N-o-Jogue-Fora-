import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Req,
  Query,
  HttpCode,
} from '@nestjs/common';
import { DemandasService } from './demandas.service';
import { Demanda } from './demanda.entity';

function extrairIdUsuario(req: any, queryId?: string): number | undefined {
  const bruto =
    req?.usuario?.id_usuario ??
    req?.usuario?.id ??
    req?.usuario?.sub ??
    req?.user?.id_usuario ??
    req?.user?.id ??
    req?.user?.sub ??
    req?.headers?.['x-user-id'] ??
    queryId;

  const num = Number(bruto);
  return Number.isFinite(num) && num > 0 ? num : undefined;
}

function extrairNomeUsuario(req: any, body?: any): string | undefined {
  const nome =
    req?.headers?.['x-user-name'] ??
    req?.usuario?.nome ??
    req?.user?.nome ??
    body?.usuario;
  return typeof nome === 'string' && nome.trim() ? nome.trim() : undefined;
}

@Controller('demandas')
export class DemandasController {
  constructor(private readonly demandasService: DemandasService) {}

  @Get()
  findAll(@Req() req: any, @Query('idUsuario') idUsuario?: string) {
    return this.demandasService.findAll(
      extrairIdUsuario(req, idUsuario),
      extrairNomeUsuario(req),
    );
  }

  @Post()
  create(
    @Req() req: any,
    @Query('idUsuario') idUsuario: string | undefined,
    @Body() dados: Partial<Demanda> & { raio?: number | string },
  ) {
    return this.demandasService.create(
      dados,
      extrairIdUsuario(req, idUsuario),
      extrairNomeUsuario(req, dados),
    );
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string): Promise<void> {
    return this.demandasService.remove(id);
  }
}