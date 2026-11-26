import React, { useEffect, useState } from 'react';
import {
    ScrollView,
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ImageBackground,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { itemMock } from '../mocks/resgatesMock';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

const renderizarEstrelas = (nota: number) => {
    const estrelasCheias = Math.round(nota);
    const estrelasVazias = 5 - estrelasCheias;
    return '★'.repeat(estrelasCheias) + '☆'.repeat(estrelasVazias);
};

const formatarDataExibicao = (dataStr?: string) => {
    if (!dataStr) return '';
    if (dataStr.includes('T')) {
        const partesData = dataStr.split('T')[0].split('-');
        if (partesData.length === 3) {
            return `${partesData[2]}/${partesData[1]}/${partesData[0]}`;
        }
    }
    return dataStr;
};

const verificarUrgencia = (dataValidade?: string) => {
    if (!dataValidade) return false;
    let ano: number, mes: number, dia: number;
    if (dataValidade.includes('T')) {
        const [dataParte] = dataValidade.split('T');
        const partes = dataParte.split('-');
        if (partes.length !== 3) return false;
        ano = parseInt(partes[0], 10);
        mes = parseInt(partes[1], 10) - 1;
        dia = parseInt(partes[2], 10);
    } else {
        const partes = dataValidade.split('/');
        if (partes.length !== 3) return false;
        dia = parseInt(partes[0], 10);
        mes = parseInt(partes[1], 10) - 1;
        ano = parseInt(partes[2], 10);
    }
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const validade = new Date(ano, mes, dia);
    const diferencaEmMs = validade.getTime() - hoje.getTime();
    const diferencaEmDias = Math.ceil(diferencaEmMs / (1000 * 3600 * 24));
    return diferencaEmDias >= 0 && diferencaEmDias <= 3;
};

const verificarResgateGratuito = (dataPublicacao?: string) => {
    if (!dataPublicacao) return false;
    let ano: number, mes: number, dia: number;
    if (dataPublicacao.includes('T')) {
        const [dataParte] = dataPublicacao.split('T');
        const partes = dataParte.split('-');
        if (partes.length !== 3) return false;
        ano = parseInt(partes[0], 10);
        mes = parseInt(partes[1], 10) - 1;
        dia = parseInt(partes[2], 10);
    } else {
        const partes = dataPublicacao.split('/');
        if (partes.length !== 3) return false;
        dia = parseInt(partes[0], 10);
        mes = parseInt(partes[1], 10) - 1;
        ano = parseInt(partes[2], 10);
    }
    const publicacao = new Date(ano, mes, dia);
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    publicacao.setHours(0, 0, 0, 0);
    const diferencaEmMs = hoje.getTime() - publicacao.getTime();
    const diferencaEmHoras = diferencaEmMs / (1000 * 3600);
    return diferencaEmHoras >= 48;
};

export default function DetalhesDoacaoScreen({ route, navigation, token }: any) {
    const itemRecebido = route.params?.item;
    const itemAtual = itemRecebido || itemMock;

    const dataPub =
        itemAtual.data_publicacao ||
        itemAtual.data_disponibilizacao?.split('T')[0].split('-').reverse().join('/');
    const ehGratuito = verificarResgateGratuito(dataPub);
    const temUrgencia = verificarUrgencia(itemAtual.data_validade);
    const nomeCategoria = itemAtual.categoria?.nome || itemAtual.categoria_nome || 'Categoria';

    const [avaliacaoDoador, setAvaliacaoDoador] = useState<{
        nota: number;
        total_avaliacoes: number;
    } | null>(null);
    const [idUsuarioLogado, setIdUsuarioLogado] = useState<number | null>(null);

    useEffect(() => {
        let ativo = true;

        async function buscarUsuarioLogado() {
            if (!token) return;
            try {
                const resposta = await fetch(`${API_BASE_URL}/usuarios/me`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (!resposta.ok) return;
                const dados = await resposta.json();
                const id =
                    dados?.id_usuario ??
                    dados?.id ??
                    dados?.usuario?.id_usuario ??
                    dados?.usuario?.id;
                if (ativo && id !== undefined && id !== null) {
                    setIdUsuarioLogado(Number(id));
                }
            } catch {
            }
        }

        async function buscarAvaliacaoDoador() {
            const idDoador = itemAtual.id_usuario ?? itemAtual.doador?.id_usuario;
            if (!token || !idDoador) return;
            try {
                const resposta = await fetch(
                    `${API_BASE_URL}/avaliacoes/usuario/${idDoador}`,
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    },
                );
                if (!resposta.ok) return;
                const lista = await resposta.json();
                if (!Array.isArray(lista) || lista.length === 0) return;
                const soma = lista.reduce((acc: number, a: any) => acc + Number(a.nota), 0);
                if (ativo) {
                    setAvaliacaoDoador({
                        nota: Math.round((soma / lista.length) * 10) / 10,
                        total_avaliacoes: lista.length,
                    });
                }
            } catch {
            }
        }

        void buscarUsuarioLogado();
        void buscarAvaliacaoDoador();

        return () => {
            ativo = false;
        };
    }, [token, itemAtual.id_usuario, itemAtual.doador?.id_usuario]);

    const idProprietario = itemAtual.id_usuario ?? itemAtual.doador?.id_usuario;
    const ehProprietario =
        idUsuarioLogado !== null &&
        idProprietario !== undefined &&
        idProprietario !== null &&
        Number(idUsuarioLogado) === Number(idProprietario);

    const distanciaCalculada =
        itemAtual.distancia_estimada ||
        (itemAtual.localizacao && itemAtual.localizacao.distancia !== undefined
            ? `${itemAtual.localizacao.distancia} km`
            : null);
    const distanciaEstimada = distanciaCalculada || 'Próximo a você';

    const dataValidadeFormatada = formatarDataExibicao(itemAtual.data_validade);

    return (
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
            <View style={styles.barraTopo}>
                <TouchableOpacity
                    style={styles.botaoVoltar}
                    onPress={() => navigation.goBack()}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 12 }}
                >
                    <Text style={styles.setaVoltar}>‹</Text>
                    <Text style={styles.textoVoltar}>Voltar</Text>
                </TouchableOpacity>
            </View>

            <ScrollView
                style={styles.container}
                contentContainerStyle={styles.scrollConteudo}
                showsVerticalScrollIndicator={false}
            >
                {itemAtual.foto ? (
                    <ImageBackground source={{ uri: itemAtual.foto }} style={styles.imagem} />
                ) : (
                    <View style={styles.imagemSemFoto}>
                        <Text style={styles.textoSemFoto}>Sem foto cadastrada</Text>
                    </View>
                )}

                <View style={styles.conteudo}>
                    <View style={styles.linhaCabecalho}>
                        <Text style={styles.categoria}>{nomeCategoria}</Text>
                        <Text style={styles.publicadoEm}>
                            Publicado em {dataPub || 'Recentemente'}
                        </Text>
                    </View>

                    <Text style={styles.titulo}>{itemAtual.titulo}</Text>

                    <View style={styles.containerBadges}>
                        <View style={ehGratuito ? styles.badgeGratuito : styles.badgePago}>
                            <Text
                                style={
                                    ehGratuito ? styles.textoBadgeGratuito : styles.textoBadgePago
                                }
                            >
                                {ehGratuito ? 'Resgate Gratuito' : '1 Ficha de Resgate'}
                            </Text>
                        </View>

                        {temUrgencia && (
                            <View style={styles.badgeUrgencia}>
                                <Text style={styles.textoBadgeUrgencia}>⚠️ Vencimento próximo</Text>
                            </View>
                        )}
                    </View>

                    <Text style={styles.label}>Descrição:</Text>
                    <View style={styles.caixa}>
                        <Text style={styles.textoCaixa}>
                            {itemAtual.descricao || 'Sem descrição informada.'}
                        </Text>
                    </View>

                    {itemAtual.data_validade ? (
                        <>
                            <Text style={styles.label}>Validade:</Text>
                            <View style={styles.caixa}>
                                <Text style={styles.textoCaixa}>{dataValidadeFormatada}</Text>
                            </View>
                        </>
                    ) : null}

                    <Text style={styles.label}>Distância estimada:</Text>
                    <View style={styles.caixa}>
                        <Text style={styles.textoCaixa}>{distanciaEstimada}</Text>
                    </View>

                    <Text style={styles.label}>Avaliação do doador:</Text>
                    <Text style={styles.avaliacao}>
                        {avaliacaoDoador
                            ? `${renderizarEstrelas(avaliacaoDoador.nota)} ${avaliacaoDoador.nota} (${avaliacaoDoador.total_avaliacoes} ${avaliacaoDoador.total_avaliacoes === 1 ? 'avaliação' : 'avaliações'})`
                            : 'Sem avaliações ainda'}
                    </Text>

                    {ehProprietario ? (
                        <View style={styles.acoesProprietario}>
                            <TouchableOpacity
                                style={styles.botao}
                                onPress={() =>
                                    navigation.navigate('EditarDoacao', {
                                        id_item: itemAtual.id_item,
                                    })
                                }
                            >
                                <Text style={styles.textoBotao}>Editar anúncio</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View style={styles.acoesSolicitante}>
                            <TouchableOpacity
                                style={styles.botao}
                                onPress={() =>
                                    navigation.navigate('ConfirmarResgate', {
                                        ehGratuito,
                                        item: itemAtual,
                                    })
                                }
                            >
                                <Text style={styles.textoBotao}>Solicitar resgate</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#69445D',
    },
    barraTopo: {
        paddingTop: 6,
        paddingHorizontal: 16,
        paddingBottom: 10,
        backgroundColor: '#69445D',
    },
    botaoVoltar: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        minHeight: 36,
    },
    setaVoltar: {
        color: '#FFFFFF',
        fontSize: 28,
        fontWeight: '500',
        marginRight: 4,
        lineHeight: 28,
    },
    textoVoltar: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
        marginTop: 2,
    },
    container: {
        flex: 1,
        backgroundColor: '#FFFDFC',
    },
    scrollConteudo: {
        flexGrow: 1,
        paddingBottom: 32,
        backgroundColor: '#FFFDFC',
    },
    imagem: {
        width: '100%',
        height: 240,
        backgroundColor: '#EAEAEA',
    },
    imagemSemFoto: {
        width: '100%',
        height: 200,
        backgroundColor: '#F2EDF0',
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: 24,
    },
    textoSemFoto: {
        color: '#69445D',
        fontSize: 14,
        fontWeight: '600',
    },
    conteudo: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: 12,
        backgroundColor: '#FFFDFC',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        marginTop: -24,
    },
    linhaCabecalho: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 8,
    },
    categoria: {
        color: '#FF6B5A',
        fontWeight: '700',
        fontSize: 12,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    publicadoEm: {
        color: '#888888',
        fontSize: 12,
    },
    titulo: {
        color: '#69445D',
        fontWeight: '700',
        fontSize: 22,
        marginBottom: 16,
    },
    containerBadges: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 20,
    },
    badgeGratuito: {
        backgroundColor: 'rgba(142, 125, 190, 0.1)',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#8E7DBE',
    },
    textoBadgeGratuito: {
        color: '#8E7DBE',
        fontSize: 12,
        fontWeight: '700',
    },
    badgePago: {
        backgroundColor: 'rgba(255, 107, 90, 0.1)',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#FF6B5A',
    },
    textoBadgePago: {
        color: '#FF6B5A',
        fontSize: 12,
        fontWeight: '700',
    },
    badgeUrgencia: {
        backgroundColor: 'rgba(255, 107, 90, 0.1)',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#FF6B5A',
    },
    textoBadgeUrgencia: {
        color: '#FF6B5A',
        fontSize: 12,
        fontWeight: '700',
    },
    label: {
        fontSize: 12,
        fontWeight: '700',
        color: '#94758B',
        textTransform: 'uppercase',
        letterSpacing: 0.4,
        marginTop: 14,
        marginBottom: 4,
    },
    caixa: {
        backgroundColor: 'transparent',
        paddingVertical: 6,
        paddingHorizontal: 0,
        borderBottomWidth: 1,
        borderBottomColor: '#EEE5EB',
        marginBottom: 6,
    },
    textoCaixa: {
        fontSize: 15,
        color: '#352B31',
        lineHeight: 22,
    },
    avaliacao: {
        fontSize: 15,
        fontWeight: '600',
        color: '#69445D',
        marginTop: 4,
        marginBottom: 24,
    },
    acoesProprietario: {
        gap: 10,
        marginTop: 8,
    },
    acoesSolicitante: {
        marginTop: 8,
    },
    botao: {
        backgroundColor: '#69445D',
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    textoBotao: {
        color: '#FFFDFC',
        fontSize: 16,
        fontWeight: '600',
    },
    botaoSecundario: {
        borderWidth: 1,
        borderColor: '#69445D',
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FFFDFC',
    },
    textoBotaoSecundario: {
        color: '#69445D',
        fontSize: 16,
        fontWeight: '600',
    },
});