import React, { useCallback, useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Alert,
  Platform,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Button } from 'react-native-paper';
import { CommonActions, useFocusEffect } from '@react-navigation/native';
import { API_URL } from '../services/api';

type ResgateItem = {
  id_reserva: number;
  status: string;
  data_reserva?: string;
  qr_code?: string;
  eh_resgatante: boolean;
  id_usuario_avaliado: number;
  nome_usuario_avaliado: string;
  ja_avaliou?: boolean | number | string;
  jaAvaliou?: boolean | number | string;
  ja_avaliado?: boolean | number | string;
  avaliado?: boolean | number | string;
  avaliacao?: unknown;
  item: {
    id_item: number;
    titulo: string;
  } | null;
};

type DemandaItem = {
  id: string;
  titulo: string;
  status: string;
  data?: string;
};

type UsuarioLogadoType = {
  id_usuario?: number | string;
  id?: number | string;
  nome?: string;
  name?: string;
  usuario?: string;
} | null;

function IconeLupa() {
  return (
    <View style={styles.lupaContainer} accessible={false}>
      <View style={styles.lupaCirculo} />
      <View style={styles.lupaHaste} />
    </View>
  );
}

function isTruthyFlag(valor: unknown): boolean {
  return valor === true || valor === 1 || valor === 'true' || valor === '1';
}

function formatarData(valorBruto?: unknown): string | undefined {
  if (valorBruto === undefined || valorBruto === null) return undefined;

  if (typeof valorBruto === 'number' && Number.isFinite(valorBruto)) {
    const dt = new Date(valorBruto);
    if (!Number.isNaN(dt.getTime()) && dt.getFullYear() >= 2020) {
      return dt.toLocaleDateString('pt-BR');
    }
    return undefined;
  }

  const texto = String(valorBruto).trim();
  if (!texto) return undefined;

  if (/^\d{12,14}$/.test(texto)) {
    const dt = new Date(Number(texto));
    if (!Number.isNaN(dt.getTime()) && dt.getFullYear() >= 2020) {
      return dt.toLocaleDateString('pt-BR');
    }
  }

  const [parteData] = texto.split('T');
  const partes = parteData.split('-');
  if (partes.length === 3 && partes[0].length === 4) {
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }

  const dt = new Date(texto);
  if (!Number.isNaN(dt.getTime()) && dt.getFullYear() >= 2020) {
    return dt.toLocaleDateString('pt-BR');
  }

  return texto;
}

function extrairDataDemanda(d: any): string | undefined {
  const candidatos = [
    d?.data_criacao,
    d?.dataCriacao,
    d?.created_at,
    d?.createdAt,
    d?.data_cadastro,
    d?.dataCadastro,
    d?.data,
    d?.id,
  ];

  for (const candidato of candidatos) {
    const formatada = formatarData(candidato);
    if (formatada) return formatada;
  }

  return undefined;
}

export default function MinhasSolicitacoesScreen({
  navigation,
  route,
  token,
  usuarioLogado,
  nomeUsuario,
}: {
  navigation: any;
  route: any;
  token?: string;
  usuarioLogado?: UsuarioLogadoType;
  nomeUsuario?: string;
}) {
  const [abaAtiva, setAbaAtiva] = useState<'RESGATES' | 'DEMANDAS'>('RESGATES');
  const [pesquisaResgates, setPesquisaResgates] = useState('');
  const [pesquisaDemandas, setPesquisaDemandas] = useState('');

  const [resgates, setResgates] = useState<ResgateItem[]>([]);
  const [carregandoResgates, setCarregandoResgates] = useState(true);
  const [avaliadosIds, setAvaliadosIds] = useState<number[]>([]);

  const [solicitacoes, setSolicitacoes] = useState<DemandaItem[]>([]);
  const [carregandoDemandas, setCarregandoDemandas] = useState(true);

  const idUsuarioAtual = usuarioLogado?.id_usuario ?? usuarioLogado?.id;
  const nomeUsuarioAtual = (
    nomeUsuario ||
    usuarioLogado?.nome ||
    usuarioLogado?.name ||
    usuarioLogado?.usuario ||
    ''
  ).trim();

  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      async function carregarResgates() {
        if (!token) {
          if (ativo) setCarregandoResgates(false);
          return;
        }

        try {
          if (ativo) setCarregandoResgates(true);
          const resposta = await fetch(`${API_URL}/resgates/meus`, {
            headers: { Authorization: `Bearer ${token}` },
          });

          if (!resposta.ok) return;

          const dados = await resposta.json();
          const lista: ResgateItem[] = Array.isArray(dados)
            ? dados
            : dados.dados || [];

          if (ativo) {
            setResgates(lista.filter((r) => r.eh_resgatante));
          }
        } catch {
        } finally {
          if (ativo) setCarregandoResgates(false);
        }
      }

      async function carregarMinhasDemandas() {
        try {
          if (ativo) setCarregandoDemandas(true);

          const headers: Record<string, string> = {};
          if (token) {
            headers.Authorization = `Bearer ${token}`;
          }

          const params = new URLSearchParams();
          if (
            idUsuarioAtual !== undefined &&
            idUsuarioAtual !== null &&
            String(idUsuarioAtual).trim() !== ''
          ) {
            params.set('idUsuario', String(idUsuarioAtual));
          }
          if (nomeUsuarioAtual) {
            params.set('nomeUsuario', nomeUsuarioAtual);
          }

          const qs = params.toString();
          const url = qs ? `${API_URL}/demandas?${qs}` : `${API_URL}/demandas`;

          const resposta = await fetch(url, { headers });
          if (!resposta.ok) return;

          const dados = await resposta.json();
          const listaBruta: any[] = Array.isArray(dados)
            ? dados
            : Array.isArray(dados?.dados)
              ? dados.dados
              : [];

          const minhas = listaBruta.filter((d) => {
            const mesmoId =
              idUsuarioAtual !== undefined &&
              idUsuarioAtual !== null &&
              String(idUsuarioAtual).trim() !== '' &&
              d?.id_usuario !== undefined &&
              d?.id_usuario !== null &&
              String(d.id_usuario) === String(idUsuarioAtual);

            const autorTexto = String(
              d?.usuario ??
                d?.nome_usuario ??
                d?.usuario_nome ??
                d?.solicitante ??
                d?.autor ??
                '',
            )
              .trim()
              .toLowerCase();

            const nomeLower = nomeUsuarioAtual.toLowerCase();
            const mesmoNome =
              nomeLower.length > 0 &&
              (autorTexto === nomeLower ||
                autorTexto === 'você' ||
                autorTexto === 'usuário atual');

            return mesmoId || mesmoNome;
          });

          const formatadas: DemandaItem[] = minhas.map((d) => ({
            id: String(d.id ?? d.id_demanda ?? Date.now()),
            titulo: String(d.titulo || 'Sem título'),
            status: String(d.status || 'Aberta'),
            data: extrairDataDemanda(d),
          }));

          if (ativo) {
            setSolicitacoes(formatadas);
          }
        } catch {
        } finally {
          if (ativo) setCarregandoDemandas(false);
        }
      }

      void carregarResgates();
      void carregarMinhasDemandas();

      return () => {
        ativo = false;
      };
    }, [token, idUsuarioAtual, nomeUsuarioAtual]),
  );

  useEffect(() => {
    let navegandoParaPerfil = false;

    const unsubscribe = navigation?.addListener?.('beforeRemove', (e: any) => {
      if (navegandoParaPerfil) return;

      e.preventDefault();
      navegandoParaPerfil = true;
      unsubscribe?.();

      const parent = navigation.getParent?.();
      const targetNav = parent || navigation;

      targetNav.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'MainTabs', params: { screen: 'Perfil' } }],
        }),
      );
    });

    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    const reservaAvaliada =
      route?.params?.reservaAvaliadaId ??
      route?.params?.params?.reservaAvaliadaId;
    if (reservaAvaliada !== undefined && reservaAvaliada !== null) {
      const idNum = Number(reservaAvaliada);
      if (!Number.isNaN(idNum)) {
        setAvaliadosIds((prev) =>
          prev.includes(idNum) ? prev : [...prev, idNum],
        );
      }
    }
  }, [route?.params]);

  const abrirQrCode = (resgate: ResgateItem) => {
    navigation?.navigate('GeradorQRCode', {
      itemNome: resgate.item?.titulo || 'Item reservado',
      doador: resgate.nome_usuario_avaliado || 'Doador',
      codigo: resgate.qr_code || '',
      reservaId: String(resgate.id_reserva),
    });
  };

  const abrirDetalhes = (resgate: ResgateItem) => {
    navigation?.navigate('DetalhesResgate', {
      id_reserva: String(resgate.id_reserva),
      status: resgate.status,
      item: resgate.item ?? undefined,
      nomeUsuario: resgate.nome_usuario_avaliado,
      id_usuario_avaliado: resgate.id_usuario_avaliado,
    });
  };

  const abrirAvaliacao = (resgate: ResgateItem) => {
    navigation?.navigate('AvaliarUsuario', {
      id_reserva: resgate.id_reserva,
      id_usuario_avaliado: resgate.id_usuario_avaliado,
      nomeUsuario: resgate.nome_usuario_avaliado,
      item: resgate.item ?? undefined,
    });
  };

  const jaFoiAvaliado = (resgate: ResgateItem) => {
    if (avaliadosIds.includes(Number(resgate.id_reserva))) return true;
    if (isTruthyFlag(resgate.ja_avaliou)) return true;
    if (isTruthyFlag(resgate.jaAvaliou)) return true;
    if (isTruthyFlag(resgate.ja_avaliado)) return true;
    if (isTruthyFlag(resgate.avaliado)) return true;
    if (resgate.avaliacao !== undefined && resgate.avaliacao !== null) {
      return true;
    }
    return false;
  };

  const estaConcluido = (status?: string) => {
    const normalizado = status?.trim().toUpperCase() || '';
    return [
      'CONCLUIDO',
      'CONCLUÍDO',
      'CONCLUIDA',
      'CONCLUÍDA',
      'ENTREGUE',
      'FINALIZADO',
      'FINALIZADA',
    ].includes(normalizado);
  };

  const estaPendente = (status?: string) => {
    return status?.trim().toUpperCase() === 'PENDENTE';
  };

  const obterEstiloStatus = (status?: string) => {
    if (estaConcluido(status)) return styles.statusConcluido;
    if (estaPendente(status)) return styles.statusPendente;
    return null;
  };

  const executarCancelamento = async (id: string) => {
    try {
      const headers: Record<string, string> = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      await fetch(`${API_URL}/demandas/${id}`, {
        method: 'DELETE',
        headers,
      });
    } catch {}

    setSolicitacoes((prev) => prev.filter((item) => item.id !== id));
  };

  const handleCancelar = (id: string, titulo: string) => {
    const mensagem = `Tem certeza que deseja cancelar a solicitação "${titulo}"?`;

    if (Platform.OS === 'web') {
      if (window.confirm(mensagem)) {
        void executarCancelamento(id);
      }
    } else {
      Alert.alert('Cancelar Solicitação', mensagem, [
        { text: 'Não', style: 'cancel' },
        {
          text: 'Sim, cancelar',
          style: 'destructive',
          onPress: () => {
            void executarCancelamento(id);
          },
        },
      ]);
    }
  };

  const termoResgates = pesquisaResgates.trim().toLowerCase();
  const resgatesFiltrados = resgates.filter((item) => {
    if (estaConcluido(item.status) && jaFoiAvaliado(item)) {
      return false;
    }
    if (!termoResgates) return true;
    const titulo = String(item.item?.titulo || '').toLowerCase();
    const doador = String(item.nome_usuario_avaliado || '').toLowerCase();
    const status = String(item.status || '').toLowerCase();
    return (
      titulo.includes(termoResgates) ||
      doador.includes(termoResgates) ||
      status.includes(termoResgates)
    );
  });

  const termoDemandas = pesquisaDemandas.trim().toLowerCase();
  const demandasFiltradas = solicitacoes.filter((item) => {
    if (!termoDemandas) return true;
    return (
      item.titulo.toLowerCase().includes(termoDemandas) ||
      item.status.toLowerCase().includes(termoDemandas)
    );
  });

  const pesquisaAtual =
    abaAtiva === 'RESGATES' ? pesquisaResgates : pesquisaDemandas;
  const aoMudarPesquisa =
    abaAtiva === 'RESGATES' ? setPesquisaResgates : setPesquisaDemandas;
  const placeholderPesquisa =
    abaAtiva === 'RESGATES'
      ? 'Buscar nos resgates solicitados...'
      : 'Buscar nos pedidos do mural...';

  return (
    <View style={styles.container}>
      <View style={styles.abasContainer}>
        <TouchableOpacity
          style={[styles.aba, abaAtiva === 'RESGATES' && styles.abaAtiva]}
          onPress={() => setAbaAtiva('RESGATES')}
        >
          <Text
            style={[
              styles.textoAba,
              abaAtiva === 'RESGATES' && styles.textoAbaAtiva,
            ]}
          >
            Resgates Solicitados
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.aba, abaAtiva === 'DEMANDAS' && styles.abaAtiva]}
          onPress={() => setAbaAtiva('DEMANDAS')}
        >
          <Text
            style={[
              styles.textoAba,
              abaAtiva === 'DEMANDAS' && styles.textoAbaAtiva,
            ]}
          >
            Pedidos no Mural
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.caixaPesquisa}>
        <IconeLupa />
        <TextInput
          style={styles.inputPesquisa}
          placeholder={placeholderPesquisa}
          placeholderTextColor="#999999"
          value={pesquisaAtual}
          onChangeText={aoMudarPesquisa}
        />
      </View>

      {abaAtiva === 'RESGATES' ? (
        carregandoResgates ? (
          <ActivityIndicator
            size="large"
            color="#69445D"
            style={{ marginTop: 40 }}
          />
        ) : resgatesFiltrados.length === 0 ? (
          <View style={styles.vazioBox}>
            <Text style={styles.vazioTexto}>
              {termoResgates
                ? 'Nenhum resgate encontrado para essa busca.'
                : 'Você ainda não solicitou nenhum resgate.'}
            </Text>
          </View>
        ) : (
          <FlatList
            data={resgatesFiltrados}
            keyExtractor={(item) => String(item.id_reserva)}
            contentContainerStyle={styles.lista}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              const pendente = estaPendente(item.status);
              const concluido = estaConcluido(item.status);
              const mostrarAvaliar = concluido && !jaFoiAvaliado(item);

              return (
                <View style={styles.card}>
                  <Text style={styles.titulo}>
                    {item.item?.titulo || 'Item sem título'}
                  </Text>
                  <Text style={styles.status}>
                    Doador: {item.nome_usuario_avaliado}
                  </Text>
                  <Text style={styles.status}>
                    Status:{' '}
                    <Text style={obterEstiloStatus(item.status)}>
                      {pendente
                        ? 'Aguardando retirada (Pendente)'
                        : item.status}
                    </Text>
                  </Text>
                  {formatarData(item.data_reserva) ? (
                    <Text style={styles.data}>
                      Solicitado em: {formatarData(item.data_reserva)}
                    </Text>
                  ) : null}

                  <View style={styles.buttonContainer}>
                    {pendente && item.qr_code ? (
                      <Button
                        mode="contained"
                        style={styles.btnQrCode}
                        labelStyle={styles.btnQrCodeText}
                        onPress={() => abrirQrCode(item)}
                      >
                        Exibir QR Code
                      </Button>
                    ) : null}

                    {mostrarAvaliar ? (
                      <Button
                        mode="contained"
                        style={styles.btnAvaliar}
                        labelStyle={styles.btnAvaliarText}
                        onPress={() => abrirAvaliacao(item)}
                      >
                        Avaliar Usuário
                      </Button>
                    ) : null}

                    <Button
                      mode="outlined"
                      style={styles.btnDetalhes}
                      labelStyle={styles.btnDetalhesText}
                      onPress={() => abrirDetalhes(item)}
                    >
                      Ver detalhes
                    </Button>
                  </View>
                </View>
              );
            }}
          />
        )
      ) : carregandoDemandas ? (
        <ActivityIndicator
          size="large"
          color="#69445D"
          style={{ marginTop: 40 }}
        />
      ) : demandasFiltradas.length === 0 ? (
        <View style={styles.vazioBox}>
          <Text style={styles.vazioTexto}>
            {termoDemandas
              ? 'Nenhum pedido encontrado para essa busca.'
              : 'Nenhum pedido no mural encontrado.'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={demandasFiltradas}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          contentContainerStyle={styles.lista}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.titulo}>{item.titulo}</Text>
              <Text style={styles.status}>
                Status:{' '}
                <Text style={obterEstiloStatus(item.status)}>{item.status}</Text>
              </Text>
              {item.data ? (
                <Text style={styles.data}>Data: {item.data}</Text>
              ) : (
                <View style={{ marginBottom: 12 }} />
              )}

              <View style={styles.buttonContainer}>
                <Button
                  mode="outlined"
                  style={styles.btnCancelar}
                  labelStyle={styles.btnCancelarText}
                  onPress={() => handleCancelar(item.id, item.titulo)}
                >
                  Cancelar solicitação
                </Button>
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
    width: '100%',
    backgroundColor: '#FFFDFC',
    paddingHorizontal: 18,
    paddingTop: 16,
  },
  abasContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  aba: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#EAE7ED',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D8CDD5',
  },
  abaAtiva: {
    backgroundColor: '#69445D',
    borderColor: '#69445D',
  },
  textoAba: {
    fontSize: 13,
    color: '#352B31',
    fontWeight: '500',
  },
  textoAbaAtiva: {
    color: '#FFFFFF',
    fontWeight: '700',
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
  lista: {
    paddingTop: 4,
    paddingBottom: 28,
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
  vazioTexto: {
    color: '#7F7380',
    fontSize: 14,
    textAlign: 'center',
  },
  card: {
    width: '100%',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EEE5EB',
    marginBottom: 15,
    elevation: 2,
  },
  titulo: { fontSize: 18, fontWeight: 'bold', color: '#4B3654' },
  status: { fontSize: 14, color: '#666', marginTop: 5 },
  statusConcluido: {
    color: '#2E7D32',
    fontWeight: '700',
  },
  statusPendente: {
    color: '#FF6B5A',
    fontWeight: '700',
  },
  data: { fontSize: 12, color: '#999', marginTop: 5, marginBottom: 12 },
  buttonContainer: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 10,
    gap: 8,
  },
  btnQrCode: {
    backgroundColor: '#69445D',
    borderRadius: 8,
  },
  btnQrCodeText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  btnAvaliar: {
    backgroundColor: '#69445D',
    borderRadius: 8,
  },
  btnAvaliarText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  btnCancelar: {
    borderColor: '#FF6B5A',
    borderRadius: 8,
  },
  btnCancelarText: {
    color: '#FF6B5A',
  },
  btnDetalhes: {
    borderColor: '#69445D',
    borderRadius: 8,
  },
  btnDetalhesText: {
    color: '#69445D',
    fontWeight: '700',
  },
});