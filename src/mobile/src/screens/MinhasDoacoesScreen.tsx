import React, { useCallback, useState } from 'react';
import {
  View,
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

  return (
    <View style={styles.container}>
      <Text variant="headlineMedium" style={styles.titulo}>
        Minhas Doações
      </Text>

      {mensagemSucesso !== '' && (
        <Text style={styles.mensagemSucesso}>
          {mensagemSucesso}
        </Text>
      )}

      <Button
        mode="contained"
        buttonColor="#69445D"
        onPress={() => navigation.navigate('CadastrarDoacao')}
        style={styles.botao}
      >
        Cadastrar nova doação
      </Button>

      <Button
        mode="contained"
        buttonColor="#FF6B5A"
        onPress={carregarDoacoes}
        style={styles.botao}
      >
        Atualizar lista
      </Button>

      {carregando ? (
        <ActivityIndicator size="large" color="#69445D" />
      ) : (
        <FlatList
          data={doacoes}
          keyExtractor={(item) => String(item.id_item)}
          ListEmptyComponent={
            <Text style={styles.vazio}>
              Você ainda não possui doações cadastradas.
            </Text>
          }
          renderItem={({ item }) => (
            <Card style={styles.card}>
              <TouchableOpacity
                activeOpacity={0.9}
                disabled={item.status === 'DISPONIVEL' || item.status === 'CANCELADO'}
                onPress={() => abrirDetalhesResgate(item)}
              >
                <Card.Content>
                  <Text variant="titleMedium" style={styles.tituloCard}>
                    {item.titulo}
                  </Text>

                  <Text>{item.descricao || 'Sem descrição'}</Text>
                  <Text>Tipo: {item.tipo_item}</Text>
                  <Text>Status: {item.status}</Text>
                  {(item.solicitacoes_pendentes ?? 0) > 0 && (
                    <View style={styles.avisoSolicitacao}>
                      <Text style={styles.textoAvisoSolicitacao}>
                        🔴 {item.solicitacoes_pendentes} nova(s) solicitação(ões)
                      </Text>

                      <Text style={styles.ajudaSolicitacao}>
                        Toque no item para consultar os detalhes.
                      </Text>
                    </View>
                  )}
                </Card.Content>
              </TouchableOpacity>

              <Card.Content>
                {item.status === 'DISPONIVEL' && (
                  <>
                    <Button
                      mode="outlined"
                      textColor="#69445D"
                      onPress={() =>
                        navigation.navigate('EditarDoacao', {
                          id_item: item.id_item,
                        })
                      }
                      style={{ marginTop: 10 }}
                    >
                      Editar doação
                    </Button>

                    {doacaoParaCancelar === item.id_item ? (
                      <View style={{ marginTop: 10 }}>
                        <Text style={{ marginBottom: 10, fontWeight: 'bold' }}>
                          Tem certeza que deseja cancelar esta doação?
                        </Text>

                        <Button
                          mode="contained"
                          buttonColor="#FF6B5A"
                          onPress={() => cancelarDoacao(item.id_item)}
                        >
                          Sim, cancelar
                        </Button>

                        <Button
                          mode="outlined"
                          textColor="#69445D"
                          onPress={() => setDoacaoParaCancelar(null)}
                        >
                          Não
                        </Button>
                      </View>
                    ) : (
                      <Button
                        mode="outlined"
                        textColor="#FF6B5A"
                        onPress={() => {
                          setMensagemSucesso('');
                          setDoacaoParaCancelar(item.id_item);
                        }}
                        style={{ marginTop: 10 }}
                      >
                        Cancelar doação
                      </Button>
                    )}
                  </>
                )}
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
    backgroundColor: '#FFFDFC',
    padding: 16,
  },
  mensagemSucesso: {
    color: '#2E7D32',
    backgroundColor: '#E8F5E9',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    fontWeight: '600',
  },
  titulo: {
    color: '#69445D',
    fontWeight: 'bold',
    marginBottom: 16,
  },
  botao: {
    marginBottom: 16,
  },
  card: {
    marginBottom: 12,
    backgroundColor: '#FFFDFC',
    borderColor: '#F3A883',
    borderWidth: 1,
  },
  tituloCard: {
    color: '#69445D',
    fontWeight: 'bold',
  },
  vazio: {
    textAlign: 'center',
    marginTop: 24,
    color: '#69445D',
  },

  avisoSolicitacao: {
    backgroundColor: '#FCE8E8',
    padding: 12,
    borderRadius: 10,
    marginTop: 12,
  },

  textoAvisoSolicitacao: {
    color: '#B3261E',
    fontWeight: '700',
    fontSize: 14,
  },

  ajudaSolicitacao: {
    color: '#7F5555',
    fontSize: 12,
    marginTop: 4,
  },
});