import React, { useCallback, useState } from 'react';
import {
  View,
  Image,
  TextInput,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from 'react-native';

import {
  Text,
  Button,
  Card,
} from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';

import { API_URL } from '../services/api';

import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { Rotas } from '../navigation/AppNavigator';

type MinhasDoacoesProps = {
  token: string;
  navigation: NativeStackNavigationProp<Rotas, 'MinhasDoacoes'>;
};

type Doacao = {
  id_item: number;
  titulo: string;
  descricao?: string | null;
  tipo_item: string;
  status: string;
  solicitacoes_pendentes?: number;

  foto?: string | null;
  data_validade?: string | null;
  categoria?: {
    nome: string;
  };
  localizacao?: {
    bairro?: string;
    cidade?: string;
  };
  distancia_estimada?: string | null;
};

export default function MinhasDoacoesScreen({
  token,
  navigation
}: MinhasDoacoesProps) {
  const [doacoes, setDoacoes] = useState<Doacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [mensagemSucesso, setMensagemSucesso] = useState('');
  const [doacaoParaCancelar, setDoacaoParaCancelar] = useState<number | null>(null);
  const [solicitacoes, setSolicitacoes] = useState<any[]>([]);
  const [pesquisa, setPesquisa] = useState('');

  const carregarDoacoes = useCallback(async () => {
    try {
      setCarregando(true);

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [respostaDoacoes, respostaResgates] = await Promise.all([
        fetch(`${API_URL}/itens/meus`, { headers }),
        fetch(`${API_URL}/resgates/meus`, { headers }),
      ]);

      if (!respostaDoacoes.ok || !respostaResgates.ok) {
        throw new Error('Não foi possível carregar suas doações e solicitações.');
      }

      const dadosDoacoes = await respostaDoacoes.json();
      const dadosResgates = await respostaResgates.json();

      const listaDoacoes = Array.isArray(dadosDoacoes)
        ? dadosDoacoes
        : dadosDoacoes.dados ?? [];

      const listaResgates = Array.isArray(dadosResgates)
        ? dadosResgates
        : dadosResgates.dados ?? [];

      const recebidas = listaResgates.filter(
        (resgate: any) =>
          resgate.eh_doador &&
          resgate.status?.trim().toUpperCase() === 'PENDENTE'
      );

      setSolicitacoes(recebidas);

      const doacoesAtualizadas = listaDoacoes.map((doacao: Doacao) => ({
        ...doacao,
        solicitacoes_pendentes: recebidas.filter(
          (resgate: any) =>
            Number(resgate.id_item) === Number(doacao.id_item)
        ).length,
      }));

      setDoacoes(doacoesAtualizadas);
    } catch (erro) {
      Alert.alert(
        'Erro',
        erro instanceof Error ? erro.message : 'Ocorreu um erro.',
      );
    } finally {
      setCarregando(false);
    }
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      carregarDoacoes();
    }, [carregarDoacoes])
  );

  async function abrirDetalhesResgate(item: Doacao) {
    try {
      const resgateEncontrado = solicitacoes.find(
        (resgate: any) =>
          Number(resgate.id_item) === Number(item.id_item) &&
          resgate.status?.trim().toUpperCase() === 'PENDENTE'
      );

      if (!resgateEncontrado?.id_reserva) {
        Alert.alert(
          'Aviso',
          'Nenhuma solicitação pendente encontrada para este item.'
        );
        return;
      }

      navigation.navigate('DetalhesResgate', {
        id_reserva: String(resgateEncontrado.id_reserva),
      });
    } catch (erro) {
      Alert.alert(
        'Erro',
        erro instanceof Error ? erro.message : 'Erro ao abrir a solicitação.',
      );
    }
  }

  async function cancelarDoacao(id_item: number) {
    try {
      const resposta = await fetch(
        `http://localhost:3000/itens/${id_item}/cancelar`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!resposta.ok) {
        throw new Error('Não foi possível cancelar a doação.');
      }

      setDoacaoParaCancelar(null);
      setMensagemSucesso('Doação cancelada com sucesso!');
      await carregarDoacoes();

    } catch (erro) {
      Alert.alert(
        'Erro',
        erro instanceof Error ? erro.message : 'Ocorreu um erro.',
      );
    }
  }

  const doacoesFiltradas = doacoes.filter((item) =>
    item.titulo.toLowerCase().includes(pesquisa.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.pesquisa}
        placeholder="Buscar nas minhas doações..."
        value={pesquisa}
        onChangeText={setPesquisa}
      />

      {mensagemSucesso !== '' && (
        <Text style={styles.mensagemSucesso}>
          {mensagemSucesso}
        </Text>
      )}

      <TouchableOpacity
        style={styles.botaoCadastrar}
        onPress={() => navigation.navigate('CadastrarDoacao')}
      >
        <Text style={styles.textoBotao}>+ Cadastrar nova doação</Text>
      </TouchableOpacity>

      {carregando ? (
        <ActivityIndicator size="large" color="#69445D" />
      ) : (
        <FlatList
          data={doacoesFiltradas}
          keyExtractor={(item) => String(item.id_item)}
          contentContainerStyle={{ paddingBottom: 25 }}
          ListEmptyComponent={
            <Text style={styles.vazio}>
              Nenhuma doação encontrada.
            </Text>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              {item.foto ? (
                <Image
                  source={{ uri: item.foto }}
                  style={styles.foto}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.fotoVazia}>
                  <Text style={{ color: '#777' }}>Sem foto</Text>
                </View>
              )}

              <View style={styles.informacoes}>
                <Text style={styles.tituloCard} numberOfLines={2}>
                  {item.titulo}
                </Text>

                <Text style={styles.categoria}>
                  {item.categoria?.nome || item.tipo_item}
                </Text>

                <Text style={styles.localizacao}>
                  {item.localizacao?.bairro ||
                    item.localizacao?.cidade ||
                    'Localização não informada'}
                </Text>

                {item.data_validade && (
                  <Text style={styles.validade}>
                    Validade: {new Date(item.data_validade).toLocaleDateString('pt-BR')}
                  </Text>
                )}

                {item.solicitacoes_pendentes ? (
                  <Text style={styles.aviso}>
                    {item.solicitacoes_pendentes} solicitação(ões) pendente(s)
                  </Text>
                ) : null}

                <TouchableOpacity
                  style={styles.botaoDetalhes}
                  onPress={() => {
                    if ((item.solicitacoes_pendentes ?? 0) > 0) {
                      abrirDetalhesResgate(item);
                    } else {
                      navigation.navigate('DetalhesDoacao', { item });
                    }
                  }}
                >
                  <Text style={styles.textoDetalhes}>Ver detalhes</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFDFC',
    padding: 16,
  },
  pesquisa: {
    height: 44,
    borderWidth: 1,
    borderColor: '#BDBDBD',
    borderRadius: 6,
    paddingHorizontal: 12,
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  botaoCadastrar: {
    backgroundColor: '#69445D',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  textoBotao: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  card: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#C9C9C9',
    borderRadius: 5,
    padding: 10,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
    minHeight: 125,
  },
  foto: {
    width: 82,
    height: 90,
    borderWidth: 1,
    borderColor: '#AAA',
    marginRight: 10,
  },
  fotoVazia: {
    width: 82,
    height: 90,
    backgroundColor: '#EEEEEE',
    borderWidth: 1,
    borderColor: '#AAA',
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  informacoes: {
    flex: 1,
    justifyContent: 'center',
  },
  tituloCard: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333333',
  },
  categoria: {
    fontSize: 12,
    color: '#777777',
    marginTop: 3,
  },
  localizacao: {
    fontSize: 11,
    color: '#888888',
    marginTop: 3,
  },
  validade: {
    fontSize: 11,
    color: '#888888',
    marginTop: 3,
  },
  aviso: {
    color: '#B3261E',
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 4,
  },
  botaoDetalhes: {
    backgroundColor: '#DADADA',
    padding: 7,
    borderRadius: 4,
    alignItems: 'center',
    marginTop: 7,
  },
  textoDetalhes: {
    color: '#333333',
    fontSize: 11,
    fontWeight: '600',
  },
  mensagemSucesso: {
    color: '#2E7D32',
    marginBottom: 10,
  },
  vazio: {
    textAlign: 'center',
    marginTop: 30,
    color: '#69445D',
  },
});