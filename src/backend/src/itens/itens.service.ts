import {
  Injectable,
  NotFoundException,
  BadRequestException,
  OnModuleInit,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ItemEntity, StatusItem, TipoItem } from './item.entity';
import { CategoriaEntity } from './categoria.entity';
import { LocalizacaoEntity } from './localizacao.entity';
import { CriarItemDto } from './dto/criar-item.dto';
import { UsuarioEntity } from '../usuarios/usuario.entity';

@Injectable()
export class ItensService implements OnModuleInit {
  constructor(
    @InjectRepository(ItemEntity)
    private readonly itemRepository: Repository<ItemEntity>,

    @InjectRepository(CategoriaEntity)
    private readonly categoriaRepository: Repository<CategoriaEntity>,

    @InjectRepository(LocalizacaoEntity)
    private readonly localizacaoRepository: Repository<LocalizacaoEntity>,

    @InjectRepository(UsuarioEntity)
    private readonly usuarioRepository: Repository<UsuarioEntity>,
  ) {}

    async onModuleInit() {
    const categorias = [
      {
        nome: 'Roupas',
        descricao: 'Roupas, calçados e acessórios para doação.',
      },
      {
        nome: 'Alimentos',
        descricao: 'Alimentos para doação.',
      },
      {
        nome: 'Eletrônicos',
        descricao: 'Celulares, computadores e outros eletrônicos.',
      },
      {
        nome: 'Outros',
        descricao: 'Demais tipos de doações.',
      },
    ];

    for (const dados of categorias) {
      const categoria = await this.categoriaRepository.findOne({
        where: { nome: dados.nome },
      });

      if (!categoria) {
        await this.categoriaRepository.save(dados);
      }
    }
  }

  // Cadastrar um novo item
  async criar(
    id_usuario: number,
    dados: CriarItemDto,
  ): Promise<ItemEntity> {
    const usuario = await this.usuarioRepository.findOne({
      where: { id_usuario },
    });

    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    const categoria = await this.categoriaRepository.findOne({
      where: { id_categoria: dados.id_categoria },
    });

    if (!categoria) {
      throw new NotFoundException('Categoria não encontrada.');
    }

    if (!Object.values(TipoItem).includes(dados.tipo_item as TipoItem)) {
      throw new BadRequestException('Tipo de item inválido.');
    }

    const endereco = [
      `${dados.rua}, nº ${dados.numero}`,
      dados.complemento
        ? `Complemento: ${dados.complemento}`
        : null,
      dados.bairro,
      `${dados.cidade} - ${dados.estado}`,
    ]
      .filter(Boolean)
      .join(', ');

    const localizacao = this.localizacaoRepository.create({
      endereco,
      cep: dados.cep,
      bairro: dados.bairro,
      cidade: dados.cidade,
      estado: dados.estado,
      id_usuario,
      usuario,
    });

    const localizacaoSalva =
      await this.localizacaoRepository.save(localizacao);

    const item = this.itemRepository.create({
      titulo: dados.titulo,
      descricao: dados.descricao ?? null,
      tipo_item: dados.tipo_item as TipoItem,
      estado_conservacao: dados.estado_conservacao ?? null,
      condicao: dados.condicao ?? null,
      data_validade: dados.data_validade
        ? new Date(dados.data_validade)
        : null,
      foto: dados.foto ?? null,
      status: StatusItem.DISPONIVEL,
      usuario,
      id_usuario,
      categoria,
      id_categoria: categoria.id_categoria,
      localizacao: localizacaoSalva,
      id_localizacao: localizacaoSalva.id_localizacao,
    });

    return this.itemRepository.save(item);
  }

  // Listar itens disponíveis com filtros
async listar(filtros: {
  categoria?: string;
  tipo_item?: string;
  cidade?: string;
  estado?: string;
} = {}): Promise<ItemEntity[]> {
  const query = this.itemRepository
    .createQueryBuilder('item')
    .leftJoinAndSelect('item.categoria', 'categoria')
    .leftJoinAndSelect('item.localizacao', 'localizacao')
    .where('item.status = :status', {
      status: StatusItem.DISPONIVEL,
    });

  if (filtros.categoria) {
    query.andWhere('LOWER(categoria.nome) = LOWER(:categoria)', {
      categoria: filtros.categoria,
    });
  }

  if (filtros.tipo_item) {
    query.andWhere('item.tipo_item = :tipo_item', {
      tipo_item: filtros.tipo_item,
    });
  }

  if (filtros.cidade) {
    query.andWhere('LOWER(localizacao.cidade) LIKE LOWER(:cidade)', {
      cidade: `%${filtros.cidade}%`,
    });
  }

  if (filtros.estado) {
    query.andWhere('LOWER(localizacao.estado) = LOWER(:estado)', {
      estado: filtros.estado,
    });
  }

  return query.orderBy('item.data_disponibilizacao', 'DESC').getMany();
}

  // Buscar item pelo identificador
  async buscarPorId(id_item: number): Promise<ItemEntity> {
    const item = await this.itemRepository.findOne({
      where: { id_item },
      relations: {
        categoria: true,
        localizacao: true,
      },
    });

    if (!item) {
      throw new NotFoundException('Item não encontrado.');
    }

    return item;
  }

  // Listar itens cadastrados por um usuário
  async listarPorUsuario(
    id_usuario: number,
  ): Promise<ItemEntity[]> {
    return this.itemRepository.find({
      where: { id_usuario },
      relations: {
        categoria: true,
        localizacao: true,
      },
      order: {
        data_disponibilizacao: 'DESC',
      },
    });
  }

  // Atualizar um item pertencente ao usuário
  async atualizar(
    id_item: number,
    id_usuario: number,
    dados: Partial<CriarItemDto>,
  ): Promise<ItemEntity> {
    const item = await this.itemRepository.findOne({
      where: {
        id_item,
        id_usuario,
      },
    });

    if (!item) {
      throw new NotFoundException(
        'Item não encontrado ou não pertence a este usuário.',
      );
    }

    if (
      dados.tipo_item !== undefined &&
      !Object.values(TipoItem).includes(dados.tipo_item as TipoItem)
    ) {
      throw new BadRequestException('Tipo de item inválido.');
    }

    if (dados.id_categoria !== undefined) {
      const categoria = await this.categoriaRepository.findOne({
        where: {
          id_categoria: dados.id_categoria,
        },
      });

      if (!categoria) {
        throw new NotFoundException('Categoria não encontrada.');
      }

      item.categoria = categoria;
      item.id_categoria = categoria.id_categoria;
    }

    const enderecoFoiAlterado =
      dados.cep !== undefined ||
      dados.rua !== undefined ||
      dados.numero !== undefined ||
      dados.complemento !== undefined ||
      dados.bairro !== undefined ||
      dados.cidade !== undefined ||
      dados.estado !== undefined;

    if (enderecoFoiAlterado) {
      const camposEndereco = [
        dados.cep,
        dados.rua,
        dados.numero,
        dados.bairro,
        dados.cidade,
        dados.estado,
      ];

      if (camposEndereco.some((campo) => !campo?.trim())) {
        throw new BadRequestException(
          'Informe CEP, rua, número, bairro, cidade e estado para alterar a localização.',
        );
      }

      const localizacaoAnterior =
        await this.localizacaoRepository.findOne({
          where: {
            id_localizacao: item.id_localizacao,
            id_usuario,
          },
        });

      if (!localizacaoAnterior) {
        throw new NotFoundException('Localização não encontrada.');
      }

      const endereco = [
        `${dados.rua}, nº ${dados.numero}`,
        dados.complemento
          ? `Complemento: ${dados.complemento}`
          : null,
        dados.bairro,
        `${dados.cidade} - ${dados.estado}`,
      ]
        .filter(Boolean)
        .join(', ');

      localizacaoAnterior.endereco = endereco;
      localizacaoAnterior.cep = dados.cep!;
      localizacaoAnterior.bairro = dados.bairro!;
      localizacaoAnterior.cidade = dados.cidade!;
      localizacaoAnterior.estado = dados.estado!;

      await this.localizacaoRepository.save(localizacaoAnterior);
    }

    if (dados.titulo !== undefined) {
      item.titulo = dados.titulo;
    }

    if (dados.descricao !== undefined) {
      item.descricao = dados.descricao;
    }

    if (dados.tipo_item !== undefined) {
      item.tipo_item = dados.tipo_item as TipoItem;
    }

    if (dados.estado_conservacao !== undefined) {
      item.estado_conservacao = dados.estado_conservacao;
    }

    if (dados.condicao !== undefined) {
      item.condicao = dados.condicao;
    }

    if (dados.foto !== undefined) {
      item.foto = dados.foto;
    }

    if (dados.data_validade !== undefined) {
      item.data_validade = dados.data_validade
        ? new Date(dados.data_validade)
        : null;
    }

    return this.itemRepository.save(item);
  }
  // Cancelar uma doação
  async cancelar(
    id_item: number,
    id_usuario: number,
  ): Promise<ItemEntity> {
    const item = await this.itemRepository.findOne({
      where: {
        id_item,
        id_usuario,
      },
    });

    if (!item) {
      throw new NotFoundException(
        'Item não encontrado ou não pertence a este usuário.',
      );
    }

    if (item.status !== StatusItem.DISPONIVEL) {
      throw new BadRequestException(
        'Somente doações disponíveis podem ser canceladas.',
      );
    }

    item.status = StatusItem.CANCELADO;

    return this.itemRepository.save(item);
  }
  // Excluir logicamente um item
  async excluir(
    id_item: number,
    id_usuario: number,
  ): Promise<void> {
    const item = await this.itemRepository.findOne({
      where: {
        id_item,
        id_usuario,
      },
    });

    if (!item) {
      throw new NotFoundException(
        'Item não encontrado ou não pertence a este usuário.',
      );
    }

    await this.itemRepository.softRemove(item);
  }

}