import React, { useRef, useState } from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { API_URL } from '../services/api';

const cores = {
  amora: '#69445D',
  lilas: '#8E7DBE',
  pessego: '#F3A883',
  coral: '#FF6B5A',
  creme: '#FFFDFC',
  texto: '#352B31',
  verde: '#36865A',
};

function interpretarQRCode(valor) {
  try {
    const dados = JSON.parse(valor);

    if (
      dados.app !== 'nao-joga-fora' ||
      dados.tipo !== 'retirada' ||
      !dados.codigo ||
      !Number.isInteger(Number(dados.reservaId)) ||
      Number(dados.reservaId) <= 0
    ) {
      return null;
    }

    return dados;
  } catch {
    return null;
  }
}

function extrairNomeResgatante(reserva) {
  const base =
    reserva?.reserva && typeof reserva.reserva === 'object'
      ? { ...reserva, ...reserva.reserva }
      : reserva;

  const candidatos = [
    base?.nome_usuario_resgatante,
    base?.nomeUsuarioResgatante,
    base?.nome_resgatante,
    base?.nomeResgatante,
    base?.nome_solicitante,
    base?.nomeSolicitante,
    base?.resgatante?.nome,
    base?.usuario_resgatante?.nome,
    base?.usuarioResgatante?.nome,
    base?.solicitante?.nome,
    base?.usuario?.nome,
    base?.nome,
  ];

  for (const candidato of candidatos) {
    if (typeof candidato === 'string' && candidato.trim().length > 0) {
      return candidato.trim();
    }
  }

  return null;
}

function montarParametrosEntrega(reserva, fallbackReservaId) {
  const nomeResgatante = extrairNomeResgatante(reserva);

  return {
    id_reserva: reserva?.id_reserva ?? reserva?.id ?? Number(fallbackReservaId),
    id_usuario_avaliado:
      reserva?.id_usuario_resgatante ??
      reserva?.idUsuarioResgatante ??
      reserva?.id_resgatante ??
      reserva?.id_usuario ??
      reserva?.resgatante?.id ??
      reserva?.usuario?.id,
    ...(nomeResgatante ? { nomeUsuario: nomeResgatante } : {}),
    papelAvaliado: 'resgatante',
    ehDoador: true,
    item: {
      id_item: reserva?.id_item,
      titulo:
        reserva?.item?.titulo ||
        reserva?.titulo_item ||
        `Item #${reserva?.id_item}`,
    },
  };
}

export default function LeitorQRCode({ navigation, route, token }) {
  const [permissao, solicitarPermissao] = useCameraPermissions();
  const [codigoLido, setCodigoLido] = useState('');
  const [reservaConfirmada, setReservaConfirmada] = useState(null);
  const [erro, setErro] = useState('');
  const travaLeitura = useRef(false);
  const temporizadorErro = useRef(null);
  const codigoEsperado = route?.params?.codigoEsperado;

  function voltar() {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation?.navigate?.('Inicio');
    }
  }

  function concluir() {
    if (
      !reservaConfirmada?.id_reserva ||
      !reservaConfirmada?.id_usuario_resgatante
    ) {
      setErro('Não foi possível recuperar os dados da reserva.');
      return;
    }

    navigation.replace(
      'EntregaConfirmada',
      montarParametrosEntrega(reservaConfirmada, reservaConfirmada.id_reserva),
    );
  }

  async function aoLerCodigo(resultado) {
    if (travaLeitura.current) return;
    travaLeitura.current = true;

    const dados = interpretarQRCode(resultado.data);

    if (!dados) {
      setErro('Este QR Code não pertence a uma retirada do Não Joga Fora.');
      temporizadorErro.current = setTimeout(() => {
        setErro('');
        travaLeitura.current = false;
      }, 2200);
      return;
    }

    if (codigoEsperado && dados.codigo !== codigoEsperado) {
      setErro('Este código não corresponde à retirada selecionada.');
      temporizadorErro.current = setTimeout(() => {
        setErro('');
        travaLeitura.current = false;
      }, 2200);
      return;
    }

    if (!token) {
      setErro('Sua sessão expirou. Faça login novamente.');
      travaLeitura.current = false;
      return;
    }

    try {
      const resposta = await fetch(
        `${API_URL}/resgates/${encodeURIComponent(dados.reservaId)}/confirmar-retirada`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ codigo: dados.codigo }),
        },
      );
      const resultadoApi = await resposta.json().catch(() => null);

      if (!resposta.ok) {
        const mensagem = Array.isArray(resultadoApi?.message)
          ? resultadoApi.message.join(', ')
          : resultadoApi?.message;
        throw new Error(mensagem || 'Não foi possível confirmar a retirada.');
      }

      const reserva =
        resultadoApi?.dados && typeof resultadoApi.dados === 'object'
          ? resultadoApi.dados
          : resultadoApi;

      setCodigoLido(dados.codigo);
      setReservaConfirmada(reserva);

      navigation.replace(
        'EntregaConfirmada',
        montarParametrosEntrega(reserva, dados.reservaId),
      );
    } catch (erroRequisicao) {
      setErro(
        erroRequisicao instanceof TypeError
          ? 'Não foi possível conectar ao servidor.'
          : erroRequisicao instanceof Error
            ? erroRequisicao.message
            : 'Ocorreu um erro ao validar o QR Code.',
      );
      travaLeitura.current = false;
    }
  }

  React.useEffect(
    () => () => {
      if (temporizadorErro.current) clearTimeout(temporizadorErro.current);
    },
    [],
  );

  return (
    <SafeAreaView style={styles.tela} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      <View style={styles.cabecalho}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          onPress={voltar}
          style={styles.botaoVoltar}
        >
          <Ionicons name="arrow-back" size={23} color={cores.amora} />
        </Pressable>
        <Text style={styles.titulo}>Leitor de QR Code</Text>
        <View style={styles.espacador} />
      </View>

      <Text style={styles.instrucaoTopo}>
        Confirme a retirada lendo o código apresentado pela outra pessoa.
      </Text>

      <View style={styles.areaLeitura}>
        {!permissao ? (
          <View style={styles.estadoCamera}>
            <Text style={styles.textoEstado}>Preparando a câmera...</Text>
          </View>
        ) : codigoLido ? (
          <View style={styles.estadoSucesso}>
            <View style={styles.iconeSucesso}>
              <Ionicons name="checkmark" size={48} color={cores.creme} />
            </View>
            <Text style={styles.tituloSucesso}>QR Code lido!</Text>
            <Text style={styles.textoSucesso}>
              Retirada confirmada pelo servidor. Reserva #
              {reservaConfirmada?.id_reserva}.{'\n'}Item #
              {reservaConfirmada?.id_item} · pessoa que solicitou #
              {reservaConfirmada?.id_usuario_resgatante}
            </Text>
          </View>
        ) : permissao.granted ? (
          <>
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onBarcodeScanned={erro ? undefined : aoLerCodigo}
            />
            <View pointerEvents="none" style={styles.moldura}>
              <View style={[styles.canto, styles.cantoSuperiorEsquerdo]} />
              <View style={[styles.canto, styles.cantoSuperiorDireito]} />
              <View style={[styles.canto, styles.cantoInferiorEsquerdo]} />
              <View style={[styles.canto, styles.cantoInferiorDireito]} />
              <View style={styles.linhaMoldura} />
            </View>
            <View pointerEvents="none" style={styles.dicaNaCamera}>
              <Text style={styles.textoDicaCamera}>Aponte para o QR Code</Text>
            </View>
          </>
        ) : (
          <View style={styles.estadoCamera}>
            <View style={styles.iconeCamera}>
              <Ionicons name="camera-outline" size={34} color={cores.amora} />
            </View>
            <Text style={styles.tituloPermissao}>Permita o acesso à câmera</Text>
            <Text style={styles.textoEstado}>
              A câmera é necessária para ler o QR Code da retirada.
            </Text>
            <Pressable style={styles.botaoPermitir} onPress={solicitarPermissao}>
              <Text style={styles.textoBotaoPrincipal}>Permitir câmera</Text>
            </Pressable>
          </View>
        )}
      </View>

      {erro ? (
        <View style={styles.avisoErro}>
          <Ionicons name="alert-circle-outline" size={18} color={cores.amora} />
          <Text style={styles.textoErro}>{erro}</Text>
        </View>
      ) : (
        <Text style={styles.instrucaoRodape}>
          O QR Code será lido automaticamente.
        </Text>
      )}

      <Pressable
        accessibilityRole="button"
        onPress={codigoLido ? concluir : voltar}
        style={styles.botaoCancelar}
      >
        <Text style={styles.textoCancelar}>
          {codigoLido ? 'Concluir' : 'Cancelar'}
        </Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: cores.creme,
    paddingHorizontal: 22,
  },
  cabecalho: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  botaoVoltar: {
    width: 42,
    height: 42,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  titulo: {
    flex: 1,
    color: cores.amora,
    fontSize: 21,
    fontWeight: '700',
    textAlign: 'center',
  },
  espacador: { width: 42 },
  instrucaoTopo: {
    color: cores.texto,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 22,
    paddingHorizontal: 8,
  },
  areaLeitura: {
    width: '100%',
    height: 350,
    overflow: 'hidden',
    borderRadius: 24,
    backgroundColor: '#E7E3E5',
    alignSelf: 'center',
  },
  moldura: {
    ...StyleSheet.absoluteFillObject,
    margin: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  canto: {
    position: 'absolute',
    width: 42,
    height: 42,
    borderColor: cores.pessego,
  },
  cantoSuperiorEsquerdo: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 12,
  },
  cantoSuperiorDireito: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 12,
  },
  cantoInferiorEsquerdo: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 12,
  },
  cantoInferiorDireito: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 12,
  },
  linhaMoldura: {
    width: '72%',
    height: 1,
    backgroundColor: 'rgba(255, 107, 90, 0.75)',
  },
  dicaNaCamera: {
    position: 'absolute',
    bottom: 22,
    alignSelf: 'center',
    backgroundColor: 'rgba(53, 43, 49, 0.72)',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 18,
  },
  textoDicaCamera: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  estadoCamera: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  iconeCamera: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F3EAF0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  tituloPermissao: {
    color: cores.amora,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  textoEstado: {
    color: cores.texto,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },
  botaoPermitir: {
    marginTop: 18,
    backgroundColor: cores.amora,
    borderRadius: 14,
    paddingHorizontal: 24,
    paddingVertical: 13,
  },
  estadoSucesso: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    backgroundColor: '#F5F0F3',
  },
  iconeSucesso: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: cores.verde,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  tituloSucesso: {
    color: cores.amora,
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  textoSucesso: {
    color: cores.texto,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  instrucaoRodape: {
    color: cores.texto,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 12,
  },
  avisoErro: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    marginBottom: 8,
    paddingHorizontal: 8,
  },
  textoErro: {
    flexShrink: 1,
    color: cores.amora,
    fontSize: 13,
    textAlign: 'center',
    marginLeft: 6,
  },
  botaoCancelar: {
    minHeight: 54,
    borderColor: cores.amora,
    borderWidth: 1.5,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 'auto',
    marginBottom: 12,
  },
  textoCancelar: {
    color: cores.amora,
    fontSize: 16,
    fontWeight: '700',
  },
  textoBotaoPrincipal: {
    color: cores.creme,
    fontSize: 15,
    fontWeight: '700',
  },
});