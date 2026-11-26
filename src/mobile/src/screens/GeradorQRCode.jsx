import React, { useEffect, useRef } from 'react';
import QRCode from 'react-native-qrcode-svg';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { API_URL } from '../services/api';
import { CommonActions } from '@react-navigation/native';

const cores = {
  amora: '#69445D',
  lilas: '#8E7DBE',
  pessego: '#F3A883',
  coral: '#FF6B5A',
  creme: '#FFFDFC',
  texto: '#352B31',
};

function parseIdPositivo(valor) {
  if (valor === undefined || valor === null || valor === '') return null;
  const numero = Number(valor);
  return Number.isFinite(numero) && numero > 0 ? numero : null;
}

function resolverIdReserva(registro, reservaId) {
  return (
    parseIdPositivo(registro?.id_reserva) ??
    parseIdPositivo(registro?.idReserva) ??
    parseIdPositivo(registro?.reservaId) ??
    parseIdPositivo(registro?.id) ??
    parseIdPositivo(registro?.reserva?.id_reserva) ??
    parseIdPositivo(registro?.reserva?.id) ??
    parseIdPositivo(reservaId)
  );
}

function resolverIdAvaliado(registro, routeParams) {
  return (
    parseIdPositivo(registro?.id_usuario_avaliado) ??
    parseIdPositivo(registro?.idUsuarioAvaliado) ??
    parseIdPositivo(registro?.id_doador) ??
    parseIdPositivo(registro?.idDoador) ??
    parseIdPositivo(registro?.doadorId) ??
    parseIdPositivo(registro?.doador?.id_usuario) ??
    parseIdPositivo(registro?.doador?.idUsuario) ??
    parseIdPositivo(registro?.doador?.id) ??
    parseIdPositivo(registro?.item?.id_usuario) ??
    parseIdPositivo(registro?.item?.idUsuario) ??
    parseIdPositivo(registro?.item?.doadorId) ??
    parseIdPositivo(registro?.item?.doador?.id) ??
    parseIdPositivo(registro?.usuario?.id_usuario) ??
    parseIdPositivo(registro?.usuario?.id) ??
    parseIdPositivo(routeParams?.id_usuario_avaliado) ??
    parseIdPositivo(routeParams?.idUsuarioAvaliado) ??
    parseIdPositivo(routeParams?.id_doador) ??
    parseIdPositivo(routeParams?.doadorId)
  );
}

function resolverNomeAvaliado(registro, fallbackNome) {
  return (
    registro?.nome_usuario_avaliado ??
    registro?.nomeUsuarioAvaliado ??
    registro?.nome_doador ??
    registro?.nomeDoador ??
    registro?.doador?.nome ??
    registro?.item?.doador?.nome ??
    registro?.usuario?.nome ??
    fallbackNome ??
    'Usuário'
  );
}

export default function GeradorQRCode({ navigation, route, token }) {
  const itemNome = route?.params?.itemNome || 'Cesta básica';
  const doador = route?.params?.doador || 'João Silva';
  const codigo = route?.params?.codigo;
  const reservaId = route?.params?.reservaId;

  const redirecionouRef = useRef(false);
  const paramsRef = useRef(route?.params);
  paramsRef.current = route?.params;

  function irParaMinhasSolicitacoes() {
    redirecionouRef.current = true;
    navigation?.reset?.({
      index: 1,
      routes: [
        { name: 'MainTabs', params: { screen: 'Perfil' } },
        { name: 'MinhasSolicitacoes' },
      ],
    });
  }

  useEffect(() => {
    if (!reservaId || !token) return;

    let ativo = true;
    let intervalo = null;

    async function verificarConclusao() {
      if (!ativo || redirecionouRef.current) return;

      try {
        const resposta = await fetch(`${API_URL}/resgates/${reservaId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!resposta.ok) return;

        const dados = await resposta.json();
        const registro =
          dados?.dados && typeof dados.dados === 'object' ? dados.dados : dados;

        const statusBruto =
          registro?.status ??
          registro?.status_reserva ??
          registro?.reserva?.status ??
          '';

        const statusNormalizado = String(statusBruto)
          .trim()
          .toUpperCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '');

        const concluido =
          statusNormalizado === 'CONCLUIDO' ||
          statusNormalizado === 'CONCLUIDA' ||
          statusNormalizado === 'RETIRADO' ||
          statusNormalizado === 'FINALIZADO';

        if (!concluido || !ativo || redirecionouRef.current) return;

        const idReservaResolvido = resolverIdReserva(registro, reservaId);
        const idAvaliadoResolvido = resolverIdAvaliado(
          registro,
          paramsRef.current,
        );
        const nomeAvaliadoResolvido = resolverNomeAvaliado(registro, doador);

        if (!idReservaResolvido) return;

        redirecionouRef.current = true;
        if (intervalo) clearInterval(intervalo);

        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [
              {
                name: 'AvaliarUsuario',
                params: {
                  id_reserva: idReservaResolvido,
                  id_usuario_avaliado: idAvaliadoResolvido,
                  nomeUsuario: nomeAvaliadoResolvido,
                  papelAvaliado: 'doador',
                },
              },
            ],
          }),
        );
      } catch { }
    }

    void verificarConclusao();
    intervalo = setInterval(() => {
      void verificarConclusao();
    }, 3000);

    return () => {
      ativo = false;
      if (intervalo) clearInterval(intervalo);
    };
  }, [reservaId, token, doador, navigation]);

  const valorQRCode = JSON.stringify({
    app: 'nao-joga-fora',
    tipo: 'retirada',
    codigo,
    reservaId: String(reservaId),
  });

  return (
    <SafeAreaView style={styles.tela} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      <View style={styles.cabecalho}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          onPress={() => navigation.goBack()}
          style={styles.botaoVoltar}
        >
          <Ionicons name="arrow-back" size={23} color={cores.amora} />
        </Pressable>
        <Text style={styles.tituloCabecalho}>Confirme a retirada</Text>
        <View style={styles.espacador} />
      </View>

      <View style={styles.cartaoItem}>
        <View style={styles.iconeItem}>
          <Ionicons name="basket-outline" size={30} color={cores.amora} />
        </View>
        <View style={styles.dadosItem}>
          <Text style={styles.nomeItem}>{itemNome}</Text>
          <Text style={styles.textoDoador}>Retirada combinada com {doador}.</Text>
        </View>
      </View>

      <View style={styles.areaQRCode}>
        <Ionicons
          name="leaf-outline"
          size={33}
          color={cores.lilas}
          style={styles.folhaEsquerda}
        />
        <View style={styles.cartaoQRCode}>
          <QRCode
            value={valorQRCode}
            size={218}
            color="#241F22"
            backgroundColor="#FFFFFF"
            quietZone={10}
            ecl="M"
          />
        </View>
        <Ionicons
          name="leaf-outline"
          size={33}
          color={cores.pessego}
          style={styles.folhaDireita}
        />
      </View>

      <Text style={styles.instrucao}>
        Mostre este código para o doador no momento da retirada.
      </Text>
      <Text style={styles.instrucaoSecundaria}>
        A retirada só é confirmada após a leitura do QR Code.
      </Text>

      <View style={styles.cartaoCodigo}>
        <Text style={styles.textoCodigo}>Reserva nº {reservaId}</Text>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={irParaMinhasSolicitacoes}
        style={styles.botaoSecundario}
      >
        <Text style={styles.textoBotaoSecundario}>Ir para minhas solicitações</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: cores.creme,
    paddingHorizontal: 20,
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
  tituloCabecalho: {
    flex: 1,
    color: cores.amora,
    fontSize: 19,
    fontWeight: '700',
    textAlign: 'center',
  },
  espacador: { width: 42 },
  cartaoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5EFF3',
    borderRadius: 16,
    padding: 14,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#E8DDE5',
  },
  iconeItem: {
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: '#F3E2D9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  dadosItem: { flex: 1 },
  nomeItem: {
    color: cores.texto,
    fontSize: 17,
    fontWeight: '700',
  },
  textoDoador: {
    color: cores.texto,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },
  areaQRCode: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 22,
    marginBottom: 17,
  },
  cartaoQRCode: {
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EFE9EC',
    elevation: 2,
  },
  folhaEsquerda: {
    position: 'absolute',
    left: 13,
    top: 2,
    transform: [{ rotate: '-35deg' }],
  },
  folhaDireita: {
    position: 'absolute',
    right: 13,
    bottom: 2,
    transform: [{ rotate: '35deg' }],
  },
  instrucao: {
    color: cores.texto,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600',
    textAlign: 'center',
    paddingHorizontal: 10,
  },
  instrucaoSecundaria: {
    color: cores.texto,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 4,
    paddingHorizontal: 12,
  },
  cartaoCodigo: {
    backgroundColor: '#F3EFF1',
    borderRadius: 13,
    paddingVertical: 13,
    paddingHorizontal: 16,
    marginTop: 18,
    marginBottom: 13,
    alignItems: 'center',
  },
  textoCodigo: {
    color: cores.amora,
    fontSize: 17,
    fontWeight: '800',
  },
  botaoSecundario: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 7,
  },
  textoBotaoSecundario: {
    color: cores.amora,
    fontSize: 14,
    fontWeight: '600',
  },
});