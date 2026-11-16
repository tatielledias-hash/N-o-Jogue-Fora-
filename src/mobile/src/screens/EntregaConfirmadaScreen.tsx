
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';

export default function EntregaConfirmadaScreen({
  navigation,
  route,
}: any) {
  const item = route?.params?.item;
  const nomeItem = item?.titulo ?? 'Item recebido';

  const idReserva = route?.params?.id_reserva;
  const idUsuarioAvaliado = route?.params?.id_usuario_avaliado;
  const nomeUsuario = route?.params?.nomeUsuario;

  const irParaAvaliacao = () => {
    navigation.navigate('AvaliarUsuario', {
      id_reserva: idReserva,
      id_usuario_avaliado: idUsuarioAvaliado,
      nomeUsuario: nomeUsuario,
    });
  };

  const voltarAoInicio = () => {
    navigation.navigate('Inicio');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.icone}>
        <Text style={styles.check}>✓</Text>
      </View>

      <Text style={styles.titulo}>
        Entrega confirmada!
      </Text>

      <Text style={styles.subtitulo}>
        Tudo certo! O item foi entregue e
        o processo de resgate foi concluído.
      </Text>

      <View style={styles.card}>
        <Text style={styles.rotulo}>
          ITEM RECEBIDO
        </Text>

        <Text style={styles.nomeItem}>
          {nomeItem}
        </Text>

        <Text style={styles.descricao}>
          Obrigado por dar uma nova utilidade
          a este item!
        </Text>
      </View>

      <TouchableOpacity
        style={styles.botao}
        onPress={irParaAvaliacao}
      >
        <Text style={styles.textoBotao}>
          Avaliar usuário
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.botaoSecundario}
        onPress={() => navigation.navigate('Historico')}
      >
        <Text style={styles.textoSecundario}>
          Fazer isso depois
        </Text>
      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#FFFDFC',
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icone: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: 'rgba(142, 125, 190, 0.15)',
    borderWidth: 2,
    borderColor: '#8E7DBE',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  check: {
    color: '#69445D',
    fontSize: 48,
    fontWeight: '700',
  },
  titulo: {
    color: '#69445D',
    fontSize: 27,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitulo: {
    color: '#444444',
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    marginBottom: 32,
  },
  card: {
    width: '100%',
    padding: 20,
    borderRadius: 14,
    backgroundColor: 'rgba(243, 168, 131, 0.12)',
    borderWidth: 1,
    borderColor: '#F3A883',
    marginBottom: 28,
  },
  rotulo: {
    color: '#69445D',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 10,
  },
  nomeItem: {
    color: '#333333',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  descricao: {
    color: '#555555',
    fontSize: 14,
    lineHeight: 21,
  },
  botao: {
    width: '100%',
    backgroundColor: '#69445D',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 12,
  },
  textoBotao: {
    color: '#FFFDFC',
    fontSize: 16,
    fontWeight: '700',
  },
  botaoSecundario: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#69445D',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  textoSecundario: {
    color: '#69445D',
    fontSize: 16,
    fontWeight: '600',
  },
});
