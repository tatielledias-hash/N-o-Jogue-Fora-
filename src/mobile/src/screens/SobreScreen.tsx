import React from 'react';
import { StyleSheet, View, FlatList } from 'react-native';
import { Text, Card } from 'react-native-paper';
import { cores } from '../theme/tema';

export default function MinhasSolicitacoesScreen() {
    const solicitacoes = [
        { id: '1', titulo: 'Mesa de Jardim', status: 'Pendente', data: '16/11/2026' },
    ];

    return (
        <View style={styles.container}>
            <Text variant="headlineSmall" style={styles.header}>Minhas Solicitações</Text>
            <FlatList
                data={solicitacoes}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <Card style={styles.card}>
                        <Card.Content>
                            <Text variant="titleMedium" style={styles.titulo}>{item.titulo}</Text>
                            <Text variant="bodyMedium" style={styles.status}>Status: {item.status}</Text>
                            <Text variant="bodySmall" style={styles.data}>Data: {item.data}</Text>
                        </Card.Content>
                    </Card>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5', paddingTop: 60 },
    header: { fontWeight: 'bold', marginBottom: 20, color: cores.roxo, textAlign: 'center' },
    card: { backgroundColor: '#fff', marginBottom: 15, borderRadius: 12 },
    titulo: { fontWeight: 'bold', color: cores.roxo },
    status: { color: '#666', marginTop: 4 },
    data: { color: '#999', marginTop: 4 },
});