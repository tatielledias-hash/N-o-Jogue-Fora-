
import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';

import { CriarUsuarioDto } from './dto/criar-usuario.dto';
import { AtualizarPerfilDto } from './dto/atualizar-perfil.dto';
import { UsuariosService } from './usuarios.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('usuarios')
export class UsuariosController {
  constructor(
    private readonly usuariosService: UsuariosService,
  ) { }

  // CADASTRAR USUÁRIO
  @Post()
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  )
  cadastrar(@Body() dados: CriarUsuarioDto) {
    return this.usuariosService.cadastrar(dados);
  }

  // CONSULTAR O PRÓPRIO PERFIL
  @Get('me')
  @UseGuards(JwtAuthGuard)
  buscarMeuPerfil(
    @Req()
    requisicao: {
      usuario: {
        id_usuario: number;
      };
    },
  ) {
    return this.usuariosService.buscarMeuPerfil(
      requisicao.usuario.id_usuario,
    );
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  buscarNomePorId(@Param('id', ParseIntPipe) id: number) {
    return this.usuariosService.buscarNomePorId(id);
  }

  // ATUALIZAR O PRÓPRIO PERFIL
  @Patch('me')
  @UseGuards(JwtAuthGuard)
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  )
  atualizarMeuPerfil(
    @Req()
    requisicao: {
      usuario: {
        id_usuario: number;
      };
    },
    @Body() dados: AtualizarPerfilDto,
  ) {
    return this.usuariosService.atualizarMeuPerfil(
      requisicao.usuario.id_usuario,
      dados,
    );
  }
}
