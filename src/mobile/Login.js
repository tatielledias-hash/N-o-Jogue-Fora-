
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from 'react-native';

export default function Login({ onEntrar, onCadastrar }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  async function fazerLogin() {
    if (!email.trim() || !senha) {
      setErro('Preencha seu e-mail e sua senha.');
      return;
    }

    setCarregando(true);
    setErro('');

    try {
      const resposta = await fetch('http://localhost:3000/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          senha,
        }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          Array.isArray(dados.message)
            ? dados.message.join(', ')
            : dados.message || 'Não foi possível entrar.'
        );
      }

      if (!dados.access_token) {
        throw new Error('O servidor não retornou o token de acesso.');
      }

      onEntrar(dados);
    } catch (error) {
      setErro(
        error instanceof TypeError
          ? 'Não foi possível conectar ao servidor.'
          : error?.message || 'Ocorreu um erro ao tentar entrar.'
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <View style={styles.detalhe} />

          <Text style={styles.titulo}>Não Joga Fora</Text>

          <Text style={styles.subtitulo}>
            Entre na sua conta para continuar
          </Text>

          <Text style={styles.label}>E-mail</Text>
          <TextInput
            style={styles.input}
            placeholder="Digite seu e-mail"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>Senha</Text>
          <TextInput
            style={styles.input}
            placeholder="Digite sua senha"
            secureTextEntry={!mostrarSenha}
            autoComplete="current-password"
            value={senha}
            onChangeText={setSenha}
          />

          <TouchableOpacity
            onPress={() => setMostrarSenha(!mostrarSenha)}
          >
            <Text style={styles.mostrarSenha}>
              {mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
            </Text>
          </TouchableOpacity>

          {erro ? (
            <Text style={styles.erro}>{erro}</Text>
          ) : null}

          <TouchableOpacity
            style={[
              styles.botao,
              carregando && styles.botaoDesabilitado,
            ]}
            onPress={fazerLogin}
            disabled={carregando}
          >
            {carregando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.botaoTexto}>Entrar</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.linkCadastro}
            onPress={onCadastrar}
            disabled={carregando}
          >
            <Text style={styles.textoCadastro}>
              Ainda não tem uma conta? Cadastre-se
            </Text>
          </TouchableOpacity>

          <Text style={styles.rodape}>
            Compartilhe o que você não usa mais.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFDFC',
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    padding: 28,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
  },
  detalhe: {
    width: 65,
    height: 7,
    backgroundColor: '#FF6B5A',
    borderRadius: 5,
    alignSelf: 'center',
    marginBottom: 24,
  },
  titulo: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#69445D',
    textAlign: 'center',
  },
  subtitulo: {
    fontSize: 16,
    color: '#69445D',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 35,
  },
  label: {
    fontSize: 15,
    color: '#69445D',
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D8CDD5',
    borderRadius: 10,
    padding: 14,
    marginBottom: 20,
    fontSize: 16,
    backgroundColor: '#FFFDFC',
  },
  mostrarSenha: {
    color: '#69445D',
    textAlign: 'right',
    marginBottom: 20,
  },
  erro: {
    color: '#C62828',
    textAlign: 'center',
    marginBottom: 15,
  },
  botao: {
    backgroundColor: '#69445D',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  botaoDesabilitado: {
    opacity: 0.7,
  },
  botaoTexto: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 17,
  },
  linkCadastro: {
    marginTop: 24,
    alignItems: 'center',
  },
  textoCadastro: {
    color: '#69445D',
    fontSize: 15,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  rodape: {
    color: '#69445D',
    textAlign: 'center',
    marginTop: 35,
    fontSize: 14,
  },
});
