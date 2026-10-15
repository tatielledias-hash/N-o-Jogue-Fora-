import React, { useState } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import MuralDemandas from './src/pages/MuralDemandas';
import Menu from './components/Menu';

export default function App() {
  const [telaAtual, setTelaAtual] = useState('MuralDemandas');

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {telaAtual === 'MuralDemandas' && <MuralDemandas />}
        {telaAtual === 'Home' && (
          <View style={styles.placeholder}>
            <Text>Tela Home (Em construcao)</Text>
          </View>
        )}
        {telaAtual === 'Perfil' && (
          <View style={styles.placeholder}>
            <Text>Tela Perfil (Em construcao)</Text>
          </View>
        )}
      </View>

      {/* Barra de navegação inferior */}
      <Menu telaAtual={telaAtual} aoNavegar={setTelaAtual} />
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
  },
});