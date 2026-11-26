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
  Modal,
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

import { API_URL } from '../services/api';
import { useFocusEffect } from '@react-navigation/native';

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
  { id: 1, nome: 'Alimentos' },
  { id: 2, nome: 'Casa' },
  { id: 3, nome: 'Roupas' },
  { id: 4, nome: 'Pet' },
  { id: 5, nome: 'Higiene' },
  { id: 6, nome: 'Outros' },
];

function IconeLupa() {
  return (
    <View style={styles.lupaContainer} accessible={false}>
      <View style={styles.lupaCirculo} />
      <View style={styles.lupaHaste} />
    </View>
  );
}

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
  const [categoriaSelecionada, setCategoriaSelecionada] =
    useState<number>(0);
  const [listaCategoriaAberta, setListaCategoriaAberta] =
    useState(false);
  const [modalRegrasVisivel, setModalRegrasVisivel] =
    useState(false);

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

  useFocusEffect(
    useCallback(() => {
      carregarItens();
    }, [carregarItens])
  );

  function nomeCategoria(item: ItemDoacao) {
    return (
      item.categoria?.nome_categoria ||
      item.categoria?.nome ||
      item.categoria_nome ||
      'Categoria não informada'
    );
  }

  const categoriaAtualObj = useMemo(
    () =>
      categorias.find((c) => c.id === categoriaSelecionada) ||
      categorias[0],
    [categoriaSelecionada]
  );

  const itensFiltrados = useMemo(() => {
    const textoPesquisa = pesquisa.trim().toLowerCase();

    return itens.filter((item) => {
      const correspondePesquisa =
        !textoPesquisa ||
        item.titulo.toLowerCase().includes(textoPesquisa) ||
        (item.descricao || '')
          .toLowerCase()
          .includes(textoPesquisa);

      const idItemCategoria = Number(
        item.id_categoria ?? item.categoria?.id_categoria ?? 0
      );
      const nomeItemCategoria = nomeCategoria(item)
        .trim()
        .toLowerCase();
      const nomeFiltroCategoria = categoriaAtualObj.nome
        .trim()
        .toLowerCase();

      const correspondeCategoria =
        categoriaSelecionada === 0 ||
        idItemCategoria === categoriaSelecionada ||
        nomeItemCategoria === nomeFiltroCategoria;

      return (
        correspondePesquisa &&
        correspondeCategoria &&
        item.status === 'DISPONIVEL'
      );
    });
  }, [itens, pesquisa, categoriaSelecionada, categoriaAtualObj.nome]);

  function abrirDetalhes(item: ItemDoacao) {
    navegacaoStack?.navigate('DetalhesDoacao', { item });
  }

  const topoFixo = (
    <View style={styles.topoFixo}>
      <TouchableOpacity
        style={styles.botaoInterrogacaoTopo}
        activeOpacity={0.75}
        onPress={() => setModalRegrasVisivel(true)}
        accessibilityLabel="Como funcionam as fichas e o prazo de 48h"
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text style={styles.textoInterrogacaoTopo}>?</Text>
      </TouchableOpacity>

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

      <View style={styles.caixaPesquisa}>
        <IconeLupa />
        <TextInput
          style={styles.inputPesquisa}
          placeholder="Buscar doações..."
          placeholderTextColor="#999999"
          value={pesquisa}
          onChangeText={setPesquisa}
        />
      </View>

      <View style={styles.secaoCategoria}>
        <Text style={styles.tituloCategorias}>
          Categoria
        </Text>

        <TouchableOpacity
          style={[
            styles.selectBox,
            listaCategoriaAberta && styles.selectBoxAberto,
          ]}
          activeOpacity={0.8}
          onPress={() => setListaCategoriaAberta((prev) => !prev)}
        >
          <Text style={styles.selectTexto}>
            {categoriaAtualObj.nome}
          </Text>
          <Text style={styles.selectSeta}>
            {listaCategoriaAberta ? '▴' : '▾'}
          </Text>
        </TouchableOpacity>

        {listaCategoriaAberta ? (
          <View style={styles.listaOpcoesFlutuante}>
            {categorias.map((cat, index) => {
              const selecionada = cat.id === categoriaSelecionada;
              const ehUltima = index === categorias.length - 1;

              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.opcaoCategoria,
                    selecionada && styles.opcaoCategoriaAtiva,
                    !ehUltima && styles.opcaoSeparador,
                  ]}
                  activeOpacity={0.75}
                  onPress={() => {
                    setCategoriaSelecionada(cat.id);
                    setListaCategoriaAberta(false);
                  }}
                >
                  <Text
                    style={[
                      styles.textoOpcaoCategoria,
                      selecionada && styles.textoOpcaoCategoriaAtiva,
                    ]}
                  >
                    {cat.nome}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : null}
      </View>
    </View>
  );

  const cabecalhoLista = (
    <View style={styles.linhaTitulo}>
      <Text style={styles.tituloSecao}>
        Doações próximas de você
      </Text>
    </View>
  );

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
            activeOpacity={0.8}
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
      {topoFixo}

      <FlatList
        style={styles.flatList}
        data={itensFiltrados.slice(0, 2)}
        keyExtractor={(item) => String(item.id_item)}
        renderItem={renderItem}
        ListHeaderComponent={cabecalhoLista}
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
            <TouchableOpacity
              style={styles.botaoExplorarCatalogo}
              activeOpacity={0.85}
              onPress={() => {
                navigation.navigate('Catalogo');
              }}
            >
              <Text style={styles.textoExplorarCatalogo}>
                Explorar catálogo completo
              </Text>
              <Text style={styles.setaExplorar}>→</Text>
            </TouchableOpacity>
          </View>
        }
      />

      <Modal
        visible={modalRegrasVisivel}
        transparent
        animationType="fade"
        onRequestClose={() => setModalRegrasVisivel(false)}
      >
        <TouchableOpacity
          style={styles.backdropModal}
          activeOpacity={1}
          onPress={() => setModalRegrasVisivel(false)}
        >
          <TouchableOpacity
            style={styles.caixaModalRegras}
            activeOpacity={1}
            onPress={() => {}}
          >
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalTopo}>
                <View>
                  <Text style={styles.modalTag}>COMO FUNCIONA</Text>
                  <Text style={styles.tituloModalRegras}>
                    Fichas e regra das 48h
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.botaoFecharX}
                  activeOpacity={0.75}
                  onPress={() => setModalRegrasVisivel(false)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={styles.textoFecharX}>✕</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.topicoRoxo}>
                <Text style={styles.subtituloTopicoRoxo}>
                  Como ganhar fichas
                </Text>
                <Text style={styles.textoTopico}>
                  Ao concluir doações e validar entregas no app, você
                  acumula fichas para solicitar novos itens no catálogo.
                </Text>
              </View>

              <View style={styles.divisorPopup} />

              <View style={styles.topicoCoral}>
                <Text style={styles.subtituloTopicoCoral}>
                  Prazo de 48 horas
                </Text>
                <Text style={styles.textoTopico}>
                  Após 48 horas publicada sem resgate, a doação passa a
                  ter resgate gratuito, sem consumir ficha.
                </Text>
              </View>

              <TouchableOpacity
                style={styles.botaoFecharModal}
                activeOpacity={0.85}
                onPress={() => setModalRegrasVisivel(false)}
              >
                <Text style={styles.textoBotaoFecharModal}>
                  Entendi
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    backgroundColor: '#FFFDFC',
  },

  topoFixo: {
    width: '100%',
    paddingHorizontal: 18,
    paddingBottom: 12,
    backgroundColor: '#FFFDFC',
    zIndex: 50,
    elevation: 0,
  },

  botaoInterrogacaoTopo: {
    position: 'absolute',
    top: 14,
    right: 18,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFDFC',
    borderWidth: 1.5,
    borderColor: '#69445D',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 65,
  },

  textoInterrogacaoTopo: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#69445D',
    lineHeight: 16,
  },

  flatList: {
    flex: 1,
    width: '100%',
    zIndex: 1,
    elevation: 0,
  },

  lista: {
    width: '100%',
    paddingHorizontal: 18,
    paddingBottom: 20,
  },

  cabecalho: {
    width: '100%',
    paddingTop: 20,
    paddingBottom: 14,
  },

  logo: {
    width: 190,
    height: 110,
    alignSelf: 'center',
    marginBottom: 4,
  },

  frase: {
    width: '100%',
    fontSize: 13,
    color: '#7F7380',
    marginTop: 2,
    marginBottom: 20,
    lineHeight: 19,
    textAlign: 'center',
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
    marginBottom: 30,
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
    paddingVertical: 13,
    fontSize: 15,
    color: '#352B31',
  },

  secaoCategoria: {
    width: '100%',
    marginBottom: 4,
    position: 'relative',
    zIndex: 60,
    elevation: 0,
    overflow: 'visible',
  },

  tituloCategorias: {
    fontSize: 14,
    color: '#69445D',
    fontWeight: 'bold',
    marginBottom: 6,
  },

  selectBox: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F7F5F6',
    borderWidth: 1,
    borderColor: '#E8E2E5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },

  selectBoxAberto: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderColor: '#69445D',
  },

  selectTexto: {
    fontSize: 15,
    color: '#352B31',
    fontWeight: '500',
  },

  selectSeta: {
    fontSize: 14,
    color: '#69445D',
    fontWeight: 'bold',
  },

  listaOpcoesFlutuante: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: '#69445D',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    zIndex: 70,
    elevation: 0,
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
  },

  opcaoCategoria: {
    paddingVertical: 11,
    paddingHorizontal: 16,
    backgroundColor: '#FFFDFC',
  },

  opcaoSeparador: {
    borderBottomWidth: 1,
    borderBottomColor: '#F0E9ED',
  },

  opcaoCategoriaAtiva: {
    backgroundColor: '#F0E9ED',
  },

  textoOpcaoCategoria: {
    fontSize: 14,
    color: '#352B31',
  },

  textoOpcaoCategoriaAtiva: {
    color: '#69445D',
    fontWeight: 'bold',
  },

  tituloSecao: {
    fontSize: 19,
    color: '#69445D',
    fontWeight: 'bold',
  },

  linhaTitulo: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
    marginBottom: 16,
  },

  card: {
    width: '100%',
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

  backdropModal: {
    flex: 1,
    backgroundColor: 'rgba(53, 43, 49, 0.5)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },

  caixaModalRegras: {
    backgroundColor: '#FFFDFC',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EEE5EB',
    padding: 22,
    maxHeight: '82%',
    elevation: 6,
  },

  modalTopo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 18,
  },

  modalTag: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: '#8E7DBE',
    marginBottom: 4,
  },

  tituloModalRegras: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#69445D',
  },

  botaoFecharX: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F0E9ED',
    alignItems: 'center',
    justifyContent: 'center',
  },

  textoFecharX: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#69445D',
  },

  topicoRoxo: {
    borderLeftWidth: 3,
    borderLeftColor: '#69445D',
    paddingLeft: 14,
    paddingVertical: 2,
  },

  subtituloTopicoRoxo: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#69445D',
    marginBottom: 5,
  },

  divisorPopup: {
    height: 1,
    backgroundColor: '#EEE5EB',
    marginVertical: 16,
  },

  topicoCoral: {
    borderLeftWidth: 3,
    borderLeftColor: '#FF6B5A',
    paddingLeft: 14,
    paddingVertical: 2,
  },

  subtituloTopicoCoral: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FF6B5A',
    marginBottom: 5,
  },

  textoTopico: {
    fontSize: 14,
    lineHeight: 21,
    color: '#352B31',
  },

  botaoFecharModal: {
    marginTop: 22,
    backgroundColor: '#69445D',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },

  textoBotaoFecharModal: {
    color: '#FFFDFC',
    fontSize: 15,
    fontWeight: 'bold',
  },
});