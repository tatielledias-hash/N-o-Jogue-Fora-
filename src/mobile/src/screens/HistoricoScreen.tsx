
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';

type AbaHistorico = 'Doações' | 'Resgates' | 'Fichas';

type Props = {
  token: string;
};

export default function HistoricoScreen({ token }: Props) {
  const [abaAtiva, setAbaAtiva] =
    useState<AbaHistorico>('Doações');

  const abas: AbaHistorico[] = [
    'Doações',
    'Resgates',
    'Fichas',
  ];

  function renderConteudo() {
    switch (abaAtiva) {
      case 'Doações':
        return (
          <View style={styles.estadoVazio}>
            <Text style={styles.iconeVazio}>♧</Text>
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
            <Text style={styles.iconeVazio}>♡</Text>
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
            <View style={styles.saldoCard}>
              <Text style={styles.saldoLabel}>
                Saldo atual de fichas
              </Text>
              <Text style={styles.saldoValor}>12</Text>
              <Text style={styles.saldoDescricao}>
                Saldo demonstrativo
              </Text>
            </View>

            <Text style={styles.tituloMovimentacoes}>
              Movimentações
            </Text>

            <View style={styles.estadoVazio}>
              <Text style={styles.iconeVazio}>◷</Text>
              <Text style={styles.tituloVazio}>
                Nenhuma movimentação
              </Text>
              <Text style={styles.descricaoVazio}>
                Quando você receber ou utilizar fichas,
                as movimentações aparecerão aqui.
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
  tituloMovimentacoes: {
    fontSize: 18,
    fontWeight: '700',
    color: '#69445D',
    marginBottom: 10,
  },
});
