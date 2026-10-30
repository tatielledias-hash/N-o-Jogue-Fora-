
import React, { useState } from 'react';

import {
    ScrollView,
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Image,
    Alert,
    ActivityIndicator,
    Platform,
} from 'react-native';

import { itemMock, usuarioMock } from '../mocks/resgatesMock';

export default function ConfirmarResgateScreen({
    route,
    navigation,
    token,
    usuarioLogado,
}: any) {

    const { ehGratuito = false, item } = route.params || {};

    // Utiliza o item recebido pela navegação.
    // O itemMock fica apenas como alternativa para o teste visual.
    const itemSelecionado = item || itemMock;

    const [carregando, setCarregando] = useState(false);

    function mostrarMensagem(titulo: string, mensagem: string) {
        if (Platform.OS === 'web') {
            window.alert(`${titulo}\n\n${mensagem}`);
        } else {
            Alert.alert(titulo, mensagem);
        }
    }

    async function confirmarResgate() {

        if (carregando) return;

        // Verifica se existe usuário autenticado.
        if (!usuarioLogado?.id_usuario) {
            mostrarMensagem(
                'Erro',
                'Não foi possível identificar o usuário logado. Faça login novamente.'
            );
            return;
        }

        // Verifica se existe um item selecionado.
        if (!itemSelecionado?.id_item) {
            mostrarMensagem(
                'Erro',
                'Não foi possível identificar o item selecionado.'
            );
            return;
        }

        try {
            setCarregando(true);

            const dadosResgate = {
                id_usuario: usuarioLogado.id_usuario,
                id_item: itemSelecionado.id_item,
                fichas_utilizadas: ehGratuito ? 0 : 1,
            };

            const resposta = await fetch(
                'http://localhost:3000/resgates',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(token
                            ? { Authorization: `Bearer ${token}` }
                            : {}),
                    },
                    body: JSON.stringify(dadosResgate),
                }
            );

            const resultado = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    resultado.message ||
                    resultado.mensagem ||
                    'Não foi possível criar a reserva.'
                );
            }

            // Recupera o ID da reserva criada.
            const reservaCriada = resultado.dados;

            mostrarMensagem(
                'Resgate solicitado!',
                'Sua solicitação foi registrada com sucesso. Aguarde a confirmação da retirada.'
            );

            // Retorna para a tela inicial.
            navigation.navigate('Inicio');

        } catch (erro: any) {

            console.error('Erro ao confirmar resgate:', erro);

            mostrarMensagem(
                'Erro ao solicitar resgate',
                erro.message || 'Não foi possível conectar ao servidor.'
            );

        } finally {
            setCarregando(false);
        }
    }

    return (
        <ScrollView
            style={styles.container}
            showsVerticalScrollIndicator={false}
        >

            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.botaoVoltar}
                    onPress={() => navigation.goBack()}
                    disabled={carregando}
                >
                    <Text style={styles.setaVoltar}>‹</Text>
                    <Text style={styles.textoVoltar}>Voltar</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.conteudo}>
                <Text style={styles.titulo}>Confirmar resgate</Text>
                <Text style={styles.subtitulo}>
                    Você está prestes a solicitar:
                </Text>
            </View>

            <View style={styles.box}>
                <View style={styles.textosBox}>
                    <Text style={styles.tituloItem}>
                        {itemSelecionado.titulo}
                    </Text>

                    <Text style={styles.categoriaItem}>
                        Categoria: {itemSelecionado.categoria_nome}
                    </Text>
                </View>

                <Image
                    source={{ uri: itemSelecionado.foto }}
                    style={styles.imagemItem}
                />
            </View>

            <View style={ehGratuito ? styles.badgeGratuito : styles.badgePago}>
                <Text
                    style={
                        ehGratuito
                            ? styles.textoBadgeGratuito
                            : styles.textoBadgePago
                    }
                >
                    {ehGratuito
                        ? 'Resgate Gratuito'
                        : '1 Ficha de Resgate'}
                </Text>
            </View>

            <View style={styles.linhaDivisoria} />

            <Text style={styles.textoSaldoRotulo}>
                Seu saldo atual é de:
            </Text>

            <Text style={styles.textoSaldoValor}>
                {usuarioMock.fichas_saldo}{' '}
                {usuarioMock.fichas_saldo === 1 ? 'ficha' : 'fichas'}
            </Text>

            <View style={styles.containerBotoes}>

                <TouchableOpacity
                    style={[
                        styles.botaoConfirmar,
                        carregando && styles.botaoDesabilitado,
                    ]}
                    onPress={confirmarResgate}
                    disabled={carregando}
                >
                    {carregando ? (
                        <ActivityIndicator color="#FFFDFC" />
                    ) : (
                        <Text style={styles.textoBotaoConfirmar}>
                            Confirmar resgate
                        </Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.botaoCancelar}
                    onPress={() => navigation.goBack()}
                    disabled={carregando}
                >
                    <Text style={styles.textoBotaoCancelar}>
                        Cancelar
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
    header: {
        paddingTop: 5,
        paddingHorizontal: 20,
        paddingBottom: 10,
    },
    botaoVoltar: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
    },
    setaVoltar: {
        color: '#69445D',
        fontSize: 28,
        fontWeight: '500',
        marginRight: 4,
        lineHeight: 28,
    },
    textoVoltar: {
        color: '#69445D',
        fontSize: 13,
        fontWeight: '500',
        marginTop: 5,
    },
    conteudo: {
        paddingHorizontal: 24,
        alignItems: 'center',
        marginTop: 20,
    },
    titulo: {
        color: '#69445D',
        fontWeight: '700',
        fontSize: 24,
        textAlign: 'center',
    },
    subtitulo: {
        color: '#333333',
        fontSize: 15,
        textAlign: 'center',
        marginBottom: 24,
    },
    box: {
        backgroundColor: 'rgba(243, 168, 131, 0.1)',
        padding: 16,
        borderRadius: 12,
        borderColor: '#F3A883',
        borderWidth: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginHorizontal: 20,
        marginBottom: 30,
    },
    textosBox: {
        flex: 1,
        marginRight: 12,
    },
    tituloItem: {
        color: '#69445D',
        fontSize: 18,
        fontWeight: 'bold',
    },
    categoriaItem: {
        color: '#333333',
        fontSize: 14,
    },
    imagemItem: {
        width: 60,
        height: 60,
        borderRadius: 8,
        backgroundColor: '#D9D9D9',
    },
    badgeGratuito: {
        backgroundColor: 'rgba(142, 125, 190, 0.1)',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#8E7DBE',
        alignSelf: 'center',
        marginBottom: 30,
    },
    textoBadgeGratuito: {
        color: '#8E7DBE',
        fontSize: 12,
        fontWeight: '700',
        textAlign: 'center',
    },
    badgePago: {
        backgroundColor: 'rgba(255, 107, 90, 0.1)',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#FF6B5A',
        alignSelf: 'center',
        marginBottom: 30,
    },
    textoBadgePago: {
        color: '#FF6B5A',
        fontSize: 12,
        fontWeight: '700',
    },
    linhaDivisoria: {
        height: 1,
        backgroundColor: '#E8E2E5',
        marginHorizontal: 20,
        marginBottom: 30,
    },
    textoSaldoRotulo: {
        fontSize: 15,
        color: '#333333',
        textAlign: 'center',
    },
    textoSaldoValor: {
        fontSize: 24,
        fontWeight: '700',
        color: '#FF6B5A',
        textAlign: 'center',
        marginBottom: 50,
    },
    containerBotoes: {
        width: '100%',
        paddingHorizontal: 24,
        marginBottom: 40,
    },
    botaoConfirmar: {
        backgroundColor: '#69445D',
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
        minHeight: 48,
    },
    botaoDesabilitado: {
        opacity: 0.7,
    },
    textoBotaoConfirmar: {
        color: '#FFFDFC',
        fontSize: 16,
        fontWeight: '600',
    },
    botaoCancelar: {
        backgroundColor: 'transparent',
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#CCCCCC',
    },
    textoBotaoCancelar: {
        color: '#333333',
        fontSize: 16,
        fontWeight: '600',
    },
});
