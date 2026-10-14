import { Controller, Get, Post, Patch, Param, Body } from '@nestjs/common';
import { CriarResgateDto } from './dto/criar-resgate.dto';
import { ResgatesService } from './resgates.service';

@Controller('resgates')
export class ResgatesController {
  constructor(private readonly resgatesService: ResgatesService) {}

  @Get()
  listarResgates() {
    return this.resgatesService.listarTodos();
  }

  @Get(':id')
  buscarPorId(@Param('id') id: string) {
    return this.resgatesService.buscarPorId(Number(id));
  }

  @Post()
  criarResgate(@Body() criarResgateDto: CriarResgateDto) {
    return this.resgatesService.criar(criarResgateDto);
  }

  @Patch(':id/status')
  atualizarStatus(
    @Param('id') id: string,
    @Body('status') status: string,
  ) {
    return this.resgatesService.atualizarStatus(Number(id), status);
  }
}