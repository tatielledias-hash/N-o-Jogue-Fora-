import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';

type MenuProps = {
  telaAtual?: string;
  aoNavegar?: (tela: string) => void;
};

const itensMenu = [
  { tela: 'Inicio', rotulo: 'Início' },
  { tela: 'Catalogo', rotulo: 'Doações' },
  { tela: 'MuralDemandas', rotulo: 'Demandas' },
  { tela: 'Perfil', rotulo: 'Perfil' },
];

const Menu = ({ telaAtual = 'Inicio', aoNavegar = () => {} }: MenuProps) => {
  return (
    <View style={styles.container}>
      {itensMenu.map((item) => {
        const ativo = telaAtual === item.tela;

        return (
          <TouchableOpacity
            key={item.tela}
            style={[styles.button, ativo && styles.buttonActive]}
            onPress={() => aoNavegar(item.tela)}
            activeOpacity={0.8}
          >
            <Text
              style={[styles.text, ativo && styles.textActive]}
              numberOfLines={1}
            >
              {item.rotulo}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#69445D',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 10,
    gap: 4,
    borderTopWidth: 1,
    borderTopColor: '#F3A883',
  },
  button: {
    flex: 1,
    paddingHorizontal: 6,
    paddingVertical: 7,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonActive: {
    backgroundColor: '#FF6B5A',
  },
  text: {
    color: '#8E7DBE',
    fontWeight: 'bold',
    fontSize: 13.5,
  },
  textActive: {
    color: '#FFFDFC',
  },
});

export default Menu;