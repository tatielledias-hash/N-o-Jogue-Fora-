import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Demanda } from './demanda.entity';
import { UsuarioEntity } from '../usuarios/usuario.entity';

type Coords = { latitude: number; longitude: number };

@Injectable()
export class DemandasService {
  constructor(
    @InjectRepository(Demanda)
    private readonly demandaRepository: Repository<Demanda>,
    @InjectRepository(UsuarioEntity)
    private readonly usuarioRepository: Repository<UsuarioEntity>,
  ) {}

  private parseCoord(val: unknown): number | null {
    if (val == null) return null;
    if (typeof val === 'number') {
      return Number.isFinite(val) ? val : null;
    }
    const limpo = String(val).trim().replace(',', '.');
    if (!limpo) return null;
    const n = Number(limpo);
    return Number.isFinite(n) ? n : null;
  }

  private coordsValidas(lat?: unknown, lng?: unknown): Coords | null {
    const nLat = this.parseCoord(lat);
    const nLng = this.parseCoord(lng);
    if (nLat === null || nLng === null) return null;
    if (nLat === 0 && nLng === 0) return null;
    if (Math.abs(nLat) > 90 || Math.abs(nLng) > 180) return null;
    return { latitude: nLat, longitude: nLng };
  }

  private async geocodificarCep(cep?: string | null): Promise<Coords | null> {
    const limpo = cep?.replace(/\D/g, '');
    if (!limpo || limpo.length !== 8) return null;

    try {
      const res = await fetch(`https://cep.awesomeapi.com.br/json/${limpo}`);
      if (res.ok) {
        const d = await res.json();
        const coords = this.coordsValidas(d?.lat, d?.lng);
        if (coords) return coords;
      }
    } catch {}

    try {
      const resBrasilApi = await fetch(
        `https://brasilapi.com.br/api/cep/v2/${limpo}`,
      );
      if (resBrasilApi.ok) {
        const d = await resBrasilApi.json();
        const coords = this.coordsValidas(
          d?.location?.coordinates?.latitude,
          d?.location?.coordinates?.longitude,
        );
        if (coords) return coords;
      }
    } catch {}

    return null;
  }

  private montarLocalFormatado(
    bairro?: string | null,
    cidade?: string | null,
    uf?: string | null,
  ): string | undefined {
    const b = String(bairro || '').trim();
    const c = String(cidade || '').trim();
    const e = String(uf || '').trim().toUpperCase();

    const cidadeEstado = c && e ? `${c} - ${e}` : c || e;
    if (b && cidadeEstado) return `${b}, ${cidadeEstado}`;
    if (b || cidadeEstado) return b || cidadeEstado;
    return undefined;
  }

  private extrairDoEnderecoTexto(endereco?: string | null): string | undefined {
    const raw = String(endereco || '').trim();
    if (!raw || /^\d{5}-?\d{3}$/.test(raw)) return undefined;

    // Ex: "Rua X, 100, Bairro Y, Belo Horizonte - MG" ou "Bairro Y, Belo Horizonte/MG"
    const partes = raw
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);

    if (partes.length >= 2) {
      const ultimo = partes[partes.length - 1];
      const penultimo = partes[partes.length - 2];

      const matchUltimoUf = ultimo.match(/^(.*?)\s*[-\/]\s*([A-Za-z]{2})$/);
      if (matchUltimoUf) {
        const cidade = matchUltimoUf[1].trim();
        const uf = matchUltimoUf[2].trim().toUpperCase();
        const bairroCandidato =
          partes.length >= 3 ? partes[partes.length - 2] : '';
        const bairroLimpo = /^\d+$/.test(bairroCandidato)
          ? ''
          : bairroCandidato;
        return this.montarLocalFormatado(bairroLimpo, cidade, uf);
      }

      const matchPenultimoUf = penultimo.match(
        /^(.*?)\s*[-\/]\s*([A-Za-z]{2})$/,
      );
      if (matchPenultimoUf) {
        const cidade = matchPenultimoUf[1].trim();
        const uf = matchPenultimoUf[2].trim().toUpperCase();
        const bairroCandidato =
          partes.length >= 3 ? partes[partes.length - 3] : '';
        const bairroLimpo = /^\d+$/.test(bairroCandidato)
          ? ''
          : bairroCandidato;
        return this.montarLocalFormatado(bairroLimpo, cidade, uf);
      }

      return `${penultimo}, ${ultimo}`;
    }

    const matchUnico = raw.match(/^(.*?)\s*[-\/]\s*([A-Za-z]{2})$/);
    if (matchUnico) {
      return `${matchUnico[1].trim()} - ${matchUnico[2].trim().toUpperCase()}`;
    }

    return raw;
  }

  private async resolverBairroCidadeEstado(
    autor: UsuarioEntity | null,
    demanda: Demanda,
  ): Promise<string | undefined> {
    const cepLimpo = String(
      autor?.cep ?? (demanda as any)?.cep ?? '',
    ).replace(/\D/g, '');

    if (cepLimpo.length === 8) {
      try {
        const res = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
        if (res.ok) {
          const data = await res.json();
          if (!data?.erro) {
            const doCep = this.montarLocalFormatado(
              data?.bairro,
              data?.localidade,
              data?.uf,
            );
            if (doCep) return doCep;
          }
        }
      } catch {}
    }

    const doEndereco = this.extrairDoEnderecoTexto(
      autor?.endereco ?? (demanda as any)?.endereco,
    );
    if (doEndereco) return doEndereco;

    return undefined;
  }

  private async obterCoordsDoUsuario(
    usuario: UsuarioEntity | null,
  ): Promise<Coords | null> {
    if (!usuario) return null;

    const diretas = this.coordsValidas(usuario.latitude, usuario.longitude);
    if (diretas) return diretas;

    const porCep = await this.geocodificarCep(usuario.cep);
    if (porCep) {
      usuario.latitude = porCep.latitude;
      usuario.longitude = porCep.longitude;
      await this.usuarioRepository.save(usuario).catch(() => null);
      return porCep;
    }

    return null;
  }

  private async obterCoordsDaDemanda(
    demanda: Demanda,
    autor: UsuarioEntity | null,
  ): Promise<Coords | null> {
    const coordsAutor = await this.obterCoordsDoUsuario(autor);
    if (coordsAutor) return coordsAutor;

    const diretasDemanda = this.coordsValidas(
      (demanda as any).latitude,
      (demanda as any).longitude,
    );
    if (diretasDemanda) return diretasDemanda;

    const porCepDemanda = await this.geocodificarCep((demanda as any).cep);
    if (porCepDemanda) {
      (demanda as any).latitude = porCepDemanda.latitude;
      (demanda as any).longitude = porCepDemanda.longitude;
      await this.demandaRepository.save(demanda).catch(() => null);
      return porCepDemanda;
    }

    return null;
  }

  private haversineKm(a: Coords, b: Coords): number {
    const rad = (g: number) => (g * Math.PI) / 180;
    const R = 6371;
    const dLat = rad(b.latitude - a.latitude);
    const dLon = rad(b.longitude - a.longitude);
    const h =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(rad(a.latitude)) *
        Math.cos(rad(b.latitude)) *
        Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  async findAll(
    idUsuarioLogado?: number,
    nomeUsuarioLogado?: string,
  ): Promise<any[]> {
    const demandas = await this.demandaRepository.find();
    const usuarios = await this.usuarioRepository.find();

    const porId = new Map<number, UsuarioEntity>();
    const porNome = new Map<string, UsuarioEntity>();
    for (const u of usuarios) {
      porId.set(Number(u.id_usuario), u);
      if (u.nome) {
        porNome.set(u.nome.trim().toLowerCase(), u);
      }
    }

    const viewer =
      (idUsuarioLogado != null ? porId.get(Number(idUsuarioLogado)) : null) ??
      (nomeUsuarioLogado
        ? porNome.get(nomeUsuarioLogado.trim().toLowerCase())
        : null) ??
      null;

    const viewerCoords = await this.obterCoordsDoUsuario(viewer);

    const resultado: any[] = await Promise.all(
      demandas.map(async (demanda) => {
        const autor =
          ((demanda as any).id_usuario != null
            ? porId.get(Number((demanda as any).id_usuario))
            : null) ??
          (demanda.usuario
            ? porNome.get(demanda.usuario.trim().toLowerCase())
            : null) ??
          null;

        const demandaCoords = await this.obterCoordsDaDemanda(demanda, autor);

        let distanciaKm: number | null = null;
        let textoDistancia = '0 km';

        if (viewerCoords && demandaCoords) {
          const km = this.haversineKm(viewerCoords, demandaCoords);
          distanciaKm = Number(km.toFixed(1));
          textoDistancia = `A ${distanciaKm} km`;
        }

        const bairroCidade = await this.resolverBairroCidadeEstado(
          autor,
          demanda,
        );

        return {
          ...demanda,
          localizacao: textoDistancia,
          distancia_km: distanciaKm,
          cep: autor?.cep ?? (demanda as any).cep ?? null,
          bairro_cidade: bairroCidade ?? null,
          raioDefinido: `${(demanda as any).raio_km ?? 5}km`,
        };
      }),
    );

    return resultado as any[];
  }

  async create(
    dados: Partial<Demanda> & { raio?: number | string },
    idUsuarioLogado?: number,
    nomeUsuarioLogado?: string,
  ): Promise<Demanda> {
    let autor: UsuarioEntity | null = null;
    if (idUsuarioLogado != null) {
      autor = await this.usuarioRepository.findOne({
        where: { id_usuario: Number(idUsuarioLogado) },
      });
    }
    if (!autor && (nomeUsuarioLogado || dados.usuario)) {
      const alvo = String(nomeUsuarioLogado || dados.usuario)
        .trim()
        .toLowerCase();
      const todos = await this.usuarioRepository.find();
      autor = todos.find((u) => u.nome?.trim().toLowerCase() === alvo) ?? null;
    }

    const autorCoords = await this.obterCoordsDoUsuario(autor);
    const coordsCep = (dados as any).cep
      ? await this.geocodificarCep((dados as any).cep)
      : null;
    const coordsDiretas = this.coordsValidas(
      (dados as any).latitude,
      (dados as any).longitude,
    );

    const coordsEscolhidas = autorCoords ?? coordsDiretas ?? coordsCep;

    const raioBruto = (dados as any).raio_km ?? dados.raio;
    const raioNumero =
      raioBruto !== undefined && raioBruto !== null
        ? Number(String(raioBruto).replace(/[^\d.]/g, ''))
        : 5;

    const nova = this.demandaRepository.create({
      id: dados.id || Date.now().toString(),
      titulo: dados.titulo,
      categoria: dados.categoria || 'Geral',
      descricao: dados.descricao,
      localizacao: '0 km',
      cep: autor?.cep || (dados as any).cep?.trim() || null,
      latitude: coordsEscolhidas?.latitude ?? null,
      longitude: coordsEscolhidas?.longitude ?? null,
      raio_km: Number.isFinite(raioNumero) && raioNumero > 0 ? raioNumero : 5,
      urgencia: dados.urgencia || 'Média',
      usuario: autor?.nome || dados.usuario || 'Usuário Atual',
      id_usuario: autor?.id_usuario ?? idUsuarioLogado ?? null,
    } as any);

    const salva = await this.demandaRepository.save(nova as any);
    return salva as Demanda;
  }

  async remove(id: string): Promise<void> {
    const existente = await this.demandaRepository.findOne({ where: { id } });
    if (!existente) {
      throw new NotFoundException('Demanda não encontrada.');
    }
    await this.demandaRepository.remove(existente);
  }
}