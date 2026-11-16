import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { CriarResgateDto } from './dto/criar-resgate.dto';
import { ConfirmarRetiradaDto } from './dto/confirmar-retirada.dto';
import { ResgatesService } from './resgates.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

type RequisicaoAutenticada = {
  usuario?: { id_usuario: number };
};

@Controller('resgates')
export class ResgatesController {
  constructor(private readonly resgatesService: ResgatesService) { }

    @Get()
  listarResgates() {
    return this.resgatesService.listarTodos();
  }

@Get('meus')
  @UseGuards(JwtAuthGuard)
  listarMeusResgates(@Req() requisicao: RequisicaoAutenticada) {
    const idUsuario = requisicao.usuario?.id_usuario;
    if (!idUsuario) {
      throw new BadRequestException('Usuário autenticado não identificado.');
    }

    return this.resgatesService.listarPorUsuario(idUsuario);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  buscarPorId(
    @Param('id') id: string,
    @Req() requisicao: RequisicaoAutenticada,
  ) {
    const idUsuario = requisicao.usuario?.id_usuario;
    if (!idUsuario) {
      throw new BadRequestException('Usuário autenticado não identificado.');
    }

    return this.resgatesService.detalhar(Number(id), idUsuario);
  }
  
  @Get(':id')

  @Post()
  @UseGuards(JwtAuthGuard)
  criarResgate(
    @Body() criarResgateDto: CriarResgateDto,
    @Req() requisicao: RequisicaoAutenticada,
  ) {
    const idUsuario = requisicao.usuario?.id_usuario;
    if (!idUsuario) {
      throw new BadRequestException('Usuário autenticado não identificado.');
    }

    return this.resgatesService.criar(criarResgateDto, idUsuario);
  }

    @Patch(':id/confirmar-retirada')
  @UseGuards(JwtAuthGuard)
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))
  confirmarRetirada(
    @Param('id') id: string,
    @Body() dados: ConfirmarRetiradaDto,
    @Req() requisicao: RequisicaoAutenticada,
  ) {
    const idReserva = Number(id);
    if (!Number.isInteger(idReserva) || idReserva <= 0) {
      throw new BadRequestException('ID de reserva inválido.');
    }

    const idUsuario = requisicao.usuario?.id_usuario;
    if (!idUsuario) {
      throw new BadRequestException('Usuário autenticado não identificado.');
    }

    return this.resgatesService.confirmarRetirada(idReserva, dados.codigo, idUsuario);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard)
  atualizarStatus(
    @Param('id') id: string,
    @Body('status') status: string,
  ) {
    if (typeof status !== 'string' || !status.trim()) {
      throw new BadRequestException('Informe um status válido.');
    }

    return this.resgatesService.atualizarStatus(Number(id), status);
  }
}
