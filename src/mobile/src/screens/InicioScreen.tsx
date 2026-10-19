
import { StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Rotas } from '../navigation/AppNavigator';
import { cores } from '../theme/tema';

type Props = NativeStackScreenProps<Rotas, 'Inicio'>;

export default function InicioScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.detalhe} />

      <Text variant="headlineLarge" style={styles.titulo}>
        Não Joga Fora
      </Text>

      <Text variant="bodyLarge" style={styles.texto}>
        Compartilhe o que você não usa mais.
      </Text>

      <View style={styles.destaque}>
        <Text variant="bodyLarge" style={styles.texto}>
          O que sobra para você pode fazer a diferença
          para outra pessoa.
        </Text>
      </View>

      {/* Conhecer o projeto */}
      <Button
        mode="contained"
        onPress={() => navigation.navigate('Sobre')}
        style={styles.botao}
        contentStyle={{ minHeight: 52 }}
      >
        Conhecer o projeto
      </Button>

      {/* Atalhos de teste existentes */}
      <Button
        mode="outlined"
        onPress={() => navigation.navigate('MuralDemandas')}
        style={styles.botao}
        contentStyle={{ minHeight: 52 }}
      >
        Ir para o Mural de Demandas
      </Button>

      <Button
        mode="outlined"
        onPress={() => navigation.navigate('DetalhesDoacao')}
        style={styles.botao}
        contentStyle={{ minHeight: 52 }}
      >
        Ir para Detalhes da Doação
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },

  detalhe: {
    width: 64,
    height: 8,
    backgroundColor: cores.coral,
    borderRadius: 4,
    alignSelf: 'center',
  },

  titulo: {
    textAlign: 'center',
    color: cores.roxo,
    fontWeight: 'bold',
  },

  texto: {
    textAlign: 'center',
    color: cores.roxo,
    lineHeight: 26,
  },

  destaque: {
    backgroundColor: cores.pessego,
    padding: 24,
    borderRadius: 16,
    borderLeftWidth: 5,
    borderLeftColor: cores.lilas,
  },

  botao: {
    borderRadius: 12,
  },
});
