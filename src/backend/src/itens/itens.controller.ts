import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  Req,
  Query,
  UseGuards,

} from '@nestjs/common';

import { ItensService } from './itens.service';
import { CriarItemDto } from './dto/criar-item.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

interface RequisicaoAutenticada {
  usuario: {
    id_usuario: number;
  };
}
@Controller('itens')
export class ItensController {
  constructor(private readonly itensService: ItensService) { }

  // Cadastrar um item
  @Post()
  @UseGuards(JwtAuthGuard)
  criar(
    @Req() requisicao: RequisicaoAutenticada,
    @Body() dados: CriarItemDto,
  ) {
    return this.itensService.criar(
      requisicao.usuario.id_usuario,
      dados,
    );
  }
  // Listar itens disponíveis com filtros

  @Get()
  @UseGuards(JwtAuthGuard)
  listar(
    @Req() requisicao: RequisicaoAutenticada,
    @Query('categoria') categoria?: string,
    @Query('tipo_item') tipo_item?: string,
    @Query('cidade') cidade?: string,
    @Query('estado') estado?: string,
  ) {
    return this.itensService.listar(
      { categoria, tipo_item, cidade, estado },
      requisicao.usuario.id_usuario,
    );
  }

  // Listar itens do usuário logado
  @Get('meus')
  @UseGuards(JwtAuthGuard)
  listarMeus(@Req() requisicao: RequisicaoAutenticada) {
    return this.itensService.listarPorUsuario(
      requisicao.usuario.id_usuario,
    );
  }
  // Buscar um item pelo ID
  @Get(':id')
  @UseGuards(JwtAuthGuard)
  buscarPorId(
    @Param('id', ParseIntPipe) id: number,
    @Req() requisicao: RequisicaoAutenticada,
  ) {
    return this.itensService.buscarPorId(id, requisicao.usuario.id_usuario);
  }

  // Cancelar uma doação
  @Patch(':id/cancelar')
  @UseGuards(JwtAuthGuard)
  cancelar(
    @Param('id', ParseIntPipe) id_item: number,
    @Req() requisicao: RequisicaoAutenticada,
  ) {
    return this.itensService.cancelar(
      id_item,
      requisicao.usuario.id_usuario,
    );
  }
  // Atualizar um item
  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  atualizar(
    @Param('id', ParseIntPipe) id: number,
    @Req() requisicao: RequisicaoAutenticada,
    @Body() dados: Partial<CriarItemDto>,
  ) {
    return this.itensService.atualizar(
      id,
      requisicao.usuario.id_usuario,
      dados,
    );
  }

  // Excluir um item
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  excluir(
    @Param('id', ParseIntPipe) id: number,
    @Req() requisicao: RequisicaoAutenticada,
  ) {
    return this.itensService.excluir(
      id,
      requisicao.usuario.id_usuario,
    );
  }
}
