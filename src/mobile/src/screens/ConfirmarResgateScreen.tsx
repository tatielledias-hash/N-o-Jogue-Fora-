import React, { useEffect, useState } from 'react';
import {
    ScrollView,
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Image,
    ActivityIndicator,
    Modal,
} from 'react-native';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

export default function ConfirmarResgateScreen({
    route,
    navigation,
    token,
}: any) {
    const { ehGratuito = false, item } = route.params || {};
    const itemSelecionado = item || {};

    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState('');
    const [saldoFichas, setSaldoFichas] = useState(0);
    const [nomeDoador, setNomeDoador] = useState('Doador');
    const [modalVisivel, setModalVisivel] = useState(false);

    useEffect(() => {
        async function buscarDadosUsuario() {
            if (!token || !itemSelecionado?.id_usuario) return;
            try {
                const respostaUsuario = await fetch(`${API_BASE_URL}/usuarios/me`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                if (respostaUsuario.ok) {
                    const dadosUsuario = await respostaUsuario.json();
                    if (dadosUsuario?.saldo_fichas !== undefined) {
                        setSaldoFichas(dadosUsuario.saldo_fichas);
                    }
                }

                const respostaDoador = await fetch(`${API_BASE_URL}/usuarios/${itemSelecionado.id_usuario}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                if (respostaDoador.ok) {
                    const dadosDoador = await respostaDoador.json();
                    if (dadosDoador?.nome) {
                        setNomeDoador(dadosDoador.nome);
                    }
                }
            } catch (e) {
            }
        }
        buscarDadosUsuario();
    }, [token, itemSelecionado]);

    async function confirmarResgate() {
        if (carregando) return;

        if (!token) {
            setErro('Sua sessão expirou. Faça login novamente.');
            return;
        }

        if (!itemSelecionado?.id_item) {
            setErro('Não foi possível identificar o item selecionado.');
            return;
        }

        if (!ehGratuito && saldoFichas < 1) {
            setModalVisivel(true);
            return;
        }

        setCarregando(true);
        setErro('');

        try {
            const resposta = await fetch(`${API_BASE_URL}/resgates`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    id_item: itemSelecionado.id_item,
                    fichas_utilizadas: ehGratuito ? 0 : 1,
                }),
            });

            const resultado = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    typeof resultado.message === 'string'
                        ? resultado.message
                        : 'Não foi possível criar a reserva.'
                );
            }

            const reserva = resultado.dados;

            if (!reserva?.id_reserva || !reserva?.qr_code) {
                throw new Error('O servidor não retornou os dados do QR Code.');
            }

            navigation.navigate('GeradorQRCode', {
                itemNome: itemSelecionado.titulo,
                doador: nomeDoador,
                codigo: reserva.qr_code,
                reservaId: String(reserva.id_reserva),
            });

        } catch (erroRequisicao: unknown) {
            setErro(
                erroRequisicao instanceof TypeError
                    ? 'Não foi possível conectar ao servidor.'
                    : erroRequisicao instanceof Error
                        ? erroRequisicao.message
                        : 'Ocorreu um erro ao criar a reserva.'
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
                <Text style={styles.subtitulo}>
                    Você está prestes a solicitar:
                </Text>
            </View>

            <View style={styles.box}>
                <View style={styles.textosBox}>
                    <Text style={styles.tituloItem}>
                        {itemSelecionado.titulo || 'Item sem título'}
                    </Text>

                    <Text style={styles.categoriaItem}>
                        Categoria: {itemSelecionado.categoria?.nome || itemSelecionado.categoria_nome || 'Geral'}
                    </Text>
                </View>

                {itemSelecionado.foto ? (
                    <Image
                        source={{ uri: itemSelecionado.foto }}
                        style={styles.imagemItem}
                    />
                ) : null}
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
                {saldoFichas}{' '}
                {saldoFichas === 1 ? 'ficha' : 'fichas'}
            </Text>

            <View style={styles.containerBotoes}>
                {erro ? (
                    <Text style={styles.textoErro}>{erro}</Text>
                ) : null}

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
            <Modal
                transparent={true}
                visible={modalVisivel}
                animationType="fade"
                onRequestClose={() => setModalVisivel(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <Text style={styles.modalTitulo}>Sem fichas suficientes</Text>
                        <Text style={styles.modalTexto}>
                            Você não possui fichas suficientes para realizar este resgate. Conquiste fichas doando itens ou aguarde.
                        </Text>
                        <TouchableOpacity
                            style={styles.modalBotaoOk}
                            onPress={() => setModalVisivel(false)}
                        >
                            <Text style={styles.modalTextoBotaoOk}>OK</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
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
    textoErro: {
        color: '#B3261E',
        textAlign: 'center',
        marginBottom: 12,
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
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    modalContainer: {
        backgroundColor: '#FFFDFC',
        borderRadius: 16,
        padding: 24,
        width: '100%',
        maxWidth: 340,
        alignItems: 'center',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },
    modalTitulo: {
        fontSize: 20,
        fontWeight: '700',
        color: '#69445D',
        marginBottom: 12,
        textAlign: 'center',
    },
    modalTexto: {
        fontSize: 15,
        color: '#333333',
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 22,
    },
    modalBotaoOk: {
        backgroundColor: '#69445D',
        borderRadius: 10,
        paddingVertical: 12,
        paddingHorizontal: 32,
        width: '100%',
        alignItems: 'center',
    },
    modalTextoBotaoOk: {
        color: '#FFFDFC',
        fontSize: 16,
        fontWeight: '600',
    },
});