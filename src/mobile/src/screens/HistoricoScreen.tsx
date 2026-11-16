
import React, { useCallback, useState } from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { API_URL } from '../services/api';

type AbaHistorico = 'Doações' | 'Resgates' | 'Fichas';

type Props = {
  token: string;
  navigation: any;
};

type RespostaPerfil = {
  saldo_fichas?: number;
  message?: string | string[];
};

type RegistroHistorico = {
  id_reserva: number;
  id_usuario: number;
  status: string;
  data_reserva?: string;
  eh_doador: boolean;
  eh_resgatante: boolean;
  id_usuario_avaliado: number;
  nome_usuario_avaliado: string;
  ja_avaliou: boolean;
  item: {
    id_item: number;
    titulo: string;
    foto?: string;
    tipo_item?: string;
    categoria_nome?: string;
  } | null;
};

export default function HistoricoScreen({ token, navigation }: Props) {
  const [abaAtiva, setAbaAtiva] =
    useState<AbaHistorico>('Doações');

  const [saldoFichas, setSaldoFichas] =
    useState<number | null>(null);

  const [historico, setHistorico] =
    useState<RegistroHistorico[]>([]);

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      const controlador = new AbortController();

      async function carregarDados() {
        setCarregando(true);
        setErro('');

        try {
          if (!token) {
            throw new Error('Sua sessão não foi encontrada.');
          }

          const headers = {
            Authorization: `Bearer ${token}`,
          };

          const [respostaPerfil, respostaHistorico] =
            await Promise.all([
              fetch(`${API_URL}/usuarios/me`, {
                headers,
                signal: controlador.signal,
              }),
              fetch(`${API_URL}/resgates/meus`, {
                headers,
                signal: controlador.signal,
              }),
            ]);

          const perfil = await respostaPerfil.json();
          const dadosHistorico = await respostaHistorico.json();

          if (!respostaPerfil.ok) {
            throw new Error(
              perfil.message || 'Erro ao consultar seu saldo.'
            );
          }

          if (!respostaHistorico.ok) {
            throw new Error(
              dadosHistorico.message ||
              'Erro ao consultar seu histórico.'
            );
          }

          if (!ativo) return;

          setSaldoFichas(perfil.saldo_fichas ?? 0);

          // Aceita resposta em array ou envelopada em "dados".
          const registros = Array.isArray(dadosHistorico)
            ? dadosHistorico
            : dadosHistorico.dados;

          setHistorico(
            Array.isArray(registros) ? registros : []
          );
        } catch (error: unknown) {
          if (!ativo || controlador.signal.aborted) return;

          setErro(
            error instanceof Error
              ? error.message
              : 'Não foi possível carregar o histórico.'
          );
        } finally {
          if (ativo) setCarregando(false);
        }
      }

      void carregarDados();

      return () => {
        ativo = false;
        controlador.abort();
      };
    }, [token])
  );

  function abrirAvaliacao(registro: RegistroHistorico) {
    navigation.navigate('AvaliarUsuario', {
      id_reserva: registro.id_reserva,
      id_usuario_avaliado: registro.id_usuario_avaliado,
      nomeUsuario: registro.nome_usuario_avaliado,
    });
  }

  function renderRegistros(ehDoacao: boolean) {
    const registros = historico.filter((registro) =>
      ehDoacao ? registro.eh_doador : registro.eh_resgatante
    );

    if (carregando) {
      return (
        <ActivityIndicator
          size="large"
          color="#69445D"
          style={{ marginTop: 35 }}
        />
      );
    }

    if (erro) {
      return (
        <View style={styles.estadoVazio}>
          <Text style={styles.tituloVazio}>Não foi possível carregar</Text>
          <Text style={styles.descricaoVazio}>{erro}</Text>
        </View>
      );
    }

    if (registros.length === 0) {
      return (
        <View style={styles.estadoVazio}>
          <Text style={styles.iconeVazio}>
            {ehDoacao ? '♧' : '♡'}
          </Text>

          <Text style={styles.tituloVazio}>
            {ehDoacao
              ? 'Nenhuma doação encontrada'
              : 'Nenhum resgate encontrado'}
          </Text>

          <Text style={styles.descricaoVazio}>
            {ehDoacao
              ? 'Quando você entregar um item, ele aparecerá aqui.'
              : 'Os itens que você resgatar aparecerão aqui.'}
          </Text>
        </View>
      );
    }

    return (
      <>
        {registros.map((registro) => {
          const concluido =
            registro.status?.trim().toUpperCase() === 'CONCLUIDO';

          return (
            <View
              key={registro.id_reserva}
              style={styles.cardHistorico}
            >
              <Text style={styles.nomeItem}>
                {registro.item?.titulo ?? 'Item não disponível'}
              </Text>

              <Text style={styles.detalhe}>
                Reserva #{registro.id_reserva}
              </Text>

              <Text style={styles.detalhe}>
                {ehDoacao ? 'Resgatante: ' : 'Doador: '}
                {registro.nome_usuario_avaliado}
              </Text>

              <View
                style={[
                  styles.status,
                  concluido
                    ? styles.statusConcluido
                    : styles.statusPendente,
                ]}
              >
                <Text style={styles.textoStatus}>
                  {concluido ? 'Concluído' : registro.status}
                </Text>
              </View>

              {concluido && (
                registro.ja_avaliou ? (
                  <Text style={styles.avaliacaoFeita}>
                    ✓ Você já avaliou este usuário
                  </Text>
                ) : (
                  <TouchableOpacity
                    style={styles.botaoAvaliar}
                    onPress={() => abrirAvaliacao(registro)}
                  >
                    <Text style={styles.textoBotaoAvaliar}>
                      Avaliar usuário
                    </Text>
                  </TouchableOpacity>
                )
              )}
            </View>
          );
        })}
      </>
    );
  }

  function renderConteudo() {
    switch (abaAtiva) {
      case 'Doações':
        return renderRegistros(true);

      case 'Resgates':
        return renderRegistros(false);

      case 'Fichas':
        return (
          <View>
            <View style={styles.saldoCard}>
              <Text style={styles.saldoLabel}>
                Saldo atual de fichas
              </Text>

              {carregando ? (
                <ActivityIndicator color="#69445D" />
              ) : erro ? (
                <Text style={styles.textoErro}>{erro}</Text>
              ) : (
                <>
                  <Text style={styles.saldoValor}>
                    {saldoFichas ?? '—'}
                  </Text>
                  <Text style={styles.saldoDescricao}>
                    Fichas disponíveis
                  </Text>
                </>
              )}
            </View>

            <View style={styles.estadoVazio}>
              <Text style={styles.iconeVazio}>◷</Text>
              <Text style={styles.tituloVazio}>
                Movimentações
              </Text>
              <Text style={styles.descricaoVazio}>
                O saldo é consultado no banco de dados.
                O histórico individual de movimentações
                ainda não está integrado.
              </Text>
            </View>
          </View>
        );
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Meu histórico</Text>

      <Text style={styles.subtitulo}>
        Consulte suas atividades no Não Joga Fora.
      </Text>

      <View style={styles.abas}>
        {(['Doações', 'Resgates', 'Fichas'] as AbaHistorico[]).map(
          (aba) => (
            <TouchableOpacity
              key={aba}
              style={[
                styles.aba,
                abaAtiva === aba && styles.abaAtiva,
              ]}
              onPress={() => setAbaAtiva(aba)}
            >
              <Text
                style={[
                  styles.textoAba,
                  abaAtiva === aba && styles.textoAbaAtiva,
                ]}
              >
                {aba}
              </Text>
            </TouchableOpacity>
          )
        )}
      </View>

      <ScrollView
        style={styles.conteudo}
        contentContainerStyle={styles.conteudoInterno}
      >
        {renderConteudo()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFDFC',
    padding: 20,
  },
  titulo: {
    fontSize: 24,
    fontWeight: '700',
    color: '#69445D',
    marginTop: 8,
  },
  subtitulo: {
    fontSize: 14,
    color: '#7F7380',
    marginTop: 6,
    marginBottom: 24,
  },
  abas: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  aba: {
    flex: 1,
    paddingVertical: 13,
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
  conteudo: {
    flex: 1,
  },
  conteudoInterno: {
    paddingBottom: 30,
  },
  estadoVazio: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EEE5EB',
    padding: 28,
    marginTop: 8,
  },
  iconeVazio: {
    fontSize: 36,
    color: '#94758B',
    marginBottom: 12,
  },
  tituloVazio: {
    fontSize: 16,
    fontWeight: '700',
    color: '#69445D',
    textAlign: 'center',
  },
  descricaoVazio: {
    fontSize: 13,
    color: '#7F7380',
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
  },
  cardHistorico: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EEE5EB',
    padding: 18,
    marginBottom: 14,
  },
  nomeItem: {
    fontSize: 17,
    fontWeight: '700',
    color: '#69445D',
    marginBottom: 8,
  },
  detalhe: {
    fontSize: 13,
    color: '#7F7380',
    marginTop: 4,
  },
  status: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 12,
  },
  statusConcluido: {
    backgroundColor: '#E3F1E7',
  },
  statusPendente: {
    backgroundColor: '#F0E7ED',
  },
  textoStatus: {
    color: '#69445D',
    fontWeight: '700',
    fontSize: 12,
  },
  botaoAvaliar: {
    backgroundColor: '#69445D',
    paddingVertical: 12,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 14,
  },
  textoBotaoAvaliar: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  avaliacaoFeita: {
    color: '#36865A',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 14,
  },
  saldoCard: {
    backgroundColor: '#F0E7ED',
    borderRadius: 14,
    padding: 22,
    alignItems: 'center',
    marginBottom: 25,
  },
  saldoLabel: {
    fontSize: 15,
    color: '#69445D',
    fontWeight: '600',
  },
  saldoValor: {
    fontSize: 38,
    fontWeight: '700',
    color: '#69445D',
    marginVertical: 8,
  },
  saldoDescricao: {
    fontSize: 12,
    color: '#7F7380',
  },
  textoErro: {
    fontSize: 12,
    color: '#C62828',
    textAlign: 'center',
    marginTop: 10,
  },
});
