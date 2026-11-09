
import React, { useState } from 'react';
import { API_URL } from '../services/api';

import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from 'react-native';

// Dados do usuário autenticado
export type UsuarioSessao = {
  id_usuario: number;
  nome: string;
  email: string;
};

// Informações retornadas pelo backend
export type SessaoAutenticada = {
  access_token: string;
  token_type?: string;
  usuario?: UsuarioSessao;
};

type LoginProps = {
  onEntrar: (sessao: SessaoAutenticada) => void;
  onCadastrar: () => void;
};

type RespostaLogin = {
  access_token?: string;
  token_type?: string;
  usuario?: UsuarioSessao;
  message?: string | string[];
};

export default function LoginScreen({
  onEntrar,
  onCadastrar,
}: LoginProps) {
  const [email, setEmail] = useState<string>('');
  const [senha, setSenha] = useState<string>('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  // REALIZAR LOGIN
  async function fazerLogin(): Promise<void> {
    if (carregando) return;

    if (!email.trim() || !senha) {
      setErro('Preencha seu e-mail e sua senha.');
      return;
    }

    setCarregando(true);
    setErro('');

    try {
      const resposta = await fetch(
        `${API_URL}/auth/login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            senha,
          }),
        }
      );

      const dados =
        (await resposta.json()) as RespostaLogin;

      if (!resposta.ok) {
        const mensagem = Array.isArray(dados.message)
          ? dados.message.join(', ')
          : dados.message;

        throw new Error(
          mensagem || 'Não foi possível entrar.'
        );
      }

      if (!dados.access_token) {
        throw new Error(
          'O servidor não retornou o token de acesso.'
        );
      }

      onEntrar({
        access_token: dados.access_token,
        token_type: dados.token_type || 'Bearer',
        usuario: dados.usuario,
      });
    } catch (error: unknown) {
      if (error instanceof TypeError) {
        setErro('Não foi possível conectar ao servidor.');
      } else if (error instanceof Error) {
        setErro(error.message);
      } else {
        setErro('Ocorreu um erro ao tentar entrar.');
      }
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
        <View style={styles.formulario}>

          {/* LOGO OFICIAL */}
          <Image
            source={require(
              '../../assets/logo-nao-joga-fora-transparente.png'
            )}
            style={styles.logo}
            resizeMode="contain"
            accessibilityLabel="Logo do Não Joga Fora"
          />

          {/* E-MAIL */}
          <Text style={styles.label}>
            E-mail
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Digite seu e-mail"
            placeholderTextColor="#A8A0A6"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            value={email}
            onChangeText={setEmail}
            maxLength={150}
            returnKeyType="next"
            editable={!carregando}
          />

          {/* SENHA */}
          <Text style={styles.label}>
            Senha
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Digite sua senha"
            placeholderTextColor="#A8A0A6"
            secureTextEntry={!mostrarSenha}
            autoComplete="current-password"
            value={senha}
            onChangeText={setSenha}
            returnKeyType="go"
            onSubmitEditing={fazerLogin}
            editable={!carregando}
          />

          {/* MOSTRAR SENHA */}
          <TouchableOpacity
            style={styles.areaMostrarSenha}
            onPress={() => setMostrarSenha(!mostrarSenha)}
            disabled={carregando}
          >
            <Text style={styles.mostrarSenha}>
              {mostrarSenha
                ? 'Ocultar senha'
                : 'Mostrar senha'}
            </Text>
          </TouchableOpacity>

          {/* ERRO */}
          {!!erro && (
            <Text style={styles.erro}>
              {erro}
            </Text>
          )}

          {/* ENTRAR */}
          <TouchableOpacity
            style={[
              styles.botao,
              carregando && styles.botaoDesabilitado,
            ]}
            onPress={fazerLogin}
            disabled={carregando}
            activeOpacity={0.8}
          >
            {carregando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.botaoTexto}>
                Entrar
              </Text>
            )}
          </TouchableOpacity>

          {/* CADASTRO */}
          <View style={styles.areaCadastro}>
            <Text style={styles.textoCadastro}>
              Ainda não tem uma conta?
            </Text>

            <TouchableOpacity
              onPress={onCadastrar}
              disabled={carregando}
            >
              <Text style={styles.linkCadastro}>
                Cadastre-se
              </Text>
            </TouchableOpacity>
          </View>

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
    padding: 24,
  },

  formulario: {
    width: '100%',
    maxWidth: 390,
    paddingVertical: 24,
  },

  logo: {
    width: '100%',
    maxWidth: 300,
    height: 165,
    alignSelf: 'center',
    marginBottom: 38,
  },

  label: {
    fontSize: 15,
    color: '#69445D',
    fontWeight: '600',
    marginBottom: 10,
  },

  input: {
    borderWidth: 1,
    borderColor: '#D8CDD5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 15,
    marginBottom: 22,
    fontSize: 16,
    color: '#333333',
    backgroundColor: '#FFFFFF',
    minHeight: 54,
  },

  areaMostrarSenha: {
    alignSelf: 'flex-end',
    marginBottom: 26,
  },

  mostrarSenha: {
    color: '#69445D',
    fontSize: 14,
  },

  erro: {
    color: '#C62828',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
  },

  botao: {
    backgroundColor: '#69445D',
    borderRadius: 12,
    padding: 17,
    minHeight: 55,
    alignItems: 'center',
    justifyContent: 'center',
  },

  botaoDesabilitado: {
    opacity: 0.7,
  },

  botaoTexto: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 17,
  },

  areaCadastro: {
    marginTop: 28,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 5,
  },

  textoCadastro: {
    color: '#7F7380',
    fontSize: 14,
  },

  linkCadastro: {
    color: '#69445D',
    fontSize: 14,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});
