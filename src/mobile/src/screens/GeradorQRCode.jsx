import React from 'react';
import QRCode from 'react-native-qrcode-svg';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

const cores = {
  amora: '#69445D',
  lilas: '#8E7DBE',
  pessego: '#F3A883',
  coral: '#FF6B5A',
  creme: '#FFFDFC',
  texto: '#352B31',
};

export default function GeradorQRCode({ navigation, route }) {
  const itemNome = route?.params?.itemNome || 'Cesta básica';
  const doador = route?.params?.doador || 'João Silva';
  const codigo = route?.params?.codigo || 'NJF-82541';
  const reservaId = route?.params?.reservaId || '1';

  const valorQRCode = JSON.stringify({
    app: 'nao-joga-fora',
    tipo: 'retirada',
    codigo,
    reservaId: String(reservaId),
  });

  function abrirLeitor() {
    navigation.navigate('LeitorQRCode', { codigoEsperado: codigo });
  }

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
        <Ionicons name="leaf-outline" size={33} color={cores.lilas} style={styles.folhaEsquerda} />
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
        <Ionicons name="leaf-outline" size={33} color={cores.pessego} style={styles.folhaDireita} />
      </View>

      <Text style={styles.instrucao}>
        Mostre este código para o doador no momento da retirada.
      </Text>
      <Text style={styles.instrucaoSecundaria}>
        A retirada só é confirmada após a leitura do QR Code.
      </Text>

      <View style={styles.cartaoCodigo}>
        <Text style={styles.textoCodigo}>Código: {codigo}</Text>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={abrirLeitor}
        style={styles.botaoPrincipal}
      >
        <Text style={styles.textoBotaoPrincipal}>Abrir leitor de QR Code</Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={() => navigation.goBack()}
        style={styles.botaoSecundario}
      >
        <Text style={styles.textoBotaoSecundario}>Voltar para minhas solicitações</Text>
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
  botaoPrincipal: {
    minHeight: 52,
    borderRadius: 14,
    backgroundColor: cores.amora,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  textoBotaoPrincipal: {
    color: cores.creme,
    fontSize: 15,
    fontWeight: '700',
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
