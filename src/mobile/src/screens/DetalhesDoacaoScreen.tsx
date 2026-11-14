import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, ImageBackground } from 'react-native';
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

    const dataPub = itemAtual.data_publicacao || itemAtual.data_disponibilizacao?.split('T')[0].split('-').reverse().join('/');
    const ehGratuito = verificarResgateGratuito(dataPub);
    const temUrgencia = verificarUrgencia(itemAtual.data_validade);
    const nomeCategoria = itemAtual.categoria?.nome || itemAtual.categoria_nome || 'Categoria';
    const [avaliacaoDoador, setAvaliacaoDoador] = useState<{ nota: number; total_avaliacoes: number } | null>(null);

    useEffect(() => {
        async function buscarAvaliacaoDoador() {
            if (!token || !itemAtual.id_usuario) return;
            try {
                const resposta = await fetch(`${API_BASE_URL}/avaliacoes/usuario/${itemAtual.id_usuario}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (!resposta.ok) return;
                const lista = await resposta.json();
                if (!Array.isArray(lista) || lista.length === 0) return;
                const soma = lista.reduce((acc: number, a: any) => acc + Number(a.nota), 0);
                setAvaliacaoDoador({
                    nota: Math.round((soma / lista.length) * 10) / 10,
                    total_avaliacoes: lista.length,
                });
            } catch (e) { }
        }
        buscarAvaliacaoDoador();
    }, [token, itemAtual.id_usuario]);

    const distanciaCalculada = itemAtual.distancia_estimada || (itemAtual.localizacao && itemAtual.localizacao.distancia !== undefined ? `${itemAtual.localizacao.distancia} km` : null);
    const distanciaEstimada = distanciaCalculada || 'Próximo a você';

    const fotoItem = itemAtual.foto || 'https://via.placeholder.com/300';
    const dataValidadeFormatada = formatarDataExibicao(itemAtual.data_validade);

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <ImageBackground source={{ uri: fotoItem }} style={styles.imagem}>
                <View style={styles.sombraTopo}>
                    <TouchableOpacity style={styles.botaoVoltar} onPress={() => navigation.goBack()}>
                        <Text style={styles.setaVoltar}>‹</Text>
                        <Text style={styles.textoVoltar}>Voltar</Text>
                    </TouchableOpacity>
                </View>
            </ImageBackground>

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
                        <Text style={ehGratuito ? styles.textoBadgeGratuito : styles.textoBadgePago}>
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
                    <Text style={styles.textoCaixa}>{itemAtual.descricao || 'Sem descrição informada.'}</Text>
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

                <TouchableOpacity
                    style={styles.botao}
                    onPress={() =>
                        navigation.navigate('ConfirmarResgate', {
                            ehGratuito,
                            item: itemAtual,
                        })
                    }>
                    <Text style={styles.textoBotao}>Solicitar resgate</Text>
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
    imagem: {
        width: '100%',
        height: 260,
        backgroundColor: '#EAEAEA',
    },
    sombraTopo: {
        paddingTop: 4,
        paddingHorizontal: 16,
        paddingBottom: 10,
        backgroundColor: '#69445D',
    },
    botaoVoltar: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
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
        fontSize: 13,
        fontWeight: '500',
        marginTop: 5,
    },
    conteudo: {
        padding: 24,
        backgroundColor: '#FFFDFC',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        marginTop: -24,
    },
    linhaCabecalho: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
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
        marginBottom: 20,
    },
    containerBadges: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 18,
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
        fontSize: 14,
        fontWeight: '600',
        color: '#69445D',
        marginTop: 8,
        marginBottom: 6,
    },
    caixa: {
        backgroundColor: '#F7F5F6',
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E8E2E5',
        marginBottom: 12,
    },
    textoCaixa: {
        fontSize: 14,
        color: '#333333',
        lineHeight: 20,
    },
    avaliacao: {
        fontSize: 14,
        fontWeight: '500',
        color: '#69445D',
        marginTop: 4,
        marginBottom: 20,
    },
    botao: {
        backgroundColor: '#69445D',
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10,
        marginBottom: 30,
    },
    textoBotao: {
        color: '#FFFDFC',
        fontSize: 16,
        fontWeight: '600',
    },
});