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

import { Button, Text } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';

import { API_URL } from '../services/api';

import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { Rotas } from '../navigation/AppNavigator';

type MinhasDoacoesProps = {
  token: string;
  navigation: NativeStackNavigationProp<Rotas, 'MinhasDoacoes'>;
};

type ResgateDoacao = {
  id_reserva: number;
  id_item: number;
  status: string;
  qr_code?: string;
  eh_doador?: boolean;
  id_usuario_avaliado?: number;
  nome_usuario_avaliado?: string;
  ja_avaliou?: boolean;
};

type Doacao = {
  id_item: number;
  titulo: string;
  descricao?: string | null;
  tipo_item: string;
  status: string;
  solicitacoes_pendentes?: number;
  resgate_ativo?: ResgateDoacao | null;
  resgate_concluido?: ResgateDoacao | null;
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

function IconeLupa() {
  return (
    <View style={styles.lupaContainer} accessible={false}>
      <View style={styles.lupaCirculo} />
      <View style={styles.lupaHaste} />
    </View>
  );
}

function normalizarStatus(status?: string) {
  return String(status || '').trim().toUpperCase();
}

function ehConcluido(status?: string) {
  const s = normalizarStatus(status);
  return s === 'CONCLUIDO' || s === 'CONCLUIDA';
}

function selecionarResgateDoItem(resgatesItem: ResgateDoacao[]): {
  pendente?: ResgateDoacao;
  concluido?: ResgateDoacao;
  principal?: ResgateDoacao;
} {
  const pendente = resgatesItem.find(
    (r) => normalizarStatus(r.status) === 'PENDENTE',
  );
  const concluido = resgatesItem.find((r) => ehConcluido(r.status));
  const naoCancelado = resgatesItem.find(
    (r) => !['CANCELADO', 'CANCELADA'].includes(normalizarStatus(r.status)),
  );
  const principal = pendente || concluido || naoCancelado || resgatesItem[0];

  return { pendente, concluido, principal };
}

export default function MinhasDoacoesScreen({
  token,
  navigation,
}: MinhasDoacoesProps) {
  const [doacoes, setDoacoes] = useState<Doacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [mensagemSucesso, setMensagemSucesso] = useState('');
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

      const listaDoacoes: Doacao[] = Array.isArray(dadosDoacoes)
        ? dadosDoacoes
        : dadosDoacoes.dados ?? [];

      const listaResgates: ResgateDoacao[] = Array.isArray(dadosResgates)
        ? dadosResgates
        : dadosResgates.dados ?? [];

      const recebidas = listaResgates.filter((resgate) => resgate.eh_doador);

      const doacoesAtualizadas = listaDoacoes.map((doacao) => {
        const resgatesDoItem = recebidas.filter(
          (resgate) => Number(resgate.id_item) === Number(doacao.id_item),
        );
        const pendentesDoItem = resgatesDoItem.filter(
          (resgate) => normalizarStatus(resgate.status) === 'PENDENTE',
        );
        const { pendente, concluido, principal } =
          selecionarResgateDoItem(resgatesDoItem);

        return {
          ...doacao,
          solicitacoes_pendentes: pendentesDoItem.length,
          resgate_ativo: pendente || principal || null,
          resgate_concluido: concluido || null,
        };
      });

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
      void carregarDoacoes();
    }, [carregarDoacoes]),
  );

  function abrirDetalhesItemOuResgate(item: Doacao) {
    const resgateAlvo = item.resgate_ativo || item.resgate_concluido;

    if (resgateAlvo?.id_reserva) {
      navigation.navigate('DetalhesResgate', {
        id_reserva: String(resgateAlvo.id_reserva),
        status: resgateAlvo.status,
        nomeUsuario: resgateAlvo.nome_usuario_avaliado,
        id_usuario_avaliado: resgateAlvo.id_usuario_avaliado,
      });
      return;
    }

    navigation.navigate('DetalhesDoacao', { item });
  }

  function abrirLeitorQrCode(item: Doacao) {
    const resgatePendente = item.resgate_ativo;

    if (
      !resgatePendente?.id_reserva ||
      normalizarStatus(resgatePendente.status) !== 'PENDENTE'
    ) {
      Alert.alert(
        'Aviso',
        'Nenhuma solicitação pendente encontrada para este item.',
      );
      return;
    }

    navigation.navigate('LeitorQRCode', {
      id_reserva: resgatePendente.id_reserva,
      codigoEsperado: resgatePendente.qr_code,
    });
  }

  function abrirAvaliarUsuario(item: Doacao) {
    const resgateConcluido = item.resgate_concluido;

    if (!resgateConcluido?.id_reserva) {
      Alert.alert(
        'Aviso',
        'Não foi possível localizar o resgate concluído deste item.',
      );
      return;
    }

    navigation.navigate('AvaliarUsuario', {
      id_reserva: resgateConcluido.id_reserva,
      id_usuario_avaliado: resgateConcluido.id_usuario_avaliado,
      nomeUsuario: resgateConcluido.nome_usuario_avaliado,
    });
  }

  const doacoesFiltradas = doacoes.filter((item) =>
    item.titulo.toLowerCase().includes(pesquisa.toLowerCase()),
  );

  return (
    <View style={styles.container}>
      <View style={styles.caixaPesquisa}>
        <IconeLupa />
        <TextInput
          style={styles.inputPesquisa}
          placeholder="Buscar nas minhas doações..."
          placeholderTextColor="#999999"
          value={pesquisa}
          onChangeText={setPesquisa}
        />
      </View>

      {mensagemSucesso !== '' && (
        <Text style={styles.mensagemSucesso}>{mensagemSucesso}</Text>
      )}

      <Button
        mode="contained"
        style={styles.botaoCadastrar}
        labelStyle={styles.textoBotao}
        onPress={() => navigation.navigate('CadastrarDoacao')}
      >
        + Cadastrar nova doação
      </Button>

      {carregando ? (
        <ActivityIndicator
          size="large"
          color="#69445D"
          style={{ marginTop: 40 }}
        />
      ) : (
        <FlatList
          data={doacoesFiltradas}
          keyExtractor={(item) => String(item.id_item)}
          contentContainerStyle={styles.lista}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.vazioBox}>
              <Text style={styles.vazio}>Nenhuma doação encontrada.</Text>
            </View>
          }
          renderItem={({ item }) => {
            const temPendente = (item.solicitacoes_pendentes ?? 0) > 0;
            const resgateConcluido = item.resgate_concluido;

            return (
              <View style={styles.card}>
                <View style={styles.topoCard}>
                  {item.foto ? (
                    <Image
                      source={{ uri: item.foto }}
                      style={styles.foto}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.fotoVazia}>
                      <Text style={styles.textoFotoVazia}>Sem foto</Text>
                    </View>
                  )}

                  <View style={styles.informacoes}>
                    <Text style={styles.tituloCard} numberOfLines={2}>
                      {item.titulo}
                    </Text>

                    <Text style={styles.categoria}>
                      Categoria: {item.categoria?.nome || item.tipo_item}
                    </Text>

                    <Text style={styles.localizacao}>
                      Localização:{' '}
                      {item.localizacao?.bairro ||
                        item.localizacao?.cidade ||
                        'Não informada'}
                    </Text>

                    {item.data_validade && (
                      <Text style={styles.validade}>
                        Validade:{' '}
                        {new Date(item.data_validade).toLocaleDateString(
                          'pt-BR',
                        )}
                      </Text>
                    )}

                    {temPendente ? (
                      <Text style={styles.aviso}>
                        Status: {item.solicitacoes_pendentes} solicitação(ões)
                        pendente(s)
                      </Text>
                    ) : resgateConcluido ? (
                      <Text style={styles.concluidoTexto}>
                        Status: Entrega concluída
                      </Text>
                    ) : null}
                  </View>
                </View>

                <View style={styles.buttonContainer}>
                  {temPendente && (
                    <Button
                      mode="contained"
                      style={styles.btnPrimario}
                      labelStyle={styles.btnPrimarioText}
                      onPress={() => abrirLeitorQrCode(item)}
                    >
                      Validar entrega
                    </Button>
                  )}

                  {!temPendente &&
                    resgateConcluido &&
                    !resgateConcluido.ja_avaliou && (
                      <Button
                        mode="contained"
                        style={styles.btnPrimario}
                        labelStyle={styles.btnPrimarioText}
                        onPress={() => abrirAvaliarUsuario(item)}
                      >
                        Avaliar usuário
                      </Button>
                    )}

                  <Button
                    mode="outlined"
                    style={styles.btnDetalhes}
                    labelStyle={styles.btnDetalhesText}
                    onPress={() => abrirDetalhesItemOuResgate(item)}
                  >
                    Ver detalhes
                  </Button>
                </View>
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#FFFDFC',
    paddingTop: 20,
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
    marginBottom: 14,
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
  botaoCadastrar: {
    backgroundColor: '#69445D',
    borderRadius: 8,
    marginBottom: 16,
  },
  textoBotao: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  lista: {
    paddingBottom: 25,
  },
  vazioBox: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EEE5EB',
    alignItems: 'center',
    marginTop: 10,
  },
  vazio: {
    color: '#7F7380',
    fontSize: 14,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EEE5EB',
    marginBottom: 15,
    elevation: 2,
  },
  topoCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  foto: {
    width: 82,
    height: 82,
    borderRadius: 10,
    marginRight: 12,
  },
  fotoVazia: {
    width: 82,
    height: 82,
    borderRadius: 10,
    backgroundColor: '#F7F5F6',
    borderWidth: 1,
    borderColor: '#E8E2E5',
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoFotoVazia: {
    color: '#7F7380',
    fontSize: 12,
    fontWeight: '600',
  },
  informacoes: {
    flex: 1,
    justifyContent: 'center',
  },
  tituloCard: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4B3654',
  },
  categoria: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  localizacao: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  validade: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  aviso: {
    color: '#FF6B5A',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 5,
  },
  concluidoTexto: {
    color: '#2E7D32',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 5,
  },
  buttonContainer: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    marginTop: 12,
    paddingTop: 10,
    gap: 8,
  },
  btnPrimario: {
    backgroundColor: '#69445D',
    borderRadius: 8,
  },
  btnPrimarioText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  btnDetalhes: {
    borderColor: '#69445D',
    borderRadius: 8,
  },
  btnDetalhesText: {
    color: '#69445D',
    fontWeight: '700',
  },
  mensagemSucesso: {
    color: '#2E7D32',
    marginBottom: 10,
    fontWeight: '600',
  },
});