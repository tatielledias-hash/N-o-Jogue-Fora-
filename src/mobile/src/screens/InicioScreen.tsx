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

      <Button
        mode="contained"
        onPress={() => navigation.navigate('Sobre')}
        style={styles.botao}
        contentStyle={{ minHeight: 52 }}
      >
        Conhecer o projeto
      </Button>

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
        onPress={() => navigation.navigate('Perfil')}
        style={styles.botao}
        contentStyle={{ minHeight: 52 }}
      >
        Ir para o Perfil
      </Button>

      <Button
        mode="contained"
        buttonColor="#8E7DBE"
        onPress={() =>
          navigation.navigate('AvaliarUsuario', {
            nomeUsuario: 'Usuário de teste',
            modoTeste: true,
          })
        }
        style={styles.botao}
        contentStyle={{ minHeight: 52 }}
      >
        Testar avaliação
      </Button>

      <Button
        mode="outlined"
        onPress={() =>
          navigation.navigate('EntregaConfirmada', {
            item: {
              id_item: 1,
              titulo: 'Item de teste',
              categoria_nome: 'Outros',
              descricao: 'Item utilizado para teste',
              data_validade: '',
              distancia_estimada: '',
              data_publicacao: '',
              gratuito: false,
              avaliacao_doador: {
                nota: 5,
                total_avaliacoes: 1,
              },
              foto: '',
              id_usuario: 1,
              id_categoria: 4,
            },
            id_reserva: 1,
            id_usuario_avaliado: 1,
            nomeUsuario: 'Usuário de teste',
          })
        }
        style={styles.botao}
        contentStyle={{ minHeight: 52 }}
      >
        Testar confirmação de entrega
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
    backgroundColor: '#FFFDFC',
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