
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { hash } from 'bcryptjs';

import { CriarUsuarioDto } from './dto/criar-usuario.dto';
import { AtualizarPerfilDto } from './dto/atualizar-perfil.dto';
import { UsuarioEntity } from './usuario.entity';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(UsuarioEntity)
    private readonly usuariosRepository: Repository<UsuarioEntity>,
  ) { }

  private async geocodificarCep(cep?: string | null) {
    const limpo = cep?.replace(/\D/g, '');

    if (!limpo || limpo.length !== 8) return null;

    try {
      const res = await fetch(
        `https://cep.awesomeapi.com.br/json/${limpo}`,
      );

      if (!res.ok) return null;

      const d = await res.json();

      const lat = Number(d.lat);
      const lng = Number(d.lng);

      if (Number.isNaN(lat) || Number.isNaN(lng)) {
        return null;
      }

      return {
        latitude: lat,
        longitude: lng,
      };
    } catch (e) {
      console.log('ERRO GEOCODIFICAR USUARIO:', e);
      return null;
    }
  }

  // CADASTRAR USUÁRIO
  async cadastrar(dados: CriarUsuarioDto) {
    const nome = dados.nome.trim();
    const email = dados.email.trim().toLowerCase();
    const endereco = dados.endereco.trim();

    if (!nome || !endereco) {
      throw new BadRequestException(
        'Nome e endereço são obrigatórios.',
      );
    }

    const existente =
      await this.usuariosRepository.findOne({
        where: { email },
      });

    if (existente) {
      throw new ConflictException(
        'Este e-mail já está cadastrado.',
      );
    }

    const coords = await this.geocodificarCep(dados.cep);

    const usuario = this.usuariosRepository.create({
      nome,
      email,
      senha: await hash(dados.senha, 12),
      endereco,
      telefone: dados.telefone?.trim() || null,
      cep: dados.cep?.trim() || null,
      latitude: coords?.latitude ?? null,
      longitude: coords?.longitude ?? null,

      // Todo novo usuário começa com 10 fichas.
      saldo_fichas: 10,
    });

    try {
      const salvo =
        await this.usuariosRepository.save(usuario);

      return {
        id_usuario: salvo.id_usuario,
        nome: salvo.nome,
        email: salvo.email,
        endereco: salvo.endereco,
        telefone: salvo.telefone,
        data_cadastro: salvo.data_cadastro,
        saldo_fichas: salvo.saldo_fichas,
      };
    } catch (erro: unknown) {
      if (
        erro instanceof Error &&
        erro.message.includes('UNIQUE constraint failed')
      ) {
        throw new ConflictException(
          'Este e-mail já está cadastrado.',
        );
      }

      throw erro;
    }
  }

  // CONSULTAR O PRÓPRIO PERFIL
  async buscarMeuPerfil(idUsuario: number) {
    const usuario =
      await this.usuariosRepository.findOne({
        where: { id_usuario: idUsuario },
      });

    if (!usuario) {
      throw new NotFoundException(
        'Usuário não encontrado.',
      );
    }

    return {
      id_usuario: usuario.id_usuario,
      nome: usuario.nome,
      email: usuario.email,
      telefone: usuario.telefone,
      endereco: usuario.endereco,
      data_cadastro: usuario.data_cadastro,
      saldo_fichas: usuario.saldo_fichas,
    };
  }

  async buscarNomePorId(idUsuario: number) {
    const usuario = await this.usuariosRepository.findOne({
      where: { id_usuario: idUsuario },
    });

    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    return {
      id_usuario: usuario.id_usuario,
      nome: usuario.nome,
    };
  }

  // ATUALIZAR O PRÓPRIO PERFIL
  async atualizarMeuPerfil(
    idUsuario: number,
    dados: AtualizarPerfilDto,
  ) {
    const usuario =
      await this.usuariosRepository.findOne({
        where: { id_usuario: idUsuario },
      });

    if (!usuario) {
      throw new NotFoundException(
        'Usuário não encontrado.',
      );
    }

    if (dados.nome !== undefined) {
      const nome = dados.nome?.trim();

      if (!nome) {
        throw new BadRequestException(
          'O nome não pode ficar vazio.',
        );
      }

      usuario.nome = nome;
    }

    if (dados.telefone !== undefined) {
      usuario.telefone = dados.telefone?.trim() || null;
    }

    if (dados.endereco !== undefined) {
      const endereco = dados.endereco?.trim();

      if (!endereco) {
        throw new BadRequestException(
          'O endereço não pode ficar vazio.',
        );
      }

      usuario.endereco = endereco;
    }

    await this.usuariosRepository.save(usuario);

    return this.buscarMeuPerfil(idUsuario);
  }
}
