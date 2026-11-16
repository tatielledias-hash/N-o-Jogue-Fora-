
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { Card, Button } from 'react-native-paper';
import { API_URL } from '../services/api';

type Item = {
  id_item: number;
  titulo: string;
  descricao?: string;
  tipo_item: string;
  estado_conservacao?: string;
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

      const resposta = await fetch(`${API_URL}/itens`, {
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
      <Text style={styles.titulo}>Catálogo de Doações</Text>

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
            <Card style={styles.card}>
              <Card.Content>
                <Text style={styles.tituloCard}>{item.titulo}</Text>

                <Text>
                  {item.descricao || 'Sem descrição'}
                </Text>

                <Text>Tipo: {item.tipo_item}</Text>

                <Text>Categoria: {nomeCategoria(item)}</Text>

                {item.estado_conservacao ? (
                  <Text>
                    Conservação: {item.estado_conservacao}
                  </Text>
                ) : null}

                <Button
                  mode="contained"
                  style={styles.botaoDetalhes}
                  onPress={() =>
                    navigation.navigate('DetalhesDoacao', { item })
                  }
                >
                  Ver detalhes
                </Button>

              </Card.Content>
            </Card>
          )}
        />
      )}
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
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
  },
  tituloCard: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#69445D',
    marginBottom: 8,
  },
  mensagem: {
    textAlign: 'center',
    marginTop: 24,
    color: '#666666',
  },
  botaoDetalhes: {
    marginTop: 12,
    backgroundColor: '#69445D',
  },
});
