
import React, { useState } from 'react';
import { API_URL } from '../services/api';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';

export default function AvaliarUsuarioScreen({
  navigation,
  route,
  token,
}: any) {
  const [nota, setNota] = useState(0);
  const [comentario, setComentario] = useState('');
  const [enviando, setEnviando] = useState(false);

  const nomeUsuario = route?.params?.nomeUsuario ?? 'Usuário';
  const idReserva = route?.params?.id_reserva;
  const idUsuarioAvaliado = route?.params?.id_usuario_avaliado;
  const modoTeste = route?.params?.modoTeste === true;

  function mostrarMensagem(titulo: string, mensagem: string) {
    if (Platform.OS === 'web') {
      window.alert(`${titulo}\n\n${mensagem}`);
    } else {
      Alert.alert(titulo, mensagem);
    }
  }

  async function enviarAvaliacao() {

    if (modoTeste) {
      mostrarMensagem(
        'Modo de teste',
        'A avaliação está apenas em demonstração e não será enviada.'
      );
      return;
    }

    if (nota === 0) {
      mostrarMensagem(
        'Atenção',
        'Escolha uma nota de 1 a 5 estrelas.',
      );
      return;
    }

    if (!idReserva || !idUsuarioAvaliado) {
      mostrarMensagem(
        'Dados incompletos',
        'Não foi possível identificar a reserva ou o usuário avaliado. Volte e tente novamente pelo fluxo de entrega.',
      );
      return;
    }

    if (!token) {
      mostrarMensagem(
        'Sessão expirada',
        'Faça login novamente para enviar sua avaliação.',
      );
      return;
    }

    try {
      setEnviando(true);

      const resposta = await fetch(`${API_URL}/avaliacoes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          nota,
          comentario: comentario.trim(),
          id_usuario_avaliado: Number(idUsuarioAvaliado),
          id_reserva: Number(idReserva),
        }),
      });

      const dados = await resposta.json().catch(() => null);

      if (!resposta.ok) {
        const mensagemErro =
          typeof dados?.message === 'string'
            ? dados.message
            : 'Não foi possível registrar sua avaliação.';

        throw new Error(mensagemErro);
      }

      if (Platform.OS === 'web') {
        window.alert(
          'Avaliação registrada!\n\nObrigada por contribuir com a comunidade Não Joga Fora.',
        );
        navigation.navigate('Inicio');
      } else {
        Alert.alert(
          'Avaliação registrada!',
          'Obrigada por contribuir com a comunidade Não Joga Fora.',
          [
            {
              text: 'OK',
              onPress: () => navigation.navigate('Inicio'),
            },
          ],
        );
      }
    } catch (erro: any) {
      mostrarMensagem(
        'Erro ao enviar avaliação',
        erro.message || 'Verifique sua conexão e tente novamente.',
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>

      <Text style={styles.subtitulo}>
        Como foi sua experiência com esta pessoa?
      </Text>

      <View style={styles.cartao}>
        <View style={styles.avatar}>
          <Text style={styles.avatarTexto}>
            {nomeUsuario.charAt(0).toUpperCase()}
          </Text>
        </View>

        <Text style={styles.nome}>{nomeUsuario}</Text>

        <Text style={styles.instrucao}>
          Toque nas estrelas para dar sua nota
        </Text>

        <View style={styles.estrelas}>
          {[1, 2, 3, 4, 5].map((estrela) => (
            <TouchableOpacity
              key={estrela}
              onPress={() => setNota(estrela)}
              accessibilityLabel={`${estrela} estrelas`}
              accessibilityRole="button"
              disabled={enviando}
            >
              <Text
                style={[
                  styles.estrela,
                  estrela <= nota && styles.estrelaSelecionada,
                ]}
              >
                ★
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.notaTexto}>
          {nota === 0
            ? 'Nenhuma nota selecionada'
            : `${nota} de 5 estrelas`}
        </Text>
      </View>

      <Text style={styles.rotulo}>Comentário (opcional)</Text>

      <TextInput
        style={styles.comentario}
        placeholder="Conte como foi sua experiência..."
        placeholderTextColor="#777777"
        multiline
        maxLength={500}
        value={comentario}
        onChangeText={setComentario}
        textAlignVertical="top"
        editable={!enviando}
      />

      <Text style={styles.contador}>
        {comentario.length}/500
      </Text>

      <TouchableOpacity
        style={styles.botao}
        onPress={enviarAvaliacao}
        activeOpacity={0.8}
        disabled={enviando}
      >
        {enviando ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.botaoTexto}>
            Enviar avaliação
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.botaoSecundario}
        onPress={() => navigation.goBack()}
        disabled={enviando}
      >
        <Text style={styles.botaoSecundarioTexto}>
          Voltar
        </Text>
      </TouchableOpacity>

      <Text style={styles.rodape}>
        Sua avaliação ajuda a construir uma comunidade mais confiável.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#FFFDFC',
    padding: 24,
  },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#69445D',
    textAlign: 'center',
    marginTop: 12,
  },
  subtitulo: {
    fontSize: 16,
    color: '#555555',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 24,
  },
  cartao: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8DDE5',
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#8E7DBE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarTexto: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  nome: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#69445D',
  },
  instrucao: {
    color: '#555555',
    marginTop: 20,
    textAlign: 'center',
  },
  estrelas: {
    flexDirection: 'row',
    marginTop: 10,
    gap: 8,
  },
  estrela: {
    fontSize: 40,
    color: '#D8D2D6',
  },
  estrelaSelecionada: {
    color: '#F3A883',
  },
  notaTexto: {
    color: '#69445D',
    fontWeight: '600',
    marginTop: 8,
  },
  rotulo: {
    color: '#69445D',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 24,
    marginBottom: 8,
  },
  comentario: {
    minHeight: 130,
    borderWidth: 1,
    borderColor: '#D9CED6',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#333333',
    backgroundColor: '#FFFFFF',
  },
  contador: {
    textAlign: 'right',
    color: '#777777',
    marginTop: 6,
  },
  botao: {
    backgroundColor: '#FF6B5A',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  botaoTexto: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  botaoSecundario: {
    padding: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  botaoSecundarioTexto: {
    color: '#69445D',
    fontSize: 16,
    fontWeight: '600',
  },
  rodape: {
    textAlign: 'center',
    color: '#777777',
    fontSize: 13,
    marginTop: 16,
    marginBottom: 12,
  },
});
