
import {
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class AtualizarPerfilDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  nome?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  telefone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  endereco?: string;
}
