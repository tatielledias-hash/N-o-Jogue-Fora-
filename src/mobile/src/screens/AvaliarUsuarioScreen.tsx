
import React, { useState } from 'react';
import { API_URL } from '../services/api';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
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
  const [enviada, setEnviada] = useState(false);
  const [erro, setErro] = useState('');

  const nomeUsuario = route?.params?.nomeUsuario ?? 'Usuário';
  const idReserva = route?.params?.id_reserva;
  const idUsuarioAvaliado = route?.params?.id_usuario_avaliado;
  const modoTeste = route?.params?.modoTeste === true;

  async function enviarAvaliacao() {
    setErro('');

    if (modoTeste) {
      setErro('Modo de demonstração: a avaliação não será salva.');
      return;
    }

    if (nota === 0) {
      setErro('Escolha uma nota de 1 a 5 estrelas.');
      return;
    }

    if (!idReserva || !idUsuarioAvaliado) {
      setErro('Não foi possível identificar a reserva ou o usuário avaliado.');
      return;
    }

    if (!token) {
      setErro('Sua sessão expirou. Faça login novamente.');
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
            : Array.isArray(dados?.message)
              ? dados.message.join(', ')
              : 'Não foi possível registrar sua avaliação.';

        throw new Error(mensagemErro);
      }

      // Só mostra a confirmação depois da resposta positiva do servidor.
      setEnviada(true);

    } catch (error: any) {
      setErro(
        error.message || 'Verifique sua conexão e tente novamente.'
      );
    } finally {
      setEnviando(false);
    }
  }

  // TELA DE SUCESSO
  if (enviada) {
    return (
      <ScrollView
        contentContainerStyle={styles.sucessoContainer}
      >
        <View style={styles.iconeSucesso}>
          <Text style={styles.check}>✓</Text>
        </View>

        <Text style={styles.tituloSucesso}>
          Avaliação enviada!
        </Text>

        <Text style={styles.subtituloSucesso}>
          Obrigada por compartilhar sua experiência
          e contribuir com a comunidade Não Joga Fora.
        </Text>

        <View style={styles.cartaoSucesso}>
          <Text style={styles.rotuloCard}>
            SUA AVALIAÇÃO
          </Text>

          <Text style={styles.nomeSucesso}>
            {nomeUsuario}
          </Text>

          <View style={styles.estrelasSucesso}>
            {[1, 2, 3, 4, 5].map((estrela) => (
              <Text
                key={estrela}
                style={[
                  styles.estrelaSucesso,
                  estrela <= nota && styles.estrelaAtiva,
                ]}
              >
                ★
              </Text>
            ))}
          </View>

          <Text style={styles.notaSucesso}>
            {nota},0 / 5
          </Text>

          <View style={styles.divisor} />

          <Text style={styles.rotuloComentario}>
            SEU COMENTÁRIO
          </Text>

          <Text style={styles.comentarioSucesso}>
            {comentario.trim() || 'Nenhum comentário enviado.'}
          </Text>
        </View>

        <Text style={styles.mensagemFinal}>
          Cada avaliação ajuda a construir uma
          comunidade mais segura e confiável.
        </Text>

        <TouchableOpacity
          style={styles.botaoSucesso}
          onPress={() => navigation.navigate('Historico')}
          activeOpacity={0.85}
        >
          <Text style={styles.botaoSucessoTexto}>
            Voltar ao histórico
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.botaoInicio}
          onPress={() => navigation.navigate('Inicio')}
        >
          <Text style={styles.botaoInicioTexto}>
            Ir para o início
          </Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  // FORMULÁRIO DE AVALIAÇÃO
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

      <Text style={styles.rotulo}>
        Comentário (opcional)
      </Text>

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

      {erro ? (
        <View style={styles.avisoErro}>
          <Text style={styles.textoErro}>{erro}</Text>
        </View>
      ) : null}

      <TouchableOpacity
        style={[styles.botao, enviando && styles.botaoDesabilitado]}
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
  avisoErro: {
    backgroundColor: '#FCEBE8',
    borderRadius: 10,
    padding: 12,
    marginTop: 12,
  },
  textoErro: {
    color: '#A83232',
    textAlign: 'center',
    fontSize: 13,
  },
  botao: {
    backgroundColor: '#FF6B5A',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  botaoDesabilitado: {
    opacity: 0.6,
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

  // TELA DE SUCESSO
  sucessoContainer: {
    flexGrow: 1,
    backgroundColor: '#FFFDFC',
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconeSucesso: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#F0E7ED',
    borderWidth: 2,
    borderColor: '#8E7DBE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  check: {
    fontSize: 52,
    fontWeight: 'bold',
    color: '#69445D',
  },
  tituloSucesso: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#69445D',
    textAlign: 'center',
  },
  subtituloSucesso: {
    fontSize: 15,
    lineHeight: 23,
    color: '#7F7380',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 28,
  },
  cartaoSucesso: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E8DDE5',
    padding: 22,
    alignItems: 'center',
  },
  rotuloCard: {
    color: '#94758B',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  nomeSucesso: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#69445D',
  },
  estrelasSucesso: {
    flexDirection: 'row',
    marginTop: 14,
    gap: 5,
  },
  estrelaSucesso: {
    fontSize: 31,
    color: '#D8D2D6',
  },
  estrelaAtiva: {
    color: '#F3A883',
  },
  notaSucesso: {
    color: '#69445D',
    fontSize: 23,
    fontWeight: 'bold',
    marginTop: 8,
  },
  divisor: {
    width: '100%',
    height: 1,
    backgroundColor: '#EEE5EB',
    marginVertical: 20,
  },
  rotuloComentario: {
    alignSelf: 'flex-start',
    color: '#94758B',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 10,
  },
  comentarioSucesso: {
    alignSelf: 'flex-start',
    color: '#555555',
    fontSize: 14,
    lineHeight: 22,
  },
  mensagemFinal: {
    fontSize: 13,
    color: '#7F7380',
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 24,
    marginBottom: 20,
  },
  botaoSucesso: {
    width: '100%',
    backgroundColor: '#69445D',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  botaoSucessoTexto: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  botaoInicio: {
    padding: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  botaoInicioTexto: {
    color: '#69445D',
    fontWeight: '600',
    fontSize: 14,
  },
});
