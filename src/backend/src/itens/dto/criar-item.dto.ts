import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsInt,
  MaxLength,
  IsDateString,
  Min,
} from 'class-validator';

import { Type } from 'class-transformer';

export class CriarItemDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  titulo!: string;

  @IsOptional()
  @IsString()
  descricao?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  tipo_item!: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  estado_conservacao?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  condicao?: string;

  @IsOptional()
  @IsDateString()
  data_validade?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  foto?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  cep!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  rua!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  numero!: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  complemento?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  bairro!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  cidade!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(2)
  estado!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  id_categoria!: number;
}



