


import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  View,
  Text,
  TextInput,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  Image,
  TouchableOpacity,
  Modal,
  Pressable,
  RefreshControl,
} from 'react-native';

import Menu from '../components/Menu';
import { API_URL } from '../services/api';

// ========================================
// TIPAGEM DOS ITENS
// ========================================

type Item = {
  id_item: number;
  titulo: string;
  descricao?: string;
  tipo_item: string;
  estado_conservacao?: string;
  status: string;

  data_validade?: string | null;
  foto?: string | null;
  distancia_estimada?: string | null;

  localizacao?: {
    endereco?: string;
    bairro?: string | null;
    cidade?: string | null;
    estado?: string | null;
    latitude?: number | null;
    longitude?: number | null;
  };

  id_categoria?: number;

  categoria?: {
    id_categoria?: number;
    nome?: string;
    nome_categoria?: string;
  };
};

type UrgenciaFiltro =
  | 'TODAS'
  | 'URGENTE'
  | 'ATENCAO'
  | 'NORMAL'
  | 'SEM_VALIDADE'
  | 'VENCIDO';

type FiltroAberto =
  | 'categoria'
  | 'localizacao'
  | 'urgencia'
  | null;

type OpcaoFiltro = {
  valor: string | number;
  nome: string;
};

// ========================================
// OPÇÕES DOS FILTROS
// ========================================

const categorias = [
  { id: 0, nome: 'Todas' },
  { id: 1, nome: 'Roupas' },
  { id: 2, nome: 'Alimentos' },
  { id: 3, nome: 'Eletrônicos' },
  { id: 4, nome: 'Outros' },
];

const urgencias: {
  valor: UrgenciaFiltro;
  nome: string;
}[] = [
  { valor: 'TODAS', nome: 'Todas' },
  { valor: 'URGENTE', nome: 'Urgente (até 3 dias)' },
  { valor: 'ATENCAO', nome: 'Atenção (4 a 7 dias)' },
  { valor: 'NORMAL', nome: 'Normal (mais de 7 dias)' },
  { valor: 'SEM_VALIDADE', nome: 'Sem validade informada' },
  { valor: 'VENCIDO', nome: 'Prazo vencido' },
];

// ========================================
// FUNÇÕES AUXILIARES
// ========================================

// Identificar a categoria do item
function nomeCategoria(item: Item): string {
  return (
    item.categoria?.nome_categoria ||
    item.categoria?.nome ||
    'Categoria não informada'
  );
}

// Criar identificador de localização
function chaveLocalizacao(item: Item): string {
  const cidade = item.localizacao?.cidade?.trim() || '';
  const estado = item.localizacao?.estado?.trim() || '';

  if (!cidade && !estado) {
    return '';
  }

  return `${cidade.toLowerCase()}|${estado.toLowerCase()}`;
}

// Verificar se o item é um alimento
function ehAlimento(item: Item): boolean {
  return (
    item.tipo_item === 'ALIMENTO' ||
    (item.id_categoria ?? item.categoria?.id_categoria) === 2
  );
}

// Classificar urgência pela data de validade
function obterUrgencia(
  item: Item,
): UrgenciaFiltro | null {
  // A classificação de urgência é aplicada aos alimentos.
  if (!ehAlimento(item)) {
    return null;
  }

  if (!item.data_validade) {
    return 'SEM_VALIDADE';
  }

  const dataTexto = item.data_validade.slice(0, 10);

  const dataValidade = new Date(
    `${dataTexto}T23:59:59`,
  );

  if (Number.isNaN(dataValidade.getTime())) {
    return 'SEM_VALIDADE';
  }

  const diasRestantes = Math.ceil(
    (dataValidade.getTime() - Date.now()) /
      (1000 * 60 * 60 * 24),
  );

  if (diasRestantes < 0) {
    return 'VENCIDO';
  }

  if (diasRestantes <= 3) {
    return 'URGENTE';
  }

  if (diasRestantes <= 7) {
    return 'ATENCAO';
  }

  return 'NORMAL';
}

// Texto apresentado na publicação
function textoUrgencia(item: Item): string {
  const urgencia = obterUrgencia(item);

  switch (urgencia) {
    case 'URGENTE':
      return 'Vence em até 3 dias';

    case 'ATENCAO':
      return 'Vence em 4 a 7 dias';

    case 'NORMAL':
      return 'Validade acima de 7 dias';

    case 'VENCIDO':
      return 'Prazo de validade vencido';

    case 'SEM_VALIDADE':
      return 'Sem validade informada';

    default:
      return '';
  }
}

// ========================================
// TELA DO CATÁLOGO
// ========================================

export default function CatalogoScreen({
  navigation,
  route,
  token,
}: any) {
  const [itens, setItens] = useState<Item[]>([]);

  const [buscando, setBuscando] = useState(true);
  const [erro, setErro] = useState('');

  const [pesquisa, setPesquisa] = useState('');

  const [categoriaSelecionada, setCategoriaSelecionada] =
    useState<number>(
      route?.params?.categoriaInicial ?? 0,
    );

  const [localizacaoSelecionada, setLocalizacaoSelecionada] =
    useState('');

  const [urgenciaSelecionada, setUrgenciaSelecionada] =
    useState<UrgenciaFiltro>('TODAS');

  const [filtroAberto, setFiltroAberto] =
    useState<FiltroAberto>(null);

  // ========================================
  // CARREGAR DOAÇÕES DA API
  // ========================================

  const carregarItens = useCallback(async () => {
    try {
      setBuscando(true);
      setErro('');

      const resposta = await fetch(`${API_URL}/itens`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!resposta.ok) {
        throw new Error('Erro ao carregar doações.');
      }

      const dados = await resposta.json();

      if (!Array.isArray(dados)) {
        throw new Error('Formato de resposta inesperado.');
      }

      setItens(dados);
    } catch (error) {
      console.error('Erro ao carregar catálogo:', error);
      setErro('Não foi possível conectar ao servidor.');
    } finally {
      setBuscando(false);
    }
  }, [token]);

  useEffect(() => {
    carregarItens();
  }, [carregarItens]);

  // ========================================
  // RECEBER CATEGORIA DA HOME
  // ========================================

  useEffect(() => {
    setCategoriaSelecionada(
      route?.params?.categoriaInicial ?? 0,
    );
  }, [route?.params?.categoriaInicial]);

  // ========================================
  // LOCALIZAÇÕES AUTOMÁTICAS
  // ========================================

  const localidades = useMemo(() => {
    const mapa = new Map<string, string>();

    itens
      .filter((item) => item.status === 'DISPONIVEL')
      .forEach((item) => {
        const cidade = item.localizacao?.cidade?.trim() || '';
        const estado = item.localizacao?.estado?.trim() || '';

        const chave = chaveLocalizacao(item);

        if (chave && !mapa.has(chave)) {
          const nome = [cidade, estado]
            .filter(Boolean)
            .join(' - ');

          mapa.set(chave, nome);
        }
      });

    return Array.from(mapa.entries())
      .map(([valor, nome]) => ({
        valor,
        nome,
      }))
      .sort((a, b) => a.nome.localeCompare(b.nome));
  }, [itens]);

  // ========================================
  // FILTRAR DOAÇÕES
  // ========================================

  const itensFiltrados = useMemo(() => {
    return itens.filter((item) => {
      const textoPesquisa = pesquisa
        .trim()
        .toLowerCase();

      const correspondePesquisa = (
        `${item.titulo} ${item.descricao || ''}`
      )
        .toLowerCase()
        .includes(textoPesquisa);

      const idCategoria =
        item.id_categoria ??
        item.categoria?.id_categoria;

      const correspondeCategoria =
        categoriaSelecionada === 0 ||
        idCategoria === categoriaSelecionada;

      const correspondeLocalizacao =
        localizacaoSelecionada === '' ||
        chaveLocalizacao(item) === localizacaoSelecionada;

      const urgenciaItem = obterUrgencia(item);

      const correspondeUrgencia =
        urgenciaSelecionada === 'TODAS' ||
        urgenciaItem === urgenciaSelecionada;

      return (
        correspondePesquisa &&
        correspondeCategoria &&
        correspondeLocalizacao &&
        correspondeUrgencia &&
        item.status === 'DISPONIVEL'
      );
    });
  }, [
    itens,
    pesquisa,
    categoriaSelecionada,
    localizacaoSelecionada,
    urgenciaSelecionada,
  ]);

  // ========================================
  // OPÇÕES DO FILTRO ABERTO
  // ========================================

  const opcoesFiltro: OpcaoFiltro[] = useMemo(() => {
    if (filtroAberto === 'categoria') {
      return categorias.map((categoria) => ({
        valor: categoria.id,
        nome: categoria.nome,
      }));
    }

    if (filtroAberto === 'localizacao') {
      return [
        {
          valor: '',
          nome: 'Todas as localidades',
        },
        ...localidades,
      ];
    }

    if (filtroAberto === 'urgencia') {
      return urgencias.map((urgencia) => ({
        valor: urgencia.valor,
        nome: urgencia.nome,
      }));
    }

    return [];
  }, [filtroAberto, localidades]);

  // ========================================
  // SELECIONAR UMA OPÇÃO
  // ========================================

  function selecionarOpcao(valor: number | string) {
    if (filtroAberto === 'categoria') {
      const id = Number(valor);

      setCategoriaSelecionada(id);

      navigation.setParams({
        categoriaInicial: id,
      });
    } else if (filtroAberto === 'localizacao') {
      setLocalizacaoSelecionada(String(valor));
    } else if (filtroAberto === 'urgencia') {
      setUrgenciaSelecionada(valor as UrgenciaFiltro);
    }

    setFiltroAberto(null);
  }

  // ========================================
  // ABRIR DETALHES
  // ========================================

  function abrirDetalhes(item: Item) {
    navigation.navigate('DetalhesDoacao', { item });
  }

  // ========================================
  // RENDERIZAR CATÁLOGO
  // ========================================

  return (
    <>
      <View style={styles.container}>
        <View style={styles.conteudo}>

          {/* BARRA DE BUSCA */}
          <TextInput
            style={styles.pesquisa}
            placeholder="Buscar doações..."
            placeholderTextColor="#888888"
            value={pesquisa}
            onChangeText={setPesquisa}
          />

          {/* TRÊS FILTROS DO WIREFRAME */}
          <View style={styles.filtrosLinha}>

            <TouchableOpacity
              style={styles.filtroBotao}
              onPress={() => setFiltroAberto('categoria')}
              activeOpacity={0.8}
            >
              <Text
                style={styles.textoFiltro}
                numberOfLines={1}
              >
                Categoria ▾
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.filtroBotao}
              onPress={() => setFiltroAberto('localizacao')}
              activeOpacity={0.8}
            >
              <Text
                style={styles.textoFiltro}
                numberOfLines={1}
              >
                Localização ▾
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.filtroBotao}
              onPress={() => setFiltroAberto('urgencia')}
              activeOpacity={0.8}
            >
              <Text
                style={styles.textoFiltro}
                numberOfLines={1}
              >
                Urgência ▾
              </Text>
            </TouchableOpacity>

          </View>

          {/* LISTAGEM DAS DOAÇÕES */}
          <FlatList
            style={styles.lista}
            data={itensFiltrados}
            keyExtractor={(item) => String(item.id_item)}
            showsVerticalScrollIndicator={true}
            refreshControl={
              <RefreshControl
                refreshing={buscando}
                onRefresh={carregarItens}
                colors={['#69445D']}
              />
            }
            ListEmptyComponent={
              <View style={styles.estadoVazio}>
                {buscando ? (
                  <ActivityIndicator
                    size="large"
                    color="#69445D"
                  />
                ) : (
                  <>
                    <Text style={styles.mensagem}>
                      {erro ||
                        'Nenhuma doação disponível encontrada.'}
                    </Text>

                    {erro !== '' && (
                      <TouchableOpacity
                        style={styles.botaoTentarNovamente}
                        onPress={carregarItens}
                      >
                        <Text style={styles.textoBotaoDetalhes}>
                          Tentar novamente
                        </Text>
                      </TouchableOpacity>
                    )}
                  </>
                )}
              </View>
            }
            renderItem={({ item }) => {
              const cidade = item.localizacao?.cidade;
              const estado = item.localizacao?.estado;
              const urgencia = textoUrgencia(item);

              return (
                <View style={styles.card}>

                  {/* FOTO */}
                  {item.foto ? (
                    <Image
                      source={{ uri: item.foto }}
                      style={styles.imagemCard}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.semImagem}>
                      <Text style={styles.textoSemImagem}>
                        Sem foto
                      </Text>
                    </View>
                  )}

                  {/* INFORMAÇÕES */}
                  <View style={styles.conteudoCard}>
                    <Text
                      style={styles.tituloCard}
                      numberOfLines={1}
                    >
                      {item.titulo}
                    </Text>

                    <Text
                      style={styles.categoriaCard}
                      numberOfLines={1}
                    >
                      {nomeCategoria(item)}
                    </Text>

                    <Text
                      style={styles.descricaoCard}
                      numberOfLines={2}
                    >
                      {item.descricao || 'Sem descrição informada.'}
                    </Text>

                    {(cidade || estado) ? (
                      <Text
                        style={styles.localizacaoCard}
                        numberOfLines={1}
                      >
                        {[cidade, estado]
                          .filter(Boolean)
                          .join(' - ')}
                      </Text>
                    ) : null}

                    {item.distancia_estimada ? (
                      <Text style={styles.distanciaCard}>
                        {item.distancia_estimada}
                      </Text>
                    ) : null}

                    {urgencia ? (
                      <Text style={styles.urgenciaCard}>
                        {urgencia}
                      </Text>
                    ) : null}

                    <TouchableOpacity
                      style={styles.botaoDetalhes}
                      onPress={() => abrirDetalhes(item)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.textoBotaoDetalhes}>
                        Ver detalhes
                      </Text>
                    </TouchableOpacity>
                  </View>

                </View>
              );
            }}
          />

        </View>

        {/* MENU INFERIOR */}
        <Menu
          telaAtual="Inicio"
          aoNavegar={(tela) => {
            navigation.navigate('MainTabs', {
              screen: tela as
                | 'Inicio'
                | 'CadastrarDoacao'
                | 'MuralDemandas'
                | 'Perfil',
            });
          }}
        />
      </View>

      {/* MODAL DOS FILTROS */}
      <Modal
        visible={filtroAberto !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setFiltroAberto(null)}
      >
        <View style={styles.modalFundo}>

          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setFiltroAberto(null)}
          />

          <View style={styles.modalCartao}>
            <Text style={styles.tituloModal}>
              {filtroAberto === 'categoria'
                ? 'Escolher categoria'
                : filtroAberto === 'localizacao'
                  ? 'Escolher localização'
                  : 'Escolher urgência'}
            </Text>

            {opcoesFiltro.length === 0 &&
            filtroAberto === 'localizacao' ? (
              <Text style={styles.mensagem}>
                Nenhuma localização cadastrada nas doações disponíveis.
              </Text>
            ) : null}

            {opcoesFiltro.map((opcao) => {
              const selecionado =
                filtroAberto === 'categoria'
                  ? categoriaSelecionada === Number(opcao.valor)
                  : filtroAberto === 'localizacao'
                    ? localizacaoSelecionada === String(opcao.valor)
                    : urgenciaSelecionada === opcao.valor;

              return (
                <TouchableOpacity
                  key={String(opcao.valor)}
                  style={[
                    styles.opcaoModal,
                    selecionado && styles.opcaoSelecionada,
                  ]}
                  onPress={() => selecionarOpcao(opcao.valor)}
                >
                  <Text
                    style={[
                      styles.textoOpcao,
                      selecionado && styles.textoOpcaoSelecionada,
                    ]}
                  >
                    {opcao.nome}
                  </Text>

                  {selecionado && (
                    <Text style={styles.marcacaoSelecionada}>
                      ✓
                    </Text>
                  )}
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity
              style={styles.botaoFecharModal}
              onPress={() => setFiltroAberto(null)}
            >
              <Text style={styles.textoFecharModal}>
                Fechar
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

// ========================================
// ESTILOS
// ========================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  conteudo: {
    flex: 1,
    minHeight: 0,
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 8,
  },

  // BUSCA
  pesquisa: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#D8CDD5',
    borderRadius: 9,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 13,
    backgroundColor: '#FFFFFF',
    marginBottom: 12,
  },

  // TRÊS FILTROS
  filtrosLinha: {
    width: '100%',
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },

  filtroBotao: {
    flex: 1,
    minWidth: 0,
    borderWidth: 1,
    borderColor: '#CFC5CC',
    borderRadius: 7,
    paddingHorizontal: 5,
    paddingVertical: 10,
    backgroundColor: '#E9E9EC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  textoFiltro: {
    color: '#333333',
    fontSize: 11,
    fontWeight: '600',
  },

  // LISTA
  lista: {
    flex: 1,
  },

  // CARDS HORIZONTAIS
  card: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E9E2E6',
    padding: 9,
    marginBottom: 10,
  },

  imagemCard: {
    width: 88,
    height: 88,
    borderRadius: 7,
    backgroundColor: '#EEE9EC',
  },

  semImagem: {
    width: 88,
    height: 88,
    borderRadius: 7,
    backgroundColor: '#EEE9EC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  textoSemImagem: {
    color: '#888888',
    fontSize: 11,
  },

  conteudoCard: {
    flex: 1,
    minWidth: 0,
    marginLeft: 11,
    paddingVertical: 2,
  },

  tituloCard: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#69445D',
    marginBottom: 3,
  },

  categoriaCard: {
    fontSize: 11,
    color: '#FF6B5A',
    fontWeight: '600',
    marginBottom: 3,
  },

  descricaoCard: {
    fontSize: 11,
    color: '#555555',
    lineHeight: 15,
  },

  localizacaoCard: {
    fontSize: 10,
    color: '#69445D',
    marginTop: 3,
  },

  distanciaCard: {
    fontSize: 10,
    color: '#8E7DBE',
    marginTop: 3,
  },

  urgenciaCard: {
    fontSize: 10,
    color: '#FF6B5A',
    fontWeight: '600',
    marginTop: 3,
  },

  botaoDetalhes: {
    backgroundColor: '#69445D',
    borderRadius: 7,
    paddingVertical: 7,
    paddingHorizontal: 13,
    alignSelf: 'flex-start',
    marginTop: 7,
  },

  textoBotaoDetalhes: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },

  // ESTADO VAZIO
  estadoVazio: {
    flex: 1,
    paddingVertical: 35,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },

  mensagem: {
    textAlign: 'center',
    color: '#666666',
    fontSize: 13,
  },

  botaoTentarNovamente: {
    backgroundColor: '#69445D',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },

  // MODAL
  modalFundo: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },

  modalCartao: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    elevation: 5,
  },

  tituloModal: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#69445D',
    marginBottom: 12,
  },

  opcaoModal: {
    minHeight: 43,
    paddingHorizontal: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  opcaoSelecionada: {
    backgroundColor: '#F0E9ED',
  },

  textoOpcao: {
    color: '#444444',
    fontSize: 14,
  },

  textoOpcaoSelecionada: {
    color: '#69445D',
    fontWeight: 'bold',
  },

  marcacaoSelecionada: {
    color: '#69445D',
    fontWeight: 'bold',
    fontSize: 16,
  },

  botaoFecharModal: {
    marginTop: 12,
    backgroundColor: '#69445D',
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
  },

  textoFecharModal: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
});
