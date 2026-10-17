import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';

import MuralDemandas from './MuralDemandas';
import Menu from './Menu';
import Login from './Login';

export default function App() {
  const [sessao, setSessao] = useState(null);
  const [telaAtual, setTelaAtual] = useState('MuralDemandas');

  // Sem autenticação, mostrar Login
  if (!sessao) {
    return <Login onEntrar={setSessao} />;
  }

  // Após autenticar, mostrar aplicativo
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {telaAtual === 'MuralDemandas' && <MuralDemandas />}

        {telaAtual === 'Home' && (
          <View style={styles.placeholder}>
            <Text>Tela Home (Em construção)</Text>
          </View>
        )}

        {telaAtual === 'Perfil' && (
          <View style={styles.placeholder}>
            <Text style={styles.titulo}>
              Olá, {sessao.usuario?.nome || 'usuário'}!
            </Text>

            <Text>{sessao.usuario?.email}</Text>

            <TouchableOpacity
              style={styles.botaoSair}
              onPress={() => setSessao(null)}
            >
              <Text style={styles.textoSair}>Sair da conta</Text>
            </TouchableOpacity>
          </View>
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
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 15,
  },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#69445D',
  },
  botaoSair: {
    backgroundColor: '#69445D',
    padding: 14,
    borderRadius: 10,
  },
  textoSair: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});