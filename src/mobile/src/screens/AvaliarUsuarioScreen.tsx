import React, { useEffect, useState } from 'react';
import { API_URL } from '../services/api';
import { CommonActions } from '@react-navigation/native';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';

function parseIdPositivo(valor: any): number | null {
  if (valor === undefined || valor === null || valor === '') return null;
  const numero = Number(valor);
  return Number.isFinite(numero) && numero > 0 ? numero : null;
}

function extrairNomeLimpo(valor: any): string | null {
  if (typeof valor !== 'string') return null;
  const limpo = valor.trim();
  if (!limpo || limpo === 'Usuário' || limpo === 'Pessoa que resgatou') {
    return null;
  }
  return limpo;
}

function extrairIdAvaliadoDeRegistro(reg: any, papelAvaliado?: string): number | null {
  if (!reg || typeof reg !== 'object') return null;

  const base =
    reg?.reserva && typeof reg.reserva === 'object' ? { ...reg, ...reg.reserva } : reg;

  if (papelAvaliado === 'resgatador' || papelAvaliado === 'resgatante') {
    return (
      parseIdPositivo(base?.id_usuario_avaliado) ??
      parseIdPositivo(base?.idUsuarioAvaliado) ??
      parseIdPositivo(base?.id_usuario_resgatante) ??
      parseIdPositivo(base?.idUsuarioResgatante) ??
      parseIdPositivo(base?.id_resgatante) ??
      parseIdPositivo(base?.idResgatante) ??
      parseIdPositivo(base?.id_solicitante) ??
      parseIdPositivo(base?.idSolicitante) ??
      parseIdPositivo(base?.id_usuario) ??
      parseIdPositivo(base?.idUsuario) ??
      parseIdPositivo(base?.usuarioId) ??
      parseIdPositivo(base?.resgatante?.id_usuario) ??
      parseIdPositivo(base?.resgatante?.id) ??
      parseIdPositivo(base?.solicitante?.id_usuario) ??
      parseIdPositivo(base?.solicitante?.id) ??
      parseIdPositivo(base?.usuario?.id_usuario) ??
      parseIdPositivo(base?.usuario?.id)
    );
  }

  return (
    parseIdPositivo(base?.id_usuario_avaliado) ??
    parseIdPositivo(base?.idUsuarioAvaliado) ??
    parseIdPositivo(base?.id_doador) ??
    parseIdPositivo(base?.idDoador) ??
    parseIdPositivo(base?.doadorId) ??
    parseIdPositivo(base?.donoId) ??
    parseIdPositivo(base?.id_usuario_doador) ??
    parseIdPositivo(base?.idUsuarioDoador) ??
    parseIdPositivo(base?.doador?.id_usuario) ??
    parseIdPositivo(base?.doador?.idUsuario) ??
    parseIdPositivo(base?.doador?.id) ??
    parseIdPositivo(base?.dono?.id_usuario) ??
    parseIdPositivo(base?.dono?.id) ??
    parseIdPositivo(base?.item?.id_usuario) ??
    parseIdPositivo(base?.item?.idUsuario) ??
    parseIdPositivo(base?.item?.doadorId) ??
    parseIdPositivo(base?.item?.donoId) ??
    parseIdPositivo(base?.item?.id_usuario_doador) ??
    parseIdPositivo(base?.item?.doador?.id_usuario) ??
    parseIdPositivo(base?.item?.doador?.id) ??
    parseIdPositivo(base?.item?.dono?.id) ??
    parseIdPositivo(base?.item?.usuario?.id_usuario) ??
    parseIdPositivo(base?.item?.usuario?.id)
  );
}

function extrairNomeAvaliadoDeRegistro(reg: any, papelAvaliado?: string): string | null {
  if (!reg || typeof reg !== 'object') return null;

  const base =
    reg?.reserva && typeof reg.reserva === 'object' ? { ...reg, ...reg.reserva } : reg;

  const candidatosSolicitante = [
    base?.nome_usuario_avaliado,
    base?.nomeUsuarioAvaliado,
    base?.nome_usuario_resgatante,
    base?.nomeUsuarioResgatante,
    base?.nome_solicitante,
    base?.nomeSolicitante,
    base?.nome_resgatante,
    base?.nomeResgatante,
    base?.resgatante?.nome,
    base?.usuario_resgatante?.nome,
    base?.usuarioResgatante?.nome,
    base?.solicitante?.nome,
    base?.usuario_solicitante?.nome,
    base?.usuarioSolicitante?.nome,
    base?.usuario?.nome,
    base?.nome,
  ];

  const candidatosDoador = [
    base?.nome_usuario_avaliado,
    base?.nomeUsuarioAvaliado,
    base?.nome_doador,
    base?.nomeDoador,
    base?.nome_dono,
    base?.doador?.nome,
    base?.dono?.nome,
    base?.item?.nome_doador,
    base?.item?.doador?.nome,
    base?.item?.dono?.nome,
    base?.item?.usuario?.nome,
    ...candidatosSolicitante,
  ];

  const lista =
    papelAvaliado === 'resgatador' || papelAvaliado === 'resgatante'
      ? [...candidatosSolicitante, ...candidatosDoador]
      : candidatosDoador;

  for (const candidato of lista) {
    const nomeValido = extrairNomeLimpo(candidato);
    if (nomeValido) {
      return nomeValido;
    }
  }

  return null;
}

function extrairNomeDeListaUsuarios(dadosUsuarios: any, idAlvo: number | null): string | null {
  if (!idAlvo) return null;

  const lista = Array.isArray(dadosUsuarios)
    ? dadosUsuarios
    : Array.isArray(dadosUsuarios?.dados)
      ? dadosUsuarios.dados
      : Array.isArray(dadosUsuarios?.usuarios)
        ? dadosUsuarios.usuarios
        : dadosUsuarios && typeof dadosUsuarios === 'object'
          ? [dadosUsuarios?.dados ?? dadosUsuarios]
          : [];

  for (const item of lista) {
    if (!item || typeof item !== 'object') continue;
    const idItem =
      parseIdPositivo(item?.id_usuario) ??
      parseIdPositivo(item?.idUsuario) ??
      parseIdPositivo(item?.id);

    if (idItem === idAlvo) {
      const nomeValido =
        extrairNomeLimpo(item?.nome) ??
        extrairNomeLimpo(item?.nome_completo) ??
        extrairNomeLimpo(item?.nomeUsuario) ??
        extrairNomeLimpo(item?.usuario?.nome);
      if (nomeValido) return nomeValido;
    }
  }

  return null;
}

export default function AvaliarUsuarioScreen({
  navigation,
  route,
  token,
}: any) {
  const [nota, setNota] = useState(0);
  const [comentario, setComentario] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [enviada, setEnviada] = useState(false);
  const [erro, setErro] = useState('');

  const params = route?.params ?? {};

  const [idAvaliadoResolvido, setIdAvaliadoResolvido] = useState<number | null>(
    () =>
      parseIdPositivo(
        params.id_usuario_avaliado ??
        params.idUsuarioAvaliado ??
        params.avaliadoId ??
        params.id_doador ??
        params.doadorId,
      ),
  );

  const [nomeAvaliadoResolvido, setNomeAvaliadoResolvido] = useState<string>(
    () =>
      extrairNomeLimpo(params.nomeUsuario) ??
      extrairNomeLimpo(params.nome_usuario_avaliado) ??
      extrairNomeLimpo(params.nomeSolicitante) ??
      extrairNomeLimpo(params.nomeResgatante) ??
      extrairNomeLimpo(params.nomeDoador) ??
      'Usuário',
  );

  const idReserva = parseIdPositivo(
    params.id_reserva ?? params.idReserva ?? params.reservaId,
  );

  useEffect(() => {
    const inicialId = parseIdPositivo(
      params.id_usuario_avaliado ??
      params.idUsuarioAvaliado ??
      params.avaliadoId ??
      params.id_doador ??
      params.doadorId,
    );
    if (inicialId) {
      setIdAvaliadoResolvido(inicialId);
    }

    const inicialNome =
      extrairNomeLimpo(params.nomeUsuario) ??
      extrairNomeLimpo(params.nome_usuario_avaliado) ??
      extrairNomeLimpo(params.nomeSolicitante) ??
      extrairNomeLimpo(params.nomeResgatante) ??
      extrairNomeLimpo(params.nomeDoador);
    if (inicialNome) {
      setNomeAvaliadoResolvido(inicialNome);
    }
  }, [
    params.id_usuario_avaliado,
    params.idUsuarioAvaliado,
    params.avaliadoId,
    params.id_doador,
    params.doadorId,
    params.nomeUsuario,
    params.nome_usuario_avaliado,
    params.nomeSolicitante,
    params.nomeResgatante,
    params.nomeDoador,
  ]);

  useEffect(() => {
    const precisaBuscarId = !idAvaliadoResolvido;
    const precisaBuscarNome = !extrairNomeLimpo(nomeAvaliadoResolvido);

    if ((!precisaBuscarId && !precisaBuscarNome) || !token) return;

    let ativo = true;

    async function carregarAlvo() {
      try {
        let idEncontrado = idAvaliadoResolvido;
        let nomeEncontrado: string | null = null;
        let idItem: number | null = null;

        if (idReserva) {
          const resposta = await fetch(`${API_URL}/resgates/${idReserva}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (resposta.ok && ativo) {
            const dados = await resposta.json();
            const reg =
              dados?.dados && typeof dados.dados === 'object' ? dados.dados : dados;

            if (!idEncontrado) {
              idEncontrado = extrairIdAvaliadoDeRegistro(reg, params.papelAvaliado);
            }
            nomeEncontrado = extrairNomeAvaliadoDeRegistro(reg, params.papelAvaliado);

            idItem =
              parseIdPositivo(reg?.id_item) ??
              parseIdPositivo(reg?.idItem) ??
              parseIdPositivo(reg?.itemId) ??
              parseIdPositivo(reg?.item?.id_item) ??
              parseIdPositivo(reg?.item?.id) ??
              parseIdPositivo(reg?.reserva?.id_item);
          }
        }

        if (
          !idEncontrado &&
          idItem &&
          params.papelAvaliado !== 'resgatador' &&
          params.papelAvaliado !== 'resgatante'
        ) {
          const respItem = await fetch(`${API_URL}/itens/${idItem}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          if (respItem.ok && ativo) {
            const dadosItem = await respItem.json();
            const itemReg =
              dadosItem?.dados && typeof dadosItem.dados === 'object'
                ? dadosItem.dados
                : dadosItem;

            idEncontrado =
              parseIdPositivo(itemReg?.id_usuario) ??
              parseIdPositivo(itemReg?.idUsuario) ??
              parseIdPositivo(itemReg?.id_doador) ??
              parseIdPositivo(itemReg?.doadorId) ??
              parseIdPositivo(itemReg?.donoId) ??
              parseIdPositivo(itemReg?.doador?.id_usuario) ??
              parseIdPositivo(itemReg?.doador?.id) ??
              parseIdPositivo(itemReg?.usuario?.id_usuario) ??
              parseIdPositivo(itemReg?.usuario?.id);

            nomeEncontrado =
              nomeEncontrado ??
              extrairNomeLimpo(itemReg?.nome_doador) ??
              extrairNomeLimpo(itemReg?.doador?.nome) ??
              extrairNomeLimpo(itemReg?.dono?.nome) ??
              extrairNomeLimpo(itemReg?.usuario?.nome) ??
              null;
          }
        }

        if (!nomeEncontrado && idEncontrado && ativo) {
          const endpointsUsuario = [
            `${API_URL}/usuarios/${idEncontrado}`,
            `${API_URL}/users/${idEncontrado}`,
            `${API_URL}/usuarios`,
          ];

          for (const url of endpointsUsuario) {
            if (!ativo || nomeEncontrado) break;
            try {
              const respUser = await fetch(url, {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              });
              if (!respUser.ok || !ativo) continue;
              const dadosUser = await respUser.json();
              nomeEncontrado = extrairNomeDeListaUsuarios(dadosUser, idEncontrado);
            } catch { }
          }
        }

        if (!ativo) return;
        if (idEncontrado && !idAvaliadoResolvido) {
          setIdAvaliadoResolvido(idEncontrado);
          setErro('');
        }
        if (nomeEncontrado) {
          setNomeAvaliadoResolvido(nomeEncontrado);
        }
      } catch { }
    }

    void carregarAlvo();
    return () => {
      ativo = false;
    };
  }, [
    idAvaliadoResolvido,
    nomeAvaliadoResolvido,
    idReserva,
    token,
    params.papelAvaliado,
  ]);

  const rotuloPapel =
    params.papelAvaliado === 'doador'
      ? 'Doador'
      : params.papelAvaliado === 'resgatador' ||
        params.papelAvaliado === 'resgatante'
        ? 'Pessoa que resgatou'
        : null;

  const modoTeste = params.modoTeste === true;

  async function enviarAvaliacao() {
    setErro('');

    if (modoTeste) {
      setErro('Modo de demonstração: a avaliação não será salva.');
      return;
    }

    if (nota === 0) {
      setErro('Escolha uma nota de 1 a 5 estrelas.');
      return;
    }

    if (!idReserva || !idAvaliadoResolvido) {
      setErro(
        `Não foi possível identificar a reserva ou o usuário avaliado. (reserva=${String(idReserva)}, avaliado=${String(idAvaliadoResolvido)})`,
      );
      return;
    }

    if (!token) {
      setErro('Sua sessão expirou. Faça login novamente.');
      return;
    }

    const payload = {
      nota,
      comentario: comentario.trim(),
      id_usuario_avaliado: idAvaliadoResolvido,
      id_reserva: idReserva,
    };

    try {
      setEnviando(true);

      const resposta = await fetch(`${API_URL}/avaliacoes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const dados = await resposta.json().catch(() => null);

      if (!resposta.ok) {
        const mensagemErro =
          typeof dados?.message === 'string'
            ? dados.message
            : Array.isArray(dados?.message)
              ? dados.message.join(', ')
              : `Erro ${resposta.status}: não foi possível registrar sua avaliação.`;

        throw new Error(mensagemErro);
      }

      setEnviada(true);
    } catch (error: any) {
      setErro(
        error?.message ||
        'Não foi possível enviar a avaliação. Verifique sua conexão e tente novamente.',
      );
    } finally {
      setEnviando(false);
    }
  }

  function navegarReset(nomeRota: string, extraParams?: Record<string, any>) {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [
          {
            name: nomeRota,
            params: {
              reservaAvaliadaId: idReserva ?? undefined,
              ...extraParams,
            },
          },
        ],
      }),
    );
  }

  function irParaHistorico() {
    navigation?.reset?.({
      index: 1,
      routes: [
        { name: 'MainTabs', params: { screen: 'Perfil' } },
        { name: 'Historico' },
      ],
    });
  }

  function irParaMinhasSolicitacoes() {
    navigation?.reset?.({
      index: 1,
      routes: [
        { name: 'MainTabs', params: { screen: 'Perfil' } },
        { name: 'MinhasSolicitacoes' },
      ],
    });
  }

  function voltarSeguro() {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }
    navegarReset('MainTabs', { screen: 'Inicio' });
  }

  if (enviada) {
    return (
      <ScrollView contentContainerStyle={styles.sucessoContainer}>
        <View style={styles.iconeSucesso}>
          <Text style={styles.check}>✓</Text>
        </View>

        <Text style={styles.tituloSucesso}>
          Avaliação enviada!
        </Text>

        <Text style={styles.subtituloSucesso}>
          Obrigada por compartilhar sua experiência
          e contribuir com a comunidade Não Joga Fora.
        </Text>

        <View style={styles.cartaoSucesso}>
          <Text style={styles.rotuloCard}>
            SUA AVALIAÇÃO
          </Text>

          {rotuloPapel ? (
            <Text style={styles.papelTag}>{rotuloPapel}</Text>
          ) : null}

          <Text style={styles.nomeSucesso}>
            {nomeAvaliadoResolvido}
          </Text>

          <View style={styles.estrelasSucesso}>
            {[1, 2, 3, 4, 5].map((estrela) => (
              <Text
                key={estrela}
                style={[
                  styles.estrelaSucesso,
                  estrela <= nota && styles.estrelaAtiva,
                ]}
              >
                ★
              </Text>
            ))}
          </View>

          <Text style={styles.notaSucesso}>
            {nota},0 / 5
          </Text>

          <View style={styles.divisor} />

          <Text style={styles.rotuloComentario}>
            SEU COMENTÁRIO
          </Text>

          <Text style={styles.comentarioSucesso}>
            {comentario.trim() || 'Nenhum comentário enviado.'}
          </Text>
        </View>

        <Text style={styles.mensagemFinal}>
          Cada avaliação ajuda a construir uma
          comunidade mais segura e confiável.
        </Text>

        <TouchableOpacity
          style={styles.botaoSucesso}
          onPress={irParaHistorico}
          activeOpacity={0.85}
        >
          <Text style={styles.botaoSucessoTexto}>
            Voltar ao histórico
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.botaoSecundario}
          onPress={irParaMinhasSolicitacoes}
          activeOpacity={0.85}
        >
          <Text style={styles.botaoSecundarioTexto}>
            Voltar às minhas solicitações
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.botaoInicio}
          onPress={() =>
            navegarReset('MainTabs', {
              screen: 'Inicio',
              params: {
                reservaAvaliadaId: idReserva ?? undefined,
              },
            })
          }
          activeOpacity={0.85}
        >
          <Text style={styles.botaoInicioTexto}>
            Ir para o início
          </Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.subtitulo}>
        Como foi sua experiência com esta pessoa?
      </Text>

      <View style={styles.cartao}>
        <View style={styles.avatar}>
          <Text style={styles.avatarTexto}>
            {nomeAvaliadoResolvido.charAt(0).toUpperCase()}
          </Text>
        </View>

        {rotuloPapel ? (
          <Text style={styles.papelTag}>{rotuloPapel}</Text>
        ) : null}

        <Text style={styles.nome}>{nomeAvaliadoResolvido}</Text>

        <Text style={styles.instrucao}>
          Toque nas estrelas para dar sua nota
        </Text>

        <View style={styles.estrelas}>
          {[1, 2, 3, 4, 5].map((estrela) => (
            <TouchableOpacity
              key={estrela}
              onPress={() => setNota(estrela)}
              accessibilityLabel={`${estrela} estrelas`}
              accessibilityRole="button"
              disabled={enviando}
            >
              <Text
                style={[
                  styles.estrela,
                  estrela <= nota && styles.estrelaSelecionada,
                ]}
              >
                ★
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.notaTexto}>
          {nota === 0
            ? 'Nenhuma nota selecionada'
            : `${nota} de 5 estrelas`}
        </Text>
      </View>

      <Text style={styles.rotulo}>
        Comentário (opcional)
      </Text>

      <TextInput
        style={styles.comentario}
        placeholder="Conte como foi sua experiência..."
        placeholderTextColor="#777777"
        multiline
        maxLength={500}
        value={comentario}
        onChangeText={setComentario}
        textAlignVertical="top"
        editable={!enviando}
      />

      <Text style={styles.contador}>
        {comentario.length}/500
      </Text>

      {erro ? (
        <View style={styles.avisoErro}>
          <Text style={styles.textoErro}>{erro}</Text>
        </View>
      ) : null}

      <TouchableOpacity
        style={[styles.botao, enviando && styles.botaoDesabilitado]}
        onPress={enviarAvaliacao}
        activeOpacity={0.8}
        disabled={enviando}
      >
        {enviando ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.botaoTexto}>
            Enviar avaliação
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.botaoSecundario}
        onPress={voltarSeguro}
        disabled={enviando}
      >
        <Text style={styles.botaoSecundarioTexto}>
          Voltar
        </Text>
      </TouchableOpacity>

      <Text style={styles.rodape}>
        Sua avaliação ajuda a construir uma comunidade mais confiável.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#FFFDFC',
    padding: 24,
  },
  subtitulo: {
    fontSize: 16,
    color: '#555555',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 24,
  },
  cartao: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8DDE5',
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#8E7DBE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarTexto: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  papelTag: {
    fontSize: 12,
    fontWeight: '700',
    color: '#8E7DBE',
    backgroundColor: '#F3EFF8',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 6,
  },
  nome: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#69445D',
  },
  instrucao: {
    color: '#555555',
    marginTop: 20,
    textAlign: 'center',
  },
  estrelas: {
    flexDirection: 'row',
    marginTop: 10,
    gap: 8,
  },
  estrela: {
    fontSize: 40,
    color: '#D8D2D6',
  },
  estrelaSelecionada: {
    color: '#F3A883',
  },
  notaTexto: {
    color: '#69445D',
    fontWeight: '600',
    marginTop: 8,
  },
  rotulo: {
    color: '#69445D',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 24,
    marginBottom: 8,
  },
  comentario: {
    minHeight: 130,
    borderWidth: 1,
    borderColor: '#D9CED6',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#333333',
    backgroundColor: '#FFFFFF',
  },
  contador: {
    textAlign: 'right',
    color: '#777777',
    marginTop: 6,
  },
  avisoErro: {
    backgroundColor: '#FCEBE8',
    borderRadius: 10,
    padding: 12,
    marginTop: 12,
  },
  textoErro: {
    color: '#A83232',
    textAlign: 'center',
    fontSize: 13,
  },
  botao: {
    backgroundColor: '#FF6B5A',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  botaoDesabilitado: {
    opacity: 0.6,
  },
  botaoTexto: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  botaoSecundario: {
    padding: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  botaoSecundarioTexto: {
    color: '#69445D',
    fontSize: 16,
    fontWeight: '600',
  },
  rodape: {
    textAlign: 'center',
    color: '#777777',
    fontSize: 13,
    marginTop: 16,
    marginBottom: 12,
  },
  sucessoContainer: {
    flexGrow: 1,
    backgroundColor: '#FFFDFC',
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconeSucesso: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#F0E7ED',
    borderWidth: 2,
    borderColor: '#8E7DBE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  check: {
    fontSize: 52,
    fontWeight: 'bold',
    color: '#69445D',
  },
  tituloSucesso: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#69445D',
    textAlign: 'center',
  },
  subtituloSucesso: {
    fontSize: 15,
    lineHeight: 23,
    color: '#7F7380',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 28,
  },
  cartaoSucesso: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E8DDE5',
    padding: 22,
    alignItems: 'center',
  },
  rotuloCard: {
    color: '#94758B',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  nomeSucesso: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#69445D',
  },
  estrelasSucesso: {
    flexDirection: 'row',
    marginTop: 14,
    gap: 5,
  },
  estrelaSucesso: {
    fontSize: 31,
    color: '#D8D2D6',
  },
  estrelaAtiva: {
    color: '#F3A883',
  },
  notaSucesso: {
    color: '#69445D',
    fontSize: 23,
    fontWeight: 'bold',
    marginTop: 8,
  },
  divisor: {
    width: '100%',
    height: 1,
    backgroundColor: '#EEE5EB',
    marginVertical: 20,
  },
  rotuloComentario: {
    alignSelf: 'flex-start',
    color: '#94758B',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 10,
  },
  comentarioSucesso: {
    alignSelf: 'flex-start',
    color: '#555555',
    fontSize: 14,
    lineHeight: 22,
  },
  mensagemFinal: {
    fontSize: 13,
    color: '#7F7380',
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 24,
    marginBottom: 20,
  },
  botaoSucesso: {
    width: '100%',
    backgroundColor: '#69445D',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  botaoSucessoTexto: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  botaoInicio: {
    padding: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  botaoInicioTexto: {
    color: '#69445D',
    fontWeight: '600',
    fontSize: 14,
  },
});