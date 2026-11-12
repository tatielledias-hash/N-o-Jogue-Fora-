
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

// Abas disponíveis no histórico
type AbaHistorico = 'Doações' | 'Resgates' | 'Fichas';

// Propriedades recebidas pela tela
type Props = {
  token: string;
};

// Resposta do backend
type RespostaPerfil = {
  saldo_fichas?: number;
  message?: string | string[];
};

export default function HistoricoScreen({ token }: Props) {
  // Aba selecionada
  const [abaAtiva, setAbaAtiva] =
    useState<AbaHistorico>('Doações');

  // Saldo real de fichas
  const [saldoFichas, setSaldoFichas] =
    useState<number | null>(null);

  // Estados de carregamento e erro
  const [carregandoFichas, setCarregandoFichas] =
    useState(true);

  const [erroFichas, setErroFichas] =
    useState('');

  const abas: AbaHistorico[] = [
    'Doações',
    'Resgates',
    'Fichas',
  ];

  // BUSCAR O SALDO REAL NO BACKEND
  // A consulta é refeita quando a tela recebe foco.
  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      const controlador = new AbortController();

      async function carregarSaldo(): Promise<void> {
        setCarregandoFichas(true);
        setErroFichas('');
        setSaldoFichas(null);

        if (!token) {
          setErroFichas(
            'Sua sessão não foi encontrada. Faça login novamente.'
          );
          setCarregandoFichas(false);
          return;
        }

        try {
          const resposta = await fetch(
            `${API_URL}/usuarios/me`,
            {
              method: 'GET',
              headers: {
                Authorization: `Bearer ${token}`,
              },
              signal: controlador.signal,
            }
          );

          const dados =
            (await resposta.json()) as RespostaPerfil;

          if (!resposta.ok) {
            if (resposta.status === 401) {
              throw new Error(
                'Sua sessão expirou. Faça login novamente.'
              );
            }

            const mensagem = Array.isArray(dados.message)
              ? dados.message.join(', ')
              : dados.message;

            throw new Error(
              mensagem ||
                'Não foi possível consultar seu saldo.'
            );
          }

          // Verificar se o backend retornou um saldo válido
          if (
            typeof dados.saldo_fichas !== 'number' ||
            !Number.isFinite(dados.saldo_fichas)
          ) {
            throw new Error(
              'O servidor não retornou seu saldo de fichas.'
            );
          }

          if (!ativo) return;

          setSaldoFichas(dados.saldo_fichas);
        } catch (error: unknown) {
          if (!ativo || controlador.signal.aborted) {
            return;
          }

          if (error instanceof TypeError) {
            setErroFichas(
              'Não foi possível conectar ao servidor.'
            );
          } else if (error instanceof Error) {
            setErroFichas(error.message);
          } else {
            setErroFichas(
              'Ocorreu um erro ao consultar suas fichas.'
            );
          }
        } finally {
          if (ativo) {
            setCarregandoFichas(false);
          }
        }
      }

      void carregarSaldo();

      return () => {
        ativo = false;
        controlador.abort();
      };
    }, [token])
  );

  // CONTEÚDO DE CADA ABA
  function renderConteudo() {
    switch (abaAtiva) {
      case 'Doações':
        return (
          <View style={styles.estadoVazio}>
            <Text style={styles.iconeVazio}>
              ♧
            </Text>

            <Text style={styles.tituloVazio}>
              Nenhuma doação concluída
            </Text>

            <Text style={styles.descricaoVazio}>
              Quando suas doações forem concluídas,
              elas aparecerão aqui.
            </Text>
          </View>
        );

      case 'Resgates':
        return (
          <View style={styles.estadoVazio}>
            <Text style={styles.iconeVazio}>
              ♡
            </Text>

            <Text style={styles.tituloVazio}>
              Nenhum resgate realizado
            </Text>

            <Text style={styles.descricaoVazio}>
              Os itens que você resgatar e concluir
              aparecerão nesta aba.
            </Text>
          </View>
        );

      case 'Fichas':
        return (
          <View>
            {/* SALDO DE FICHAS */}
            <View style={styles.saldoCard}>
              <Text style={styles.saldoLabel}>
                Saldo atual de fichas
              </Text>

              {carregandoFichas ? (
                <ActivityIndicator
                  size="large"
                  color="#69445D"
                  style={styles.indicador}
                />
              ) : erroFichas ? (
                <>
                  <Text style={styles.saldoValor}>
                    —
                  </Text>

                  <Text style={styles.textoErro}>
                    {erroFichas}
                  </Text>
                </>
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

            {/* MOVIMENTAÇÕES */}
            <Text style={styles.tituloMovimentacoes}>
              Movimentações
            </Text>

            <View style={styles.estadoVazio}>
              <Text style={styles.iconeVazio}>
                ◷
              </Text>

              <Text style={styles.tituloVazio}>
                Nenhuma movimentação exibida
              </Text>

              <Text style={styles.descricaoVazio}>
                O saldo já é consultado no banco de dados.
                O registro individual de fichas recebidas
                e utilizadas ainda precisa ser integrado.
              </Text>
            </View>
          </View>
        );
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>
        Meu histórico
      </Text>

      <Text style={styles.subtitulo}>
        Consulte suas atividades no Não Joga Fora.
      </Text>

      {/* ABAS */}
      <View style={styles.abas}>
        {abas.map((aba) => (
          <TouchableOpacity
            key={aba}
            style={[
              styles.aba,
              abaAtiva === aba && styles.abaAtiva,
            ]}
            onPress={() => setAbaAtiva(aba)}
            activeOpacity={0.8}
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
        ))}
      </View>

      {/* CONTEÚDO DA ABA */}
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

  indicador: {
    marginVertical: 16,
  },

  textoErro: {
    fontSize: 12,
    color: '#C62828',
    textAlign: 'center',
    marginTop: 5,
  },

  tituloMovimentacoes: {
    fontSize: 18,
    fontWeight: '700',
    color: '#69445D',
    marginBottom: 10,
  },
});
