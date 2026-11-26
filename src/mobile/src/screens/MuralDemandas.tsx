import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Button, FAB } from 'react-native-paper';
import { useFocusEffect, useRoute } from '@react-navigation/native';
import { API_URL as BASE_API_URL } from '../services/api';

type Demanda = {
  id: string;
  titulo: string;
  descricao: string;
  usuario: string;
  membroDesde?: string;
  categoria: string;
  localizacao: string;
  distanciaKm?: number | null;
  cep?: string | null;
  bairroCidade?: string;
  raioDefinido?: string;
  urgencia: 'Baixa' | 'Média' | 'Alta';
};

type OpcaoSelect = {
  id: string;
  label: string;
};

type UsuarioLogadoType = {
  id_usuario?: number | string;
  id?: number | string;
  nome?: string;
  name?: string;
  usuario?: string;
} | null;

const API_URL = `${BASE_API_URL}/demandas`;

const CATEGORIAS_FILTRO = [
  'Todas',
  'Alimentos',
  'Casa',
  'Roupas',
  'Pet',
  'Higiene',
  'Outros',
];

const OPCOES_LOCALIZACAO: OpcaoSelect[] = [
  { id: 'TODAS', label: 'Localização' },
  { id: 'ATE_2', label: 'Até 2 km' },
  { id: 'ATE_5', label: 'Até 5 km' },
  { id: 'ATE_10', label: 'Até 10 km' },
];

const cacheBairroPorCep = new Map<string, string>();

function IconeLupa() {
  return (
    <View style={styles.lupaContainer} accessible={false}>
      <View style={styles.lupaCirculo} />
      <View style={styles.lupaHaste} />
    </View>
  );
}

function IconePinLocalizacao() {
  return (
    <View style={styles.iconeLinhaWrap} accessible={false}>
      <View style={styles.pinCabeca}>
        <View style={styles.pinMiolo} />
      </View>
      <View style={styles.pinPonta} />
    </View>
  );
}

function IconeAlvoRaio() {
  return (
    <View style={styles.iconeLinhaWrap} accessible={false}>
      <View style={styles.alvoExterno}>
        <View style={styles.alvoMedio}>
          <View style={styles.alvoCentro} />
        </View>
      </View>
    </View>
  );
}

function IconeUsuarioSolicitante() {
  return (
    <View style={styles.iconeLinhaWrap} accessible={false}>
      <View style={styles.usuarioCabeca} />
      <View style={styles.usuarioOmbros} />
    </View>
  );
}

function extrairKmLocalizacao(item: Demanda): number | null {
  if (typeof item.distanciaKm === 'number' && Number.isFinite(item.distanciaKm)) {
    return item.distanciaKm;
  }
  if (!item.localizacao) return null;
  const texto = String(item.localizacao).replace(',', '.');
  const match = texto.match(/[\d.]+/);
  if (!match) return null;
  const valor = parseFloat(match[0]);
  return Number.isNaN(valor) ? null : valor;
}

function formatarRaioTexto(raio?: string): string {
  const origem = String(raio || '').trim();
  if (!origem) return 'Não informado';
  return /km$/i.test(origem) ? origem : `${origem} km`;
}

function resolverNomeUsuario(
  usuarioLogado?: UsuarioLogadoType,
  nomeUsuario?: string,
): string {
  const direto =
    nomeUsuario?.trim() ||
    usuarioLogado?.nome?.trim() ||
    usuarioLogado?.name?.trim() ||
    usuarioLogado?.usuario?.trim();

  return direto || 'Usuário';
}

function montarBairroCidadeEstado(d: any): string | undefined {
  const autorObj = d?.usuario_obj ?? d?.autor_obj ?? d?.solicitante_obj ?? null;

  const bairro = String(
    d?.bairro ??
      d?.usuario_bairro ??
      autorObj?.bairro ??
      '',
  ).trim();

  const cidade = String(
    d?.cidade ??
      d?.municipio ??
      d?.localidade ??
      d?.usuario_cidade ??
      autorObj?.cidade ??
      autorObj?.localidade ??
      '',
  ).trim();

  const estado = String(
    d?.estado ??
      d?.uf ??
      d?.sigla_estado ??
      d?.usuario_estado ??
      d?.usuario_uf ??
      autorObj?.estado ??
      autorObj?.uf ??
      '',
  )
    .trim()
    .toUpperCase();

  const cidadeEstado =
    cidade && estado ? `${cidade} - ${estado}` : cidade || estado || '';

  if (bairro && cidadeEstado) {
    return `${bairro}, ${cidadeEstado}`;
  }
  if (bairro || cidadeEstado) {
    return bairro || cidadeEstado;
  }

  const direto = String(
    d?.bairro_cidade ||
      d?.bairroCidade ||
      d?.localizacao_descricao ||
      d?.endereco ||
      autorObj?.endereco ||
      '',
  ).trim();

  return direto || undefined;
}

async function buscarLocalPorCep(cep?: string | null): Promise<string | null> {
  const limpo = String(cep || '').replace(/\D/g, '');
  if (limpo.length !== 8) return null;

  if (cacheBairroPorCep.has(limpo)) {
    return cacheBairroPorCep.get(limpo) || null;
  }

  try {
    const res = await fetch(`https://viacep.com.br/ws/${limpo}/json/`);
    if (res.ok) {
      const data = await res.json();
      if (!data?.erro) {
        const bairro = String(data?.bairro || '').trim();
        const cidade = String(data?.localidade || '').trim();
        const uf = String(data?.uf || '').trim().toUpperCase();
        const cidadeUf = cidade && uf ? `${cidade} - ${uf}` : cidade || uf;
        const formatado =
          bairro && cidadeUf ? `${bairro}, ${cidadeUf}` : bairro || cidadeUf;

        if (formatado) {
          cacheBairroPorCep.set(limpo, formatado);
          return formatado;
        }
      }
    }
  } catch {}

  return null;
}

function normalizarDemanda(d: any): Demanda {
  const idBruto = d.id ?? d.id_demanda ?? Date.now();
  const nomeBruto =
    d.usuario ??
    d.nome_usuario ??
    d.usuario_nome ??
    d.solicitante ??
    d.autor ??
    d.nome;

  const nomeLimpo = String(nomeBruto ?? '').trim();

  const distanciaNum =
    d.distancia_km !== undefined && d.distancia_km !== null
      ? Number(d.distancia_km)
      : d.distanciaKm !== undefined && d.distanciaKm !== null
        ? Number(d.distanciaKm)
        : null;

  const distanciaValida =
    distanciaNum !== null && Number.isFinite(distanciaNum) ? distanciaNum : null;

  const localizacaoBruta = d.localizacao ? String(d.localizacao).trim() : '';
  const localNormalizada =
    distanciaValida !== null
      ? `A ${distanciaValida} km`
      : localizacaoBruta && localizacaoBruta.toLowerCase() !== 'próximo'
        ? localizacaoBruta.replace(/(km)+$/i, 'km')
        : '0 km';

  const raioBruto = d.raio_km ?? d.raioDefinido ?? d.raio;
  const raioDefinido =
    raioBruto !== undefined && raioBruto !== null && String(raioBruto).trim() !== ''
      ? formatarRaioTexto(String(raioBruto))
      : undefined;

  const cepBruto =
    d.cep ??
    d.usuario_cep ??
    d?.usuario_obj?.cep ??
    d?.autor_obj?.cep ??
    null;

  return {
    id: String(idBruto),
    titulo: d.titulo || '',
    descricao: d.descricao || '',
    usuario: nomeLimpo || 'Solicitante',
    membroDesde:
      d.membro_desde || d.membroDesde || d.usuario_membro_desde || undefined,
    categoria: d.categoria || d.nome_categoria || 'Outros',
    localizacao: localNormalizada,
    distanciaKm: distanciaValida,
    cep: cepBruto ? String(cepBruto) : null,
    bairroCidade: montarBairroCidadeEstado(d),
    raioDefinido,
    urgencia: d.urgencia || 'Média',
  };
}

function ordenarMaisRecentesPrimeiro(lista: Demanda[]): Demanda[] {
  return [...lista].sort((a, b) => {
    const numA = Number(a.id);
    const numB = Number(b.id);
    const ambosNumericos = !Number.isNaN(numA) && !Number.isNaN(numB);

    if (ambosNumericos) {
      return numB - numA;
    }
    return String(b.id).localeCompare(String(a.id));
  });
}

type MuralDemandasProps = {
  navigation: any;
  token?: string;
  nomeUsuario?: string;
  usuarioLogado?: UsuarioLogadoType;
};

const MuralDemandas = ({
  navigation,
  token,
  nomeUsuario,
  usuarioLogado,
}: MuralDemandasProps) => {
  const route = useRoute<any>();
  const apenasMinhas = Boolean(route.params?.apenasMinhas);
  const nomeUsuarioAtual = resolverNomeUsuario(usuarioLogado, nomeUsuario);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoriaAtiva, setCategoriaAtiva] = useState('Todas');
  const [localizacaoSelecionada, setLocalizacaoSelecionada] =
    useState<string>('TODAS');
  const [menuAberto, setMenuAberto] = useState<
    'CATEGORIA' | 'LOCALIZACAO' | null
  >(null);

  const [atualizandoLista, setAtualizandoLista] = useState(false);
  const [erroCarga, setErroCarga] = useState('');
  const [demandaSelecionada, setDemandaSelecionada] =
    useState<Demanda | null>(null);

  const [confirmarCancelamento, setConfirmarCancelamento] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState('');
  const [idsCancelados, setIdsCancelados] = useState<string[]>([]);

  const [demandas, setDemandas] = useState<Demanda[]>([]);

  useEffect(() => {
    let ativo = true;
    if (!demandaSelecionada) return;
    if (demandaSelecionada.bairroCidade || !demandaSelecionada.cep) return;

    buscarLocalPorCep(demandaSelecionada.cep).then((localEncontrado) => {
      if (!ativo || !localEncontrado) return;
      setDemandaSelecionada((atual) => {
        if (!atual || atual.id !== demandaSelecionada.id || atual.bairroCidade) {
          return atual;
        }
        return { ...atual, bairroCidade: localEncontrado };
      });
    });

    return () => {
      ativo = false;
    };
  }, [demandaSelecionada]);

  const carregarDemandas = useCallback(
    async (comSpinner = false) => {
      try {
        if (comSpinner) {
          setAtualizandoLista(true);
        }
        setErroCarga('');

        const headers: Record<string, string> = {};
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }

        const params = new URLSearchParams();
        const idLogado = usuarioLogado?.id_usuario ?? usuarioLogado?.id;
        if (
          idLogado !== undefined &&
          idLogado !== null &&
          String(idLogado).trim() !== ''
        ) {
          params.set('idUsuario', String(idLogado));
        }
        if (nomeUsuarioAtual && nomeUsuarioAtual !== 'Usuário') {
          params.set('nomeUsuario', nomeUsuarioAtual);
        }

        const qs = params.toString();
        const url = qs ? `${API_URL}?${qs}` : API_URL;

        const response = await fetch(url, { headers });
        if (!response.ok) {
          const textoErro = await response.text().catch(() => '');
          setErroCarga(
            `Erro ${response.status} ao carregar demandas${textoErro ? `: ${textoErro}` : ''}`,
          );
          return;
        }

        const dados = await response.json();
        const listaBruta = Array.isArray(dados)
          ? dados
          : Array.isArray(dados?.dados)
            ? dados.dados
            : [];
        const normalizadas = listaBruta.map(normalizarDemanda);
        const semCanceladas = normalizadas.filter(
          (item: Demanda) => !idsCancelados.includes(item.id),
        );
        setDemandas(ordenarMaisRecentesPrimeiro(semCanceladas));
      } catch (err: any) {
        setErroCarga(
          `Falha ao conectar em ${API_URL}: ${err?.message || 'erro de rede'}`,
        );
        setDemandas((prev) =>
          ordenarMaisRecentesPrimeiro(
            prev.filter((item) => !idsCancelados.includes(item.id)),
          ),
        );
      } finally {
        if (comSpinner) {
          setAtualizandoLista(false);
        }
      }
    },
    [token, usuarioLogado, nomeUsuarioAtual, idsCancelados],
  );

  useEffect(() => {
    carregarDemandas(false);
  }, [carregarDemandas]);

  useFocusEffect(
    useCallback(() => {
      carregarDemandas(false);
    }, [carregarDemandas]),
  );

  const categoriaAtualLabel = useMemo(() => {
    if (categoriaAtiva === 'Todas') return 'Categoria';
    return categoriaAtiva;
  }, [categoriaAtiva]);

  const localizacaoAtualLabel = useMemo(() => {
    return (
      OPCOES_LOCALIZACAO.find((o) => o.id === localizacaoSelecionada)?.label ||
      'Localização'
    );
  }, [localizacaoSelecionada]);

  function alternarMenu(tipo: 'CATEGORIA' | 'LOCALIZACAO') {
    setMenuAberto((prev) => (prev === tipo ? null : tipo));
  }

  const abrirCadastroDemanda = () => {
    const params = { nomeUsuario: nomeUsuarioAtual };
    const stackNav = navigation?.getParent?.();
    if (stackNav) {
      stackNav.navigate('CadastrarDemanda', params);
    } else {
      navigation?.navigate?.('CadastrarDemanda', params);
    }
  };

  const handleAjudar = (item: Demanda) => {
    const mensagem = `Deseja entrar em contato com ${item.usuario} para ajudar com "${item.titulo}"?`;

    if (Platform.OS === 'web') {
      const confirmou = window.confirm(mensagem);
      if (confirmou) {
        alert('Sucesso! Mensagem enviada. O solicitante entrará em contato.');
        setDemandaSelecionada(null);
      }
    } else {
      Alert.alert('Oferecer Ajuda', mensagem, [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: () => {
            Alert.alert(
              'Sucesso',
              'Mensagem enviada! O solicitante entrará em contato.',
            );
            setDemandaSelecionada(null);
          },
        },
      ]);
    }
  };

  const handleCancelarDemanda = async (item: Demanda) => {
    try {
      const headers: Record<string, string> = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      await fetch(`${API_URL}/${item.id}`, {
        method: 'DELETE',
        headers,
      });
    } catch {}

    setIdsCancelados((prev) =>
      prev.includes(item.id) ? prev : [...prev, item.id],
    );
    setDemandas((prev) => prev.filter((d) => d.id !== item.id));

    setConfirmarCancelamento(false);
    setDemandaSelecionada(null);
    setMensagemSucesso('Solicitação cancelada com sucesso!');
    setTimeout(() => setMensagemSucesso(''), 4000);
  };

  const demandasFiltradas = demandas.filter((item) => {
    if (idsCancelados.includes(item.id)) return false;

    if (apenasMinhas) {
      const usuarioItem = String(item.usuario || '')
        .trim()
        .toLowerCase();
      const nomeAtualLower = nomeUsuarioAtual.trim().toLowerCase();
      const ehMinha =
        (nomeAtualLower.length > 0 && usuarioItem === nomeAtualLower) ||
        usuarioItem === 'você' ||
        usuarioItem === 'usuário atual';

      if (!ehMinha) {
        return false;
      }
    }

    const termo = searchQuery.trim().toLowerCase();
    const atendeTexto =
      !termo ||
      item.titulo.toLowerCase().includes(termo) ||
      item.descricao.toLowerCase().includes(termo) ||
      item.usuario.toLowerCase().includes(termo);

    const atendeCategoria =
      categoriaAtiva === 'Todas' ||
      item.categoria.toLowerCase() === categoriaAtiva.toLowerCase();

    let atendeLocalizacao = true;
    if (localizacaoSelecionada !== 'TODAS') {
      const km = extrairKmLocalizacao(item);
      if (km === null) {
        atendeLocalizacao = false;
      } else if (localizacaoSelecionada === 'ATE_2') {
        atendeLocalizacao = km <= 2;
      } else if (localizacaoSelecionada === 'ATE_5') {
        atendeLocalizacao = km <= 5;
      } else if (localizacaoSelecionada === 'ATE_10') {
        atendeLocalizacao = km <= 10;
      }
    }

    return atendeTexto && atendeCategoria && atendeLocalizacao;
  });

  return (
    <View style={styles.container}>
      <View style={styles.barraFiltrosWrapper}>
        <View style={styles.caixaPesquisa}>
          <IconeLupa />
          <TextInput
            placeholder="Buscar demandas..."
            placeholderTextColor="#999999"
            onChangeText={setSearchQuery}
            value={searchQuery}
            style={styles.inputPesquisa}
          />
        </View>

        <View style={styles.linhaSelects}>
          <View style={styles.selectColuna}>
            <TouchableOpacity
              style={[
                styles.selectBox,
                (menuAberto === 'CATEGORIA' || categoriaAtiva !== 'Todas') &&
                  styles.selectBoxDestaque,
                menuAberto === 'CATEGORIA' && styles.selectBoxAberto,
              ]}
              activeOpacity={0.8}
              onPress={() => alternarMenu('CATEGORIA')}
            >
              <Text
                style={[
                  styles.selectTexto,
                  (menuAberto === 'CATEGORIA' || categoriaAtiva !== 'Todas') &&
                    styles.selectTextoAtivo,
                ]}
                numberOfLines={1}
              >
                {categoriaAtualLabel}
              </Text>
              <Text style={styles.selectSeta}>
                {menuAberto === 'CATEGORIA' ? '▴' : '▾'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.selectColuna}>
            <TouchableOpacity
              style={[
                styles.selectBox,
                (menuAberto === 'LOCALIZACAO' ||
                  localizacaoSelecionada !== 'TODAS') &&
                  styles.selectBoxDestaque,
                menuAberto === 'LOCALIZACAO' && styles.selectBoxAberto,
              ]}
              activeOpacity={0.8}
              onPress={() => alternarMenu('LOCALIZACAO')}
            >
              <Text
                style={[
                  styles.selectTexto,
                  (menuAberto === 'LOCALIZACAO' ||
                    localizacaoSelecionada !== 'TODAS') &&
                    styles.selectTextoAtivo,
                ]}
                numberOfLines={1}
              >
                {localizacaoAtualLabel}
              </Text>
              <Text style={styles.selectSeta}>
                {menuAberto === 'LOCALIZACAO' ? '▴' : '▾'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {menuAberto === 'CATEGORIA' ? (
          <View style={styles.dropdownFlutuante}>
            {CATEGORIAS_FILTRO.map((cat, index) => {
              const selecionada = categoriaAtiva === cat;
              const ehUltima = index === CATEGORIAS_FILTRO.length - 1;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.opcaoDropdown,
                    selecionada && styles.opcaoDropdownAtiva,
                    !ehUltima && styles.opcaoSeparador,
                  ]}
                  activeOpacity={0.75}
                  onPress={() => {
                    setCategoriaAtiva(cat);
                    setMenuAberto(null);
                  }}
                >
                  <Text
                    style={[
                      styles.textoOpcaoDropdown,
                      selecionada && styles.textoOpcaoDropdownAtiva,
                    ]}
                  >
                    {cat === 'Todas' ? 'Todas as categorias' : cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : null}

        {menuAberto === 'LOCALIZACAO' ? (
          <View style={styles.dropdownFlutuante}>
            {OPCOES_LOCALIZACAO.map((op, index) => {
              const selecionada = localizacaoSelecionada === op.id;
              const ehUltima = index === OPCOES_LOCALIZACAO.length - 1;
              return (
                <TouchableOpacity
                  key={op.id}
                  style={[
                    styles.opcaoDropdown,
                    selecionada && styles.opcaoDropdownAtiva,
                    !ehUltima && styles.opcaoSeparador,
                  ]}
                  activeOpacity={0.75}
                  onPress={() => {
                    setLocalizacaoSelecionada(op.id);
                    setMenuAberto(null);
                  }}
                >
                  <Text
                    style={[
                      styles.textoOpcaoDropdown,
                      selecionada && styles.textoOpcaoDropdownAtiva,
                    ]}
                  >
                    {op.id === 'TODAS' ? 'Todas as distâncias' : op.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : null}
      </View>

      {erroCarga !== '' ? (
        <Text style={styles.mensagemErro}>{erroCarga}</Text>
      ) : null}

      {mensagemSucesso !== '' ? (
        <Text style={styles.mensagemSucesso}>{mensagemSucesso}</Text>
      ) : null}

      <FlatList
        style={styles.flatList}
        data={demandasFiltradas}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={atualizandoLista}
            onRefresh={() => carregarDemandas(true)}
            colors={['#69445D']}
          />
        }
        ListEmptyComponent={
          <View style={styles.estadoVazio}>
            {atualizandoLista ? (
              <ActivityIndicator size="large" color="#69445D" />
            ) : (
              <Text style={styles.mensagemVazia}>
                Nenhuma demanda encontrada.
              </Text>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.tituloCard} numberOfLines={1}>
              {item.titulo}
            </Text>

            <Text style={styles.categoriaCard} numberOfLines={1}>
              {item.categoria}
            </Text>

            <Text style={styles.descCard} numberOfLines={3}>
              {item.descricao}
            </Text>

            <View style={styles.metaLinha}>
              <Text style={styles.localizacaoText}>{item.localizacao}</Text>
              <Text style={styles.usuarioText}>
                Solicitado por: {item.usuario}
              </Text>
            </View>

            <View style={styles.cardActions}>
              <TouchableOpacity
                style={styles.botaoAjudar}
                activeOpacity={0.85}
                onPress={() => handleAjudar(item)}
              >
                <Text style={styles.textoBotaoAjudar}>Ajudar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.botaoDetalhes}
                activeOpacity={0.85}
                onPress={() => {
                  setConfirmarCancelamento(false);
                  setDemandaSelecionada(item);
                }}
              >
                <Text style={styles.textoBotaoDetalhes}>Ver detalhes</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={abrirCadastroDemanda}
        label="Nova Demanda"
        color="#FFFDFC"
      />

      <Modal
        visible={!!demandaSelecionada}
        animationType="slide"
        onRequestClose={() => setDemandaSelecionada(null)}
      >
        <View style={styles.detalheTopoRoxo}>
          <TouchableOpacity
            style={styles.botaoVoltarModal}
            activeOpacity={0.8}
            onPress={() => setDemandaSelecionada(null)}
          >
            <Text style={styles.setaVoltarModal}>‹</Text>
            <Text style={styles.textoVoltarModal}>Voltar</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.modalContainer}
          contentContainerStyle={styles.modalConteudo}
          showsVerticalScrollIndicator={false}
        >
          {demandaSelecionada ? (
            <View style={styles.detalheCardFolha}>
              <Text style={styles.detalheTituloComTraco}>
                {demandaSelecionada.titulo}
              </Text>

              <Text style={styles.detalheLabel}>Categoria</Text>
              <Text style={styles.detalheCategoriaDestaque}>
                {demandaSelecionada.categoria}
              </Text>

              <Text style={styles.detalheLabel}>Descrição</Text>
              <Text style={styles.detalheDescricaoComTraco}>
                {demandaSelecionada.descricao || 'Sem descrição informada.'}
              </Text>

              <View style={styles.detalheBlocoInfo}>
                <View style={styles.detalheLinhaTitulo}>
                  <IconePinLocalizacao />
                  <Text style={styles.detalheTituloBloco}>
                    Distância/Localização
                  </Text>
                </View>
                <View style={styles.detalheLinhaLocal}>
                  <Text style={styles.detalheDistancia}>
                    {demandaSelecionada.localizacao}
                  </Text>
                  <Text style={styles.detalhePonto}>•</Text>
                  <Text style={styles.detalheCidade}>
                    {demandaSelecionada.bairroCidade || 'Localização não informada'}
                  </Text>
                </View>
              </View>

              <View style={styles.detalheBlocoInfo}>
                <View style={styles.detalheLinhaTitulo}>
                  <IconeAlvoRaio />
                  <Text style={styles.detalheTituloBloco}>Raio definido</Text>
                </View>
                <Text style={styles.detalheValor}>
                  {formatarRaioTexto(demandaSelecionada.raioDefinido)}
                </Text>
              </View>

              <View style={styles.detalheBlocoInfo}>
                <View style={styles.detalheLinhaTitulo}>
                  <IconeUsuarioSolicitante />
                  <Text style={styles.detalheTituloBloco}>
                    Dados do solicitante
                  </Text>
                </View>
                <Text style={styles.detalheValor}>
                  {demandaSelecionada.usuario}
                </Text>
                {demandaSelecionada.membroDesde ? (
                  <Text style={styles.detalheSubtexto}>
                    Membro desde {demandaSelecionada.membroDesde}
                  </Text>
                ) : null}
              </View>

              <TouchableOpacity
                style={styles.botaoAcaoPrincipal}
                activeOpacity={0.85}
                onPress={() => {
                  const item = demandaSelecionada;
                  setDemandaSelecionada(null);
                  handleAjudar(item);
                }}
              >
                <Text style={styles.textoBotaoPrincipal}>Ajudar</Text>
              </TouchableOpacity>

              {apenasMinhas &&
                (confirmarCancelamento ? (
                  <View style={styles.caixaConfirmacao}>
                    <Text style={styles.textoConfirmacao}>
                      Tem certeza que deseja cancelar esta solicitação?
                    </Text>

                    <Button
                      mode="contained"
                      buttonColor="#FF6B5A"
                      onPress={() => handleCancelarDemanda(demandaSelecionada)}
                    >
                      Sim, cancelar
                    </Button>

                    <Button
                      mode="outlined"
                      textColor="#69445D"
                      style={{ marginTop: 8, borderColor: '#69445D' }}
                      onPress={() => setConfirmarCancelamento(false)}
                    >
                      Não
                    </Button>
                  </View>
                ) : (
                  <Button
                    mode="outlined"
                    textColor="#FF6B5A"
                    style={{ marginTop: 12, borderColor: '#FF6B5A' }}
                    onPress={() => setConfirmarCancelamento(true)}
                  >
                    Cancelar solicitação
                  </Button>
                ))}
            </View>
          ) : null}
        </ScrollView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    backgroundColor: '#FFFDFC',
  },
  barraFiltrosWrapper: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 14,
    backgroundColor: '#FFFDFC',
    zIndex: 50,
    elevation: 0,
    overflow: 'visible',
  },
  caixaPesquisa: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7F5F6',
    borderWidth: 1,
    borderColor: '#E8E2E5',
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  lupaContainer: {
    width: 18,
    height: 18,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lupaCirculo: {
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#69445D',
    position: 'absolute',
    top: 1,
    left: 1,
  },
  lupaHaste: {
    width: 6,
    height: 2,
    backgroundColor: '#69445D',
    borderRadius: 1,
    position: 'absolute',
    bottom: 2,
    right: 1,
    transform: [{ rotate: '45deg' }],
  },
  inputPesquisa: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: '#352B31',
  },
  linhaSelects: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
    zIndex: 55,
    elevation: 0,
  },
  selectColuna: {
    flex: 1,
  },
  selectBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F7F5F6',
    borderWidth: 1,
    borderColor: '#E8E2E5',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    gap: 4,
  },
  selectBoxDestaque: {
    backgroundColor: '#F0E9ED',
    borderColor: '#69445D',
  },
  selectBoxAberto: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderColor: '#69445D',
  },
  selectTexto: {
    flex: 1,
    fontSize: 12,
    color: '#352B31',
    fontWeight: '600',
  },
  selectTextoAtivo: {
    color: '#69445D',
    fontWeight: '700',
  },
  selectSeta: {
    fontSize: 12,
    color: '#69445D',
    fontWeight: 'bold',
  },
  dropdownFlutuante: {
    position: 'absolute',
    top: '100%',
    left: 18,
    right: 18,
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#69445D',
    borderRadius: 12,
    zIndex: 60,
    elevation: 0,
    overflow: 'hidden',
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
  },
  opcaoDropdown: {
    paddingVertical: 11,
    paddingHorizontal: 16,
    backgroundColor: '#FFFDFC',
  },
  opcaoSeparador: {
    borderBottomWidth: 1,
    borderBottomColor: '#F0E9ED',
  },
  opcaoDropdownAtiva: {
    backgroundColor: '#F0E9ED',
  },
  textoOpcaoDropdown: {
    fontSize: 14,
    color: '#352B31',
  },
  textoOpcaoDropdownAtiva: {
    color: '#69445D',
    fontWeight: 'bold',
  },
  flatList: {
    flex: 1,
    width: '100%',
    zIndex: 1,
    elevation: 0,
  },
  list: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 92,
  },
  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EEE5EB',
    padding: 14,
    marginBottom: 12,
    elevation: 2,
  },
  tituloCard: {
    color: '#69445D',
    fontWeight: 'bold',
    fontSize: 16,
  },
  categoriaCard: {
    color: '#FF6B5A',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 4,
  },
  descCard: {
    color: '#666666',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 6,
  },
  metaLinha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  localizacaoText: {
    fontSize: 12,
    color: '#8E7DBE',
    fontWeight: '600',
  },
  usuarioText: {
    fontSize: 12,
    color: '#7F7380',
    fontWeight: '600',
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0E9ED',
    marginTop: 12,
    paddingTop: 12,
  },
  botaoAjudar: {
    backgroundColor: '#FF6B5A',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  textoBotaoAjudar: {
    color: '#FFFDFC',
    fontWeight: 'bold',
    fontSize: 12,
  },
  botaoDetalhes: {
    backgroundColor: '#69445D',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  textoBotaoDetalhes: {
    color: '#FFFDFC',
    fontWeight: 'bold',
    fontSize: 12,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#FF6B5A',
    borderRadius: 28,
    zIndex: 80,
    elevation: 80,
  },
  detalheTopoRoxo: {
    paddingTop: 6,
    paddingHorizontal: 16,
    paddingBottom: 10,
    backgroundColor: '#69445D',
  },
  botaoVoltarModal: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    minHeight: 36,
  },
  setaVoltarModal: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '500',
    marginRight: 4,
    lineHeight: 28,
  },
  textoVoltarModal: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
  modalContainer: {
    flex: 1,
    width: '100%',
    backgroundColor: '#FFFDFC',
  },
  modalConteudo: {
    flexGrow: 1,
    paddingBottom: 32,
    backgroundColor: '#FFFDFC',
  },
  detalheCardFolha: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 12,
    backgroundColor: '#FFFDFC',
  },
  detalheTituloComTraco: {
    fontSize: 22,
    color: '#69445D',
    fontWeight: '700',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE5EB',
  },
  detalheLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94758B',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginTop: 14,
    marginBottom: 4,
  },
  detalheCategoriaDestaque: {
    color: '#FF6B5A',
    fontWeight: '700',
    fontSize: 15,
    marginBottom: 4,
  },
  detalheDescricaoComTraco: {
    fontSize: 15,
    color: '#352B31',
    lineHeight: 22,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE5EB',
    marginBottom: 6,
  },
  detalheBlocoInfo: {
    paddingVertical: 12,
  },
  detalheLinhaTitulo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  detalheTituloBloco: {
    fontSize: 15,
    fontWeight: '700',
    color: '#69445D',
  },
  detalheLinhaLocal: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    paddingLeft: 26,
  },
  detalheDistancia: {
    fontSize: 14,
    fontWeight: '700',
    color: '#8E7DBE',
  },
  detalhePonto: {
    fontSize: 14,
    color: '#94758B',
    fontWeight: 'bold',
  },
  detalheCidade: {
    fontSize: 14,
    color: '#352B31',
  },
  detalheValor: {
    fontSize: 15,
    color: '#352B31',
    fontWeight: '600',
    paddingLeft: 26,
  },
  detalheSubtexto: {
    fontSize: 13,
    color: '#94758B',
    marginTop: 2,
    paddingLeft: 26,
  },
  iconeLinhaWrap: {
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinCabeca: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#69445D',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  pinMiolo: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FF6B5A',
  },
  pinPonta: {
    width: 2,
    height: 4,
    backgroundColor: '#69445D',
    marginTop: -1,
  },
  alvoExterno: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.8,
    borderColor: '#69445D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alvoMedio: {
    width: 9,
    height: 9,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#8E7DBE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alvoCentro: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FF6B5A',
  },
  usuarioCabeca: {
    width: 7,
    height: 7,
    borderRadius: 4,
    borderWidth: 1.8,
    borderColor: '#69445D',
    marginBottom: 1,
  },
  usuarioOmbros: {
    width: 14,
    height: 6,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    borderWidth: 1.8,
    borderColor: '#69445D',
  },
  botaoAcaoPrincipal: {
    marginTop: 20,
    backgroundColor: '#69445D',
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoBotaoPrincipal: {
    color: '#FFFDFC',
    fontWeight: '600',
    fontSize: 16,
  },
  caixaConfirmacao: {
    marginTop: 16,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#F7F5F6',
    borderWidth: 1,
    borderColor: '#EEE5EB',
  },
  textoConfirmacao: {
    marginBottom: 10,
    fontWeight: 'bold',
    color: '#69445D',
  },
  mensagemErro: {
    color: '#B3261E',
    backgroundColor: '#FDECEA',
    padding: 12,
    borderRadius: 10,
    marginHorizontal: 18,
    marginTop: 6,
    fontWeight: '600',
  },
  mensagemSucesso: {
    color: '#2E7D32',
    backgroundColor: '#E8F5E9',
    padding: 12,
    borderRadius: 10,
    marginHorizontal: 18,
    marginTop: 6,
    fontWeight: '600',
  },
  estadoVazio: {
    paddingVertical: 35,
    alignItems: 'center',
  },
  mensagemVazia: {
    textAlign: 'center',
    color: '#777777',
    fontSize: 14,
  },
});

export default MuralDemandas;