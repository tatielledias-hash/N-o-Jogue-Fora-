
import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ActivityIndicator,
} from 'react-native';

import { useFonts } from 'expo-font';

import {
  Poppins_600SemiBold,
  Poppins_700Bold,
} from '@expo-google-fonts/poppins';

import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from '@expo-google-fonts/inter';

import MuralDemandas from './MuralDemandas';
import Menu from './Menu';
import Login from './Login';
import Cadastro from './Cadastro';
import Perfil from './Perfil';

export default function App() {
  const [sessao, setSessao] = useState(null);
  const [telaAtual, setTelaAtual] = useState('MuralDemandas');
  const [telaAutenticacao, setTelaAutenticacao] =
    useState('Login');

  // Fontes oficiais
  const [fontesCarregadas, erroFontes] = useFonts({
    Poppins_600SemiBold,
    Poppins_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  // Encerrar sessão
  function sairDaConta() {
    setSessao(null);
    setTelaAtual('MuralDemandas');
    setTelaAutenticacao('Login');
  }

  if (erroFontes) {
    return (
      <View style={styles.carregamento}>
        <Text>
          Não foi possível carregar as fontes.
        </Text>
      </View>
    );
  }

  if (!fontesCarregadas) {
    return (
      <View style={styles.carregamento}>
        <ActivityIndicator
          size="large"
          color="#69445D"
        />
      </View>
    );
  }

  // Telas de autenticação
  if (!sessao) {
    if (telaAutenticacao === 'Cadastro') {
      return (
        <Cadastro
          onVoltarLogin={() =>
            setTelaAutenticacao('Login')
          }
        />
      );
    }

    return (
      <Login
        onEntrar={setSessao}
        onCadastrar={() =>
          setTelaAutenticacao('Cadastro')
        }
      />
    );
  }

  // Aplicativo após Login
  return (
    <View style={styles.container}>
      <View style={styles.content}>

        {telaAtual === 'MuralDemandas' && (
          <MuralDemandas />
        )}

        {telaAtual === 'Home' && (
          <View style={styles.placeholder}>
            <Text style={styles.texto}>
              Tela Home (Em construção)
            </Text>
          </View>
        )}

        {telaAtual === 'Perfil' && (
          <Perfil
            token={sessao.access_token}
            onSair={sairDaConta}
          />
        )}

      </View>

      <Menu
        telaAtual={telaAtual}
        aoNavegar={setTelaAtual}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFDFC',
  },
  content: {
    flex: 1,
  },
  carregamento: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFDFC',
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  texto: {
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    color: '#69445D',
    textAlign: 'center',
  },
});
