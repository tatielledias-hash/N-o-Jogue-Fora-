
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
} from 'react-native';

export default function Perfil({ token, onSair }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  // Consultar os dados do usuário autenticado
  useEffect(() => {
    if (!token) {
      setErro('Sessão não encontrada. Faça login novamente.');
      setCarregando(false);
      return;
    }

    let ativo = true;
    const controlador = new AbortController();

    async function carregarPerfil() {
      setCarregando(true);
      setErro('');

      try {
        const resposta = await fetch(
          'http://localhost:3000/usuarios/me',
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controlador.signal,
          }
        );

        const dados = await resposta.json();

        if (!resposta.ok) {
          if (resposta.status === 401) {
            throw new Error(
              'Sua sessão expirou. Faça login novamente.'
            );
          }

          throw new Error(
            dados.message ||
              'Não foi possível carregar seu perfil.'
          );
        }

        if (ativo) {
          setUsuario(dados);
        }
      } catch (error) {
        if (ativo) {
          setErro(
            error instanceof TypeError
              ? 'Não foi possível conectar ao servidor.'
              : error.message ||
                  'Erro ao carregar o perfil.'
          );
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    carregarPerfil();

    return () => {
      ativo = false;
      controlador.abort();
    };
  }, [token]);

  // Formatar a data de cadastro
  function formatarData(data) {
    if (!data) return 'Não informada';

    const dataFormatada = new Date(data);

    if (Number.isNaN(dataFormatada.getTime())) {
      return 'Não informada';
    }

    return dataFormatada.toLocaleDateString('pt-BR');
  }

  // Tela de carregamento
  if (carregando) {
    return (
      <View style={styles.estado}>
        <ActivityIndicator size="large" color="#69445D" />

        <Text style={styles.textoEstado}>
          Carregando seu perfil...
        </Text>
      </View>
    );
  }

  // Tela de erro
  if (erro) {
    return (
      <View style={styles.estado}>
        <Text style={styles.titulo}>Meu Perfil</Text>

        <Text style={styles.erro}>{erro}</Text>

        <TouchableOpacity
          style={styles.botao}
          onPress={onSair}
        >
          <Text style={styles.textoBotao}>
            Voltar para Login
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scroll}
    >
      <View style={styles.card}>
        <View style={styles.detalhe} />

        <View style={styles.avatar}>
          <Text style={styles.inicial}>
            {usuario?.nome?.charAt(0).toUpperCase() || 'U'}
          </Text>
        </View>

        <Text style={styles.titulo}>Meu Perfil</Text>

        <Text style={styles.subtitulo}>
          Gerencie as informações da sua conta
        </Text>

        <Text style={styles.secao}>
          Informações pessoais
        </Text>

        <Text style={styles.label}>Nome completo</Text>
        <View style={styles.campo}>
          <Text style={styles.valor}>
            {usuario?.nome || 'Não informado'}
          </Text>
        </View>

        <Text style={styles.label}>E-mail</Text>
        <View style={styles.campo}>
          <Text style={styles.valor}>
            {usuario?.email || 'Não informado'}
          </Text>
        </View>

        <Text style={styles.label}>Telefone</Text>
        <View style={styles.campo}>
          <Text style={styles.valor}>
            {usuario?.telefone || 'Não informado'}
          </Text>
        </View>

        <Text style={styles.secao}>
          Endereço cadastrado
        </Text>

        <Text style={styles.label}>Endereço completo</Text>
        <View style={styles.campo}>
          <Text style={styles.valor}>
            {usuario?.endereco || 'Não informado'}
          </Text>
        </View>

        <Text style={styles.secao}>
          Informações da conta
        </Text>

        <Text style={styles.label}>Data de cadastro</Text>
        <View style={styles.campo}>
          <Text style={styles.valor}>
            {formatarData(usuario?.data_cadastro)}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.botaoSair}
          onPress={onSair}
        >
          <Text style={styles.textoSair}>
            Sair da conta
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFDFC',
  },
  scroll: {
    alignItems: 'center',
    padding: 20,
    paddingBottom: 40,
  },
  card: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 26,
  },
  detalhe: {
    width: 65,
    height: 7,
    backgroundColor: '#FF6B5A',
    borderRadius: 5,
    alignSelf: 'center',
    marginBottom: 24,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#F0E7ED',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 16,
  },
  inicial: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 32,
    color: '#69445D',
  },
  titulo: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 28,
    color: '#69445D',
    textAlign: 'center',
  },
  subtitulo: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: '#7F7380',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 24,
  },
  secao: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 18,
    color: '#69445D',
    marginTop: 18,
    marginBottom: 18,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E8DFE5',
  },
  label: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    color: '#69445D',
    marginBottom: 8,
  },
  campo: {
    borderWidth: 1,
    borderColor: '#D8CDD5',
    borderRadius: 10,
    padding: 14,
    backgroundColor: '#FFFDFC',
    marginBottom: 18,
  },
  valor: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: '#333333',
  },
  botaoSair: {
    backgroundColor: '#69445D',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  textoSair: {
    fontFamily: 'Poppins_600SemiBold',
    color: '#FFFFFF',
    fontSize: 16,
  },
  estado: {
    flex: 1,
    backgroundColor: '#FFFDFC',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 18,
  },
  textoEstado: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: '#69445D',
  },
  erro: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: '#C62828',
    textAlign: 'center',
  },
  botao: {
    backgroundColor: '#69445D',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  textoBotao: {
    fontFamily: 'Poppins_600SemiBold',
    color: '#FFFFFF',
    fontSize: 15,
  },
});
