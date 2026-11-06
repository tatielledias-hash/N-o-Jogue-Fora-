import { IsNotEmpty, IsString } from 'class-validator';

export class ConfirmarRetiradaDto {
  @IsString()
  @IsNotEmpty()
  codigo: string;
}
