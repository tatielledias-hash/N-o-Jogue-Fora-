import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { compare } from 'bcryptjs';
import { Repository } from 'typeorm';
import { LoginDto } from './dto/login.dto';
import { UsuarioEntity } from '../usuarios/usuario.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UsuarioEntity)
    private readonly usuariosRepository: Repository<UsuarioEntity>,
    private readonly jwtService: JwtService,
  ) {}

  async login(dados: LoginDto) {
    const email = dados.email.trim().toLowerCase();

    // A coluna senha tem select: false; precisamos solicitá-la apenas aqui.
    const usuario = await this.usuariosRepository
      .createQueryBuilder('usuario')
      .addSelect('usuario.senha')
      .where('usuario.email = :email', { email })
      .getOne();

    if (!usuario || !(await compare(dados.senha, usuario.senha))) {
      throw new UnauthorizedException('E-mail ou senha inválidos.');
    }

    const access_token = await this.jwtService.signAsync({
      sub: usuario.id_usuario,
      email: usuario.email,
    });

    return {
      access_token,
      token_type: 'Bearer',
      usuario: {
        id_usuario: usuario.id_usuario,
        nome: usuario.nome,
        email: usuario.email,
      },
    };
  }
}
