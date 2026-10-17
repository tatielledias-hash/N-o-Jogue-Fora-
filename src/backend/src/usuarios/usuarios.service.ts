import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { hash } from 'bcryptjs';
import { CriarUsuarioDto } from './dto/criar-usuario.dto';
import { UsuarioEntity } from './usuario.entity';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(UsuarioEntity)
    private readonly usuariosRepository: Repository<UsuarioEntity>,
  ) {}

  async cadastrar(dados: CriarUsuarioDto) {
    const nome = dados.nome.trim();
    const email = dados.email.trim().toLowerCase();
    const endereco = dados.endereco.trim();

    if (!nome || !endereco) {
      throw new BadRequestException('Nome e endereço são obrigatórios.');
    }

    const existente = await this.usuariosRepository.findOne({ where: { email } });
    if (existente) {
      throw new ConflictException('Este e-mail já está cadastrado.');
    }

    const usuario = this.usuariosRepository.create({
      nome,
      email,
      senha: await hash(dados.senha, 12),
      endereco,
      telefone: dados.telefone?.trim() || null,
    });

    try {
      const salvo = await this.usuariosRepository.save(usuario);
      return {
        id_usuario: salvo.id_usuario,
        nome: salvo.nome,
        email: salvo.email,
        endereco: salvo.endereco,
        telefone: salvo.telefone,
        data_cadastro: salvo.data_cadastro,
      };
    } catch (erro: unknown) {
      if (erro instanceof Error && erro.message.includes('UNIQUE constraint failed')) {
        throw new ConflictException('Este e-mail já está cadastrado.');
      }
      throw erro;
    }
  }
}
