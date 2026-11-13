import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { Button } from 'react-native-paper';

import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type {
  AbasPrincipais,
  Rotas,
} from '../navigation/AppNavigator';

import { API_URL } from '../Services/api';

type ItemDoacao = {
  id_item: number;
  titulo: string;
  descricao?: string;
  tipo_item?: string;
  status?: string;
  id_categoria?: number;
  categoria?: {
    id_categoria?: number;
    nome?: string;
    nome_categoria?: string;
  };
  categoria_nome?: string;
  foto?: string;
  distancia_estimada?: string;
  data_validade?: string;
  data_publicacao?: string;
};

type Props = BottomTabScreenProps<AbasPrincipais, 'Inicio'> & {
  token: string;
};

const categorias = [
  { id: 0, nome: 'Todas' },
  { id: 2, nome: 'Alimentos' },
  { id: 1, nome: 'Roupas' },
  { id: 3, nome: 'Eletrônicos' },
  { id: 4, nome: 'Outros' },
];


export default function InicioScreen({
  navigation,
  token,
}: Props) {

  const navegacaoStack =
    navigation.getParent<NativeStackNavigationProp<Rotas>>();

  const [itens, setItens] = useState<ItemDoacao[]>([]);
  const [buscando, setBuscando] = useState(true);
  const [erro, setErro] = useState('');

  const [pesquisa, setPesquisa] = useState('');
  useState(0);

  // CARREGAR DOAÇÕES DA API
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
      console.error('Erro ao carregar doações:', error);
      setErro('Não foi possível carregar as doações.');
    } finally {
      setBuscando(false);
    }
  }, [token]);

  useEffect(() => {
    carregarItens();
  }, [carregarItens]);

  // NOME DA CATEGORIA
  function nomeCategoria(item: ItemDoacao) {
    return (
      item.categoria?.nome_categoria ||
      item.categoria?.nome ||
      item.categoria_nome ||
      'Categoria não informada'
    );
  }

  // BUSCA E FILTROS
  const itensFiltrados = useMemo(() => {
    const textoPesquisa = pesquisa.trim().toLowerCase();

    return itens.filter((item) => {
      const correspondePesquisa =
        item.titulo.toLowerCase().includes(textoPesquisa) ||
        (item.descricao || '')
          .toLowerCase()
          .includes(textoPesquisa);

      return correspondePesquisa && item.status === 'DISPONIVEL';
    });
  }, [itens, pesquisa]);


  function abrirDetalhes(item: ItemDoacao) {
    navegacaoStack?.navigate('DetalhesDoacao', { item });
  }

  // CABEÇALHO DO FEED
  const cabecalho = (
    <View>
      {/* LOGO E BORDÃO */}
      <View style={styles.cabecalho}>
        <Image
          source={require('../../assets/logo-nao-joga-fora-transparente.png')}
          style={styles.logo}
          resizeMode="contain"
        />

        <Text style={styles.frase}>
          O que sobra para você pode fazer a diferença
          para outra pessoa.
        </Text>
      </View>

      {/* BARRA DE BUSCA */}
      <TextInput
        style={styles.pesquisa}
        placeholder="Buscar doações..."
        placeholderTextColor="#999999"
        value={pesquisa}
        onChangeText={setPesquisa}
      />

      {/* CATEGORIAS */}
      <Text style={styles.tituloCategorias}>
        Explore por categoria
      </Text>

      <View style={styles.containerCategorias}>
        {categorias.map((categoria) => (
          <TouchableOpacity
            key={categoria.id}
            style={styles.botaoCategoria}
            activeOpacity={0.8}
            onPress={() =>
              navegacaoStack?.navigate('Catalogo', {
                categoriaInicial: categoria.id,
   })
            }
          >
            <Text style={styles.textoCategoria}>
              {categoria.nome}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* TÍTULO DAS PUBLICAÇÕES */}
      <View style={styles.linhaTitulo}>
        <Text style={styles.tituloSecao}>
          Doações próximas de você
        </Text>
      </View>
    </View>
  );

  // CARD DE DOAÇÃO
  function renderItem({ item }: { item: ItemDoacao }) {
    return (
      <View style={styles.card}>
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

        <View style={styles.conteudoCard}>
          <Text style={styles.tituloCard} numberOfLines={1}>
            {item.titulo}
          </Text>

          <Text style={styles.categoriaCard} numberOfLines={1}>
            {nomeCategoria(item)}
          </Text>

          <Text style={styles.descricaoCard} numberOfLines={2}>
            {item.descricao || 'Sem descrição informada.'}
          </Text>

          {item.distancia_estimada ? (
            <Text style={styles.distanciaCard}>
              {item.distancia_estimada}
            </Text>
          ) : null}

          <TouchableOpacity
            style={styles.botaoDetalhes}
            onPress={() => abrirDetalhes(item)}
          >
            <Text style={styles.textoBotaoDetalhes}>
              Ver detalhes
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={itensFiltrados.slice(0, 2)}
        keyExtractor={(item) => String(item.id_item)}
        renderItem={renderItem}
        ListHeaderComponent={cabecalho}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.lista}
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
                <Text style={styles.mensagemVazia}>
                  {erro ||
                    'Nenhuma doação disponível encontrada.'}
                </Text>

                {erro !== '' ? (
                  <Button
                    mode="outlined"
                    onPress={carregarItens}
                  >
                    Tentar novamente
                  </Button>
                ) : null}
              </>
            )}
          </View>
        }
        ListFooterComponent={
          <View style={styles.rodapeLista}>

            {/* BOTÃO PARA ABRIR O CATÁLOGO */}
            <TouchableOpacity
              style={styles.botaoExplorarCatalogo}
              activeOpacity={0.85}
              onPress={() => navegacaoStack?.navigate('Catalogo')}
            >
              <Text style={styles.textoExplorarCatalogo}>
                Explorar catálogo completo
              </Text>

              <Text style={styles.setaExplorar}>→</Text>
            </TouchableOpacity>

            {/* ÁREA DE TESTES - MANTIDA NO CÓDIGO */}
            {false && (
              <View style={styles.areaTestes}>
                <Text style={styles.tituloTestes}>
                  Área de testes
                </Text>

                <Text style={styles.avisoTestes}>
                  Botões temporários para desenvolvimento.
                </Text>

                <Button
                  mode="contained"
                  buttonColor="#8E7DBE"
                  onPress={() =>
                    navegacaoStack?.navigate('AvaliarUsuario', {
                      nomeUsuario: 'Usuário de teste',
                      modoTeste: true,
                    })
                  }
                  style={styles.botaoTeste}
                  contentStyle={{ minHeight: 48 }}
                >
                  Testar avaliação
                </Button>

                <Button
                  mode="outlined"
                  onPress={() =>
                    navegacaoStack?.navigate('EntregaConfirmada', {
                      item: {
                        id_item: 1,
                        titulo: 'Item de teste',
                        categoria_nome: 'Outros',
                        descricao: 'Item utilizado para teste',
                        data_validade: '',
                        distancia_estimada: '',
                        data_publicacao: '',
                        gratuito: false,
                        avaliacao_doador: {
                          nota: 5,
                          total_avaliacoes: 1,
                        },
                        foto: '',
                        id_usuario: 1,
                        id_categoria: 4,
                      },
                      id_reserva: 1,
                      id_usuario_avaliado: 1,
                      nomeUsuario: 'Usuário de teste',
                    })
                  }
                  style={styles.botaoTeste}
                  contentStyle={{ minHeight: 48 }}
                >
                  Testar confirmação de entrega
                </Button>
              </View>
            )}

          </View>
        }
      />

    </View>
  );
}



const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    minWidth: 0,
    backgroundColor: '#FFFDFC',
  },

  lista: {
    width: '100%',
    paddingHorizontal: 18,
    paddingBottom: 20,
  },

  // CABEÇALHO
  cabecalho: {
    width: '100%',
    minWidth: 0,
    paddingTop: 24,
    paddingBottom: 18,
  },

  logo: {
    width: 190,
    height: 115,
    alignSelf: 'center',
    marginBottom: 4,
  },

  frase: {
    width: '100%',
    fontSize: 13,
    color: '#7F7380',
    marginTop: 2,
    marginBottom: 12,
    lineHeight: 19,
    textAlign: 'center',
    flexShrink: 1,
  },

  // BUSCA
  pesquisa: {
    width: '100%',
    minWidth: 0,
    backgroundColor: '#F7F5F6',
    borderWidth: 1,
    borderColor: '#E8E2E5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 15,
    marginBottom: 20,
    alignSelf: 'stretch',
  },

  tituloCategorias: {
    fontSize: 16,
    color: '#69445D',
    fontWeight: 'bold',
    marginBottom: 10,
  },

  containerCategorias: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    marginBottom: 18,
  },

  botaoCategoria: {
    width: '31.5%',
    marginRight: '1.5%',
    marginBottom: 8,
    minHeight: 40,
    paddingHorizontal: 5,
    paddingVertical: 9,
    backgroundColor: '#F0E9ED',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  textoCategoria: {
    fontSize: 12,
    color: '#69445D',
    fontWeight: '600',
    textAlign: 'center',
  },

  // TÍTULO DAS PUBLICAÇÕES
  tituloSecao: {
    fontSize: 19,
    color: '#69445D',
    fontWeight: 'bold',
    flexShrink: 1,
  },

  linhaTitulo: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 16,
    gap: 8,
  },

  // CARDS DAS DOAÇÕES
  card: {
    width: '100%',
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EEE5EB',
    padding: 10,
    marginBottom: 12,
    overflow: 'hidden',
    elevation: 2,
  },

  imagemCard: {
    width: 92,
    height: 92,
    borderRadius: 9,
    backgroundColor: '#F0E9ED',
  },

  semImagem: {
    width: 92,
    height: 92,
    borderRadius: 9,
    backgroundColor: '#F0E9ED',
    alignItems: 'center',
    justifyContent: 'center',
  },

  textoSemImagem: {
    color: '#888888',
    fontSize: 11,
    textAlign: 'center',
  },

  conteudoCard: {
    flex: 1,
    minWidth: 0,
    padding: 0,
    marginLeft: 12,
  },

  tituloCard: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#69445D',
  },

  categoriaCard: {
    color: '#FF6B5A',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 4,
  },

  descricaoCard: {
    fontSize: 12,
    lineHeight: 16,
    color: '#666666',
    marginTop: 4,
  },

  distanciaCard: {
    fontSize: 11,
    color: '#8E7DBE',
    marginTop: 4,
  },

  botaoDetalhes: {
    backgroundColor: '#69445D',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 8,
  },

  textoBotaoDetalhes: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },

  // ESTADO VAZIO
  estadoVazio: {
    paddingVertical: 35,
    alignItems: 'center',
    gap: 14,
  },

  mensagemVazia: {
    textAlign: 'center',
    color: '#777777',
    fontSize: 14,
  },

  // BOTÃO DO CATÁLOGO
  rodapeLista: {
    width: '100%',
    marginTop: 10,
    marginBottom: 20,
  },

  botaoExplorarCatalogo: {
    width: '100%',
    backgroundColor: '#69445D',
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  textoExplorarCatalogo: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },

  setaExplorar: {
    color: '#FFFFFF',
    fontSize: 18,
    marginLeft: 9,
  },

  // ÁREA DE TESTES
  areaTestes: {
    marginTop: 28,
    marginBottom: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#D8CDD5',
    borderRadius: 12,
    backgroundColor: '#FAF7FA',
  },

  tituloTestes: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#69445D',
  },

  avisoTestes: {
    fontSize: 12,
    color: '#777777',
    marginTop: 5,
    marginBottom: 12,
  },

  botaoTeste: {
    marginTop: 9,
    borderRadius: 10,
  },
});


