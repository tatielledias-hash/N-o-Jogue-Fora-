
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  Image,
  TouchableOpacity,
} from 'react-native';
import { Card, Button, FAB } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';

type Item = {
  id_item: number;
  titulo: string;
  descricao?: string;
  tipo_item: string;
  estado_conservacao?: string;
  foto?: string | null;
  status: string;
  id_categoria?: number;
  categoria?: {
    id_categoria?: number;
    nome?: string;
    nome_categoria?: string;
  };
};

export default function CatalogoScreen({ navigation, token }: any) {
  const [itens, setItens] = useState<Item[]>([]);
  const [buscando, setBuscando] = useState(true);
  const [erro, setErro] = useState('');

  const [pesquisa, setPesquisa] = useState('');
  const [tipoSelecionado, setTipoSelecionado] = useState('TODOS');
  const [categoriaSelecionada, setCategoriaSelecionada] = useState(0);

  async function carregarItens() {
    try {
      setBuscando(true);
      setErro('');

      const resposta = await fetch('http://localhost:3000/itens', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!resposta.ok) {
        throw new Error('Não foi possível carregar as doações.');
      }

      const dados = await resposta.json();
      setItens(dados);
    } catch (error) {
      setErro('Não foi possível conectar ao servidor.');
    } finally {
      setBuscando(false);
    }
  }

  useEffect(() => {
    carregarItens();
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      carregarItens();
    }, [])
  );

  const itensFiltrados = itens.filter((item) => {
    const correspondePesquisa = item.titulo
      .toLowerCase()
      .includes(pesquisa.toLowerCase());

    const correspondeTipo =
      tipoSelecionado === 'TODOS' ||
      item.tipo_item === tipoSelecionado;

    const idCategoria =
      item.id_categoria ?? item.categoria?.id_categoria;

    const correspondeCategoria =
      categoriaSelecionada === 0 ||
      idCategoria === categoriaSelecionada;

    return (
      correspondePesquisa &&
      correspondeTipo &&
      correspondeCategoria &&
      item.status === 'DISPONIVEL'
    );
  });

  function nomeCategoria(item: Item) {
    return (
      item.categoria?.nome_categoria ||
      item.categoria?.nome ||
      'Categoria não informada'
    );
  }

  return (
    <View style={styles.container}>

      <TextInput
        style={styles.pesquisa}
        placeholder="Buscar doação pelo título..."
        value={pesquisa}
        onChangeText={setPesquisa}
      />

      <Text style={styles.subtitulo}>Filtrar por tipo</Text>

      <View style={styles.filtros}>
        {['TODOS', 'ALIMENTO', 'OBJETO'].map((tipo) => (
          <Button
            key={tipo}
            mode={tipoSelecionado === tipo ? 'contained' : 'outlined'}
            onPress={() => setTipoSelecionado(tipo)}
            compact
          >
            {tipo === 'TODOS' ? 'Todos' : tipo}
          </Button>
        ))}
      </View>

      <Text style={styles.subtitulo}>Filtrar por categoria</Text>

      <View style={styles.filtros}>
        {[
          { id: 0, nome: 'Todas' },
          { id: 1, nome: 'Roupas' },
          { id: 2, nome: 'Alimentos' },
          { id: 3, nome: 'Eletrônicos' },
          { id: 4, nome: 'Outros' },
        ].map((categoria) => (
          <Button
            key={categoria.id}
            mode={
              categoriaSelecionada === categoria.id
                ? 'contained'
                : 'outlined'
            }
            onPress={() => setCategoriaSelecionada(categoria.id)}
            compact
          >
            {categoria.nome}
          </Button>
        ))}
      </View>

      {buscando ? (
        <ActivityIndicator size="large" color="#69445D" />
      ) : erro ? (
        <Text style={styles.mensagem}>{erro}</Text>
      ) : (
        <FlatList
          data={itensFiltrados}
          keyExtractor={(item) => String(item.id_item)}
          ListEmptyComponent={
            <Text style={styles.mensagem}>
              Nenhuma doação disponível encontrada.
            </Text>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              {item.foto ? (
                <Image
                  source={{ uri: item.foto }}
                  style={styles.imagemCard}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.semImagem}>
                  <Text style={styles.textoSemImagem}>Sem foto</Text>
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

                <TouchableOpacity
                  style={styles.botaoDetalhes}
                  onPress={() =>
                    navigation.navigate('DetalhesDoacao', { item })
                  }
                  activeOpacity={0.8}
                >
                  <Text style={styles.textoBotaoDetalhes}>
                    Ver detalhes
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />

      )}
      {/* BOTÃO FLUTUANTE DE NOVA DOAÇÃO */}
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => navigation.navigate('CadastrarDoacao')}
        label="Nova Doação"
        color="#FFFDFC"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#FFFFFF',
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#69445D',
    marginBottom: 16,
  },
  pesquisa: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  subtitulo: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    marginTop: 8,
  },
  filtros: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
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
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#FF6B5A',
    borderRadius: 28,
  },
  mensagem: {
    textAlign: 'center',
    marginTop: 24,
    color: '#666666',
  },
  estadoVazio: {
    paddingVertical: 35,
    alignItems: 'center',
    gap: 14,
  },
});
