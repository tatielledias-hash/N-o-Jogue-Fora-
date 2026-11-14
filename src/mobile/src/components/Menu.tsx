import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';

type MenuProps = {
  telaAtual?: string;
  aoNavegar?: (tela: string) => void;
};

const Menu = ({ telaAtual = 'MuralDemandas', aoNavegar = () => {} }: MenuProps) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={[styles.button, telaAtual === 'Home' && styles.buttonActive]}
        onPress={() => aoNavegar('Home')}>
        <Text style={[styles.text, telaAtual === 'Home' && styles.textActive]}>Home</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={[styles.button, telaAtual === 'MuralDemandas' && styles.buttonActive]}
        onPress={() => aoNavegar('MuralDemandas')}>
        <Text style={[styles.text, telaAtual === 'MuralDemandas' && styles.textActive]}>Mural</Text>
      </TouchableOpacity>

      {/* CATÁLOGO */}
      <TouchableOpacity
        style={[
          styles.button,
          telaAtual === 'Catalogo' && styles.buttonActive,
        ]}
        onPress={() => aoNavegar('Catalogo')}
      >
        <Text
          style={[
            styles.text,
            telaAtual === 'Catalogo' && styles.textActive,
          ]}
        >
          Catálogo
        </Text>
      </TouchableOpacity>
      
            {/* MINHAS DOAÇÕES */}
      <TouchableOpacity
        style={[
          styles.button,
          telaAtual === 'MinhasDoacoes' && styles.buttonActive,
        ]}
        onPress={() => aoNavegar('MinhasDoacoes')}
      >
        <Text
          style={[
            styles.text,
            telaAtual === 'MinhasDoacoes' && styles.textActive,
          ]}
        >
          Minhas Doações
        </Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={[styles.button, telaAtual === 'Perfil' && styles.buttonActive]}
        onPress={() => aoNavegar('Perfil')}>
        <Text style={[styles.text, telaAtual === 'Perfil' && styles.textActive]}>Perfil</Text>
      </TouchableOpacity>
    </View>

  );
};


const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#69445D',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F3A883',
  },
  button: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 16,
  },
  buttonActive: {
    backgroundColor: '#FF6B5A',
  },
  text: {
    color: '#8E7DBE',
    fontWeight: 'bold',
    fontSize: 12,
  },
  textActive: {
    color: '#FFFDFC',
  },
});
export default Menu;