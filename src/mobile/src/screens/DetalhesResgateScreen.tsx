import React, { useCallback, useState } from 'react';
import {
    ScrollView,
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Image,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Rotas } from '../navigation/AppNavigator';
import { useFocusEffect } from '@react-navigation/native';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

type Props = NativeStackScreenProps<Rotas, 'DetalhesResgate'> & {
    token?: string;
};

function decodeJwtPayload(token?: string): Record<string, any> | null {
    if (!token) return null;
    try {
        const partes = token.split('.');
        if (partes.length < 2) return null;
        const base64 = partes[1].replace(/-/g, '+').replace(/_/g, '/');
        const json = decodeURIComponent(
            atob(base64)
                .split('')
                .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
                .join('')
        );
        return JSON.parse(json);
    } catch {
        return null;
    }
}

function parseIdPositivo(valor: any): number | null {
    if (valor === undefined || valor === null || valor === '') return null;
    const numero = Number(valor);
    return Number.isFinite(numero) && numero > 0 ? numero : null;
}

function extrairFlagJaAvaliou(dados: any): boolean {
    if (!dados || typeof dados !== 'object') return false;
    const fonte =
        dados?.dados && typeof dados.dados === 'object' ? dados.dados : dados;

    const candidatos = [
        fonte?.ja_avaliou,
        fonte?.jaAvaliou,
        fonte?.avaliado,
        fonte?.avaliacao_realizada,
        fonte?.avaliacaoRealizada,
        fonte?.ja_avaliado,
        fonte?.jaAvaliado,
    ];

    return candidatos.some((v) => v === true || v === 1 || v === 'true');
}

function formatarStatus(status?: string) {
    if (!status || status === 'PENDENTE') return 'Aguardando retirada';
    if (status === 'CONCLUIDO' || status === 'CONCLUIDA') return 'Entrega concluída';
    if (status === 'CANCELADO' || status === 'CANCELADA') return 'Resgate cancelado';
    return status;
}

function formatarDataHorario(valor?: string) {
    if (!valor) return 'A combinar';
    const data = new Date(valor);
    if (Number.isNaN(data.getTime())) return 'A combinar';

    const hoje = new Date();
    const ehHoje =
        data.getDate() === hoje.getDate() &&
        data.getMonth() === hoje.getMonth() &&
        data.getFullYear() === hoje.getFullYear();

    const dia = data.toLocaleDateString('pt-BR');
    const hora = data.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
    });

    return `${ehHoje ? 'Hoje, ' : ''}${dia}\n${hora}`;
}

export default function DetalhesResgateScreen({ route, navigation, token }: Props) {
    const { id_reserva, nomeUsuario, id_usuario_avaliado } = route.params || {};

    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [resgate, setResgate] = useState<any>(null);
    const [item, setItem] = useState<any>(null);
    const [jaAvaliouResgate, setJaAvaliouResgate] = useState(false);

    useFocusEffect(
        useCallback(() => {
            let ativo = true;

            async function buscarDetalhesResgate() {
                if (!id_reserva) {
                    if (ativo) {
                        setErro('ID do resgate não informado.');
                        setCarregando(false);
                    }
                    return;
                }

                const headers: Record<string, string> = token
                    ? { Authorization: `Bearer ${token}` }
                    : {};

                try {
                    setCarregando(true);
                    setErro('');
                    setJaAvaliouResgate(false);

                    const respostaReserva = await fetch(
                        `${API_BASE_URL}/resgates/${id_reserva}`,
                        { headers }
                    );

                    if (!respostaReserva.ok) {
                        throw new Error('Não foi possível carregar os detalhes do resgate.');
                    }

                    const dadosReservaRaw = await respostaReserva.json();
                    if (!ativo) return;

                    const dadosReserva =
                        dadosReservaRaw?.dados && typeof dadosReservaRaw.dados === 'object'
                            ? dadosReservaRaw.dados
                            : dadosReservaRaw;

                    setResgate(dadosReserva);

                    let itemCarregado: any = null;
                    if (dadosReserva?.id_item) {
                        const respostaItem = await fetch(
                            `${API_BASE_URL}/itens/${dadosReserva.id_item}`,
                            { headers }
                        );

                        if (respostaItem.ok && ativo) {
                            const dadosItemRaw = await respostaItem.json();
                            itemCarregado =
                                dadosItemRaw?.dados && typeof dadosItemRaw.dados === 'object'
                                    ? dadosItemRaw.dados
                                    : dadosItemRaw;
                            setItem(itemCarregado);
                        }
                    }

                    let avaliado =
                        extrairFlagJaAvaliou(dadosReservaRaw) ||
                        extrairFlagJaAvaliou(dadosReserva);

                    if (!avaliado && token) {
                        const payloadJwt = decodeJwtPayload(token);
                        const idUsuarioLogado =
                            parseIdPositivo(payloadJwt?.id_usuario) ??
                            parseIdPositivo(payloadJwt?.sub) ??
                            parseIdPositivo(payloadJwt?.id);

                        const idAlvoResolvido =
                            parseIdPositivo(dadosReserva?.id_usuario_avaliado) ??
                            parseIdPositivo(dadosReserva?.idUsuarioAvaliado) ??
                            parseIdPositivo(id_usuario_avaliado) ??
                            (dadosReserva?.eh_resgatante
                                ? parseIdPositivo(itemCarregado?.id_usuario) ??
                                  parseIdPositivo(dadosReserva?.id_doador)
                                : parseIdPositivo(dadosReserva?.id_usuario_resgatante) ??
                                  parseIdPositivo(dadosReserva?.id_usuario));

                        if (idAlvoResolvido) {
                            try {
                                const respAvaliacoes = await fetch(
                                    `${API_BASE_URL}/avaliacoes/usuario/${idAlvoResolvido}`,
                                    { headers }
                                );
                                if (respAvaliacoes.ok && ativo) {
                                    const listaAvaliacoes = await respAvaliacoes.json();
                                    const avaliacoesArray = Array.isArray(listaAvaliacoes)
                                        ? listaAvaliacoes
                                        : Array.isArray(listaAvaliacoes?.dados)
                                          ? listaAvaliacoes.dados
                                          : [];

                                    const idReservaNum = Number(id_reserva);
                                    avaliado = avaliacoesArray.some((av: any) => {
                                        const mesmaReserva =
                                            Number(av?.id_reserva ?? av?.idReserva) ===
                                            idReservaNum;
                                        if (!mesmaReserva) return false;
                                        if (!idUsuarioLogado) return true;
                                        return (
                                            Number(
                                                av?.id_usuario_avaliador ??
                                                    av?.idUsuarioAvaliador
                                            ) === idUsuarioLogado
                                        );
                                    });
                                }
                            } catch {}
                        }
                    }

                    if (ativo) {
                        setJaAvaliouResgate(avaliado);
                    }
                } catch (err: unknown) {
                    if (ativo) {
                        setErro(
                            err instanceof Error
                                ? err.message
                                : 'Não foi possível conectar ao servidor.'
                        );
                    }
                } finally {
                    if (ativo) setCarregando(false);
                }
            }

            void buscarDetalhesResgate();

            return () => {
                ativo = false;
            };
        }, [id_reserva, token, id_usuario_avaliado])
    );

    const statusNormalizado = resgate?.status?.trim().toUpperCase();
    const pendente = statusNormalizado === 'PENDENTE';
    const concluido =
        statusNormalizado === 'CONCLUIDO' || statusNormalizado === 'CONCLUIDA';
    const distancia = item?.distancia_estimada || item?.distancia;
    const pontoRetirada =
        resgate?.local_retirada ||
        item?.localizacao?.endereco ||
        'Ponto de retirada não informado';
    const dataHorario = formatarDataHorario(resgate?.horario_retirada);

    return (
        <SafeAreaView style={styles.tela} edges={['top', 'bottom']}>
            <StatusBar style="dark" />

            <View style={styles.cabecalho}>
                <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel="Voltar"
                    onPress={() => navigation.goBack()}
                    style={styles.botaoVoltar}
                >
                    <Ionicons name="arrow-back" size={23} color="#69445D" />
                </TouchableOpacity>
                <Text style={styles.tituloCabecalho}>Detalhes do resgate</Text>
                <View style={styles.espacador} />
            </View>

            <ScrollView
                style={styles.container}
                contentContainerStyle={styles.conteudo}
                showsVerticalScrollIndicator={false}
            >
                {carregando ? (
                    <View style={styles.centroCarregamento}>
                        <ActivityIndicator size="large" color="#69445D" />
                        <Text style={styles.textoCarregamento}>
                            Carregando informações...
                        </Text>
                    </View>
                ) : erro ? (
                    <Text style={styles.textoErro}>{erro}</Text>
                ) : (
                    <>
                        <View style={styles.boxItem}>
                            <View style={styles.imagemPlaceholder}>
                                {item?.foto ? (
                                    <Image
                                        source={{ uri: item.foto }}
                                        style={styles.imagem}
                                    />
                                ) : (
                                    <Text style={styles.textoSemFoto}>📦</Text>
                                )}
                            </View>

                            <View style={styles.textosBox}>
                                <Text style={styles.tituloItem}>
                                    {item?.titulo || 'Item do resgate'}
                                </Text>
                                <Text style={styles.categoriaItem}>
                                    {item?.categoria?.nome || item?.categoria_nome || 'Geral'}
                                </Text>
                                {distancia ? (
                                    <Text style={styles.textoSub}>A {distancia}</Text>
                                ) : null}
                            </View>
                        </View>

                        <View style={styles.linhaDivisoria} />

                        <Text style={styles.label}>Status</Text>
                        <View style={styles.boxStatus}>
                            <Text style={styles.textoStatus}>
                                {formatarStatus(resgate?.status)}
                            </Text>
                        </View>

                        <View style={styles.linhaDivisoriaMaior} />

                        <View style={styles.linhaInfo}>
                            <Text style={styles.icone}>📍</Text>
                            <View style={styles.textosInfo}>
                                <Text style={styles.labelInfo}>Ponto de retirada</Text>
                                <Text style={styles.textoInformacao}>{pontoRetirada}</Text>
                            </View>
                        </View>

                        <View style={styles.linhaInfo}>
                            <Text style={styles.icone}>📅</Text>
                            <View style={styles.textosInfo}>
                                <Text style={styles.labelInfo}>Data e horário</Text>
                                <Text style={styles.textoInformacao}>{dataHorario}</Text>
                            </View>
                        </View>

                        {pendente && (
                            resgate?.eh_resgatante ? (
                                <TouchableOpacity
                                    style={styles.botaoValidar}
                                    onPress={() =>
                                        navigation.navigate('GeradorQRCode', {
                                            itemNome: item?.titulo,
                                            codigo: resgate.qr_code,
                                            reservaId: String(resgate.id_reserva),
                                        })
                                    }
                                >
                                    <Text style={styles.textoBotaoValidar}>Mostrar QR Code</Text>
                                </TouchableOpacity>
                            ) : (
                                <TouchableOpacity
                                    style={styles.botaoValidar}
                                    onPress={() =>
                                        navigation.navigate('LeitorQRCode', {
                                            id_reserva: resgate?.id_reserva,
                                        })
                                    }
                                >
                                    <Text style={styles.textoBotaoValidar}>Validar entrega</Text>
                                </TouchableOpacity>
                            )
                        )}

                        {concluido && (
                            jaAvaliouResgate ? (
                                <Text style={styles.avaliacaoFeita}>
                                    ✓ Você já avaliou este usuário
                                </Text>
                            ) : (
                                <TouchableOpacity
                                    style={styles.botaoValidar}
                                    onPress={() =>
                                        navigation.navigate('AvaliarUsuario', {
                                            id_reserva: resgate.id_reserva,
                                            id_usuario_avaliado:
                                                resgate.id_usuario_avaliado ?? id_usuario_avaliado,
                                            nomeUsuario:
                                                resgate.nome_usuario_avaliado || nomeUsuario,
                                        })
                                    }
                                >
                                    <Text style={styles.textoBotaoValidar}>Avaliar usuário</Text>
                                </TouchableOpacity>
                            )
                        )}
                    </>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    tela: {
        flex: 1,
        backgroundColor: '#FFFDFC',
        paddingHorizontal: 20,
    },
    container: {
        flex: 1,
    },
    cabecalho: {
        minHeight: 54,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    botaoVoltar: {
        width: 42,
        height: 42,
        alignItems: 'flex-start',
        justifyContent: 'center',
    },
    tituloCabecalho: {
        flex: 1,
        color: '#69445D',
        fontSize: 19,
        fontWeight: '700',
        textAlign: 'center',
    },
    espacador: {
        width: 42,
    },
    conteudo: {
        paddingBottom: 40,
    },
    centroCarregamento: {
        alignItems: 'center',
        marginTop: 40,
        gap: 12,
    },
    textoCarregamento: {
        color: '#666666',
        fontSize: 14,
    },
    textoErro: {
        color: '#B3261E',
        textAlign: 'center',
        marginTop: 20,
        fontSize: 15,
    },
    boxItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10,
    },
    imagemPlaceholder: {
        width: 100,
        height: 100,
        borderRadius: 8,
        backgroundColor: '#D9D9D9',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
        overflow: 'hidden',
    },
    imagem: {
        width: '100%',
        height: '100%',
    },
    textoSemFoto: {
        fontSize: 32,
    },
    textosBox: {
        flex: 1,
        justifyContent: 'center',
        gap: 2,
    },
    tituloItem: {
        color: '#69445D',
        fontSize: 22,
        fontWeight: '700',
    },
    categoriaItem: {
        color: '#333333',
        fontSize: 15,
    },
    textoSub: {
        color: '#666666',
        fontSize: 15,
    },
    linhaDivisoria: {
        height: 1,
        backgroundColor: '#E8E2E5',
        marginVertical: 20,
    },
    linhaDivisoriaMaior: {
        height: 1,
        backgroundColor: '#E8E2E5',
        marginTop: 20,
        marginBottom: 30,
    },
    label: {
        fontSize: 16,
        fontWeight: '700',
        color: '#69445D',
        marginBottom: 10,
    },
    boxStatus: {
        backgroundColor: '#E8DDF5',
        paddingVertical: 16,
        paddingHorizontal: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#8E7DBE',
        alignItems: 'center',
        marginBottom: 10,
    },
    textoStatus: {
        fontWeight: '700',
        color: '#69445D',
        fontSize: 16,
    },
    linhaInfo: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 26,
    },
    icone: {
        fontSize: 28,
        width: 50,
        textAlign: 'center',
    },
    textosInfo: {
        flex: 1,
    },
    labelInfo: {
        fontSize: 16,
        fontWeight: '700',
        color: '#69445D',
        marginBottom: 6,
    },
    textoInformacao: {
        fontSize: 15,
        color: '#333333',
        lineHeight: 22,
    },
    botaoValidar: {
        backgroundColor: '#69445D',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10,
        minHeight: 52,
    },
    botaoDesabilitado: {
        opacity: 0.5,
    },
    textoBotaoValidar: {
        color: '#FFFDFC',
        fontSize: 16,
        fontWeight: '600',
    },
    avaliacaoFeita: {
        color: '#36865A',
        fontSize: 15,
        fontWeight: '600',
        textAlign: 'center',
        marginTop: 14,
    },
});