import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { cores } from '../theme/tema';

export default function SobreScreen() {
    return (
        <View style={styles.container}>
            <View style={styles.detalhe} />

            <Text variant="headlineSmall" style={styles.titulo}>
                Compartilhar faz a diferença
            </Text>

            <Text variant="bodyLarge" style={styles.texto}>
                Um aplicativo para doar alimentos e objetos,
                reduzir o desperdício e ajudar outras pessoas.
            </Text>

            <View style={styles.destaque}>
                <Text variant="titleMedium" style={styles.titulo}>
                    Dê um novo destino ao que você não usa.
                </Text>

                <Text variant="bodyMedium" style={styles.texto}>
                    Juntos, podemos construir uma comunidade
                    mais solidária.
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 24,
        gap: 24,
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
        gap: 12,
    },
});