import React, { useCallback, useState } from 'react';

import { API_URL } from '../services/api';

console.log('ENDEREÇO DA API:', API_URL);
console.log('TELA PERFIL CARREGADA');

import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';

// Dados do usuário retornados pelo backend
export type UsuarioPerfil = {
  id_usuario?: number;
  nome: string;
  email: string;
  telefone?: string | null;
  endereco?: string | null;
  data_cadastro?: string | null;
  saldo_fichas?: number;
};

// Estrutura de uma avaliação recebida do backend
type Avaliacao = {
  id_avaliacao: number;
  nota: number;
  comentario?: string | null;
  data_avaliacao: string;
  id_usuario_avaliador: number;
  id_usuario_avaliado: number;
  id_reserva: number;
};

type ResgateNotificacao = {
  id_reserva: number;
  status: string;
  eh_doador: boolean;
};

// Propriedades da tela
type PerfilProps = {
  token: string;
  onSair: () => void;
  onEditar: (usuario: UsuarioPerfil) => void;
  onHistorico: (abaInicial?: 'Doações' | 'Resgates' | 'Fichas') => void;
  onMinhasDoacoes?: () => void;
  onMinhasSolicitacoes: () => void;
};

// Mensagens retornadas pela API
type RespostaApi = {
  message?: string | string[];
};

// Estrutura do endereço separado
type EnderecoSeparado = {
  cep: string;
  rua: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  estado: string;
};

// FORMATAR DATA DE CADASTRO
function formatarData(data?: string | null): string {
  if (!data) return 'Não informada';

  const dataFormatada = new Date(data);

  if (Number.isNaN(dataFormatada.getTime())) {
    return 'Não informada';
  }

  return dataFormatada.toLocaleDateString('pt-BR');
}

// FORMATAR TELEFONE COM DDD
function formatarTelefone(telefone?: string | null): string {
  if (!telefone?.trim()) return 'Não informado';

  let numeros = telefone.replace(/\D/g, '');

  if (
    numeros.startsWith('55') &&
    (numeros.length === 12 || numeros.length === 13)
  ) {
    numeros = numeros.slice(2);
  }

  if (numeros.length === 11) {
    return (
      `(${numeros.slice(0, 2)}) ` +
      `${numeros.slice(2, 7)}-` +
      `${numeros.slice(7)}`
    );
  }

  if (numeros.length === 10) {
    return (
      `(${numeros.slice(0, 2)}) ` +
      `${numeros.slice(2, 6)}-` +
      `${numeros.slice(6)}`
    );
  }

  return telefone.trim();
}

// EXIBIR ESTRELAS DA AVALIAÇÃO
function Estrelas({ nota }: { nota: number }) {
  return (
    <Text style={styles.estrelas}>
      {'★'.repeat(Math.max(0, Math.min(5, nota)))}
      <Text style={styles.estrelasVazias}>
        {'☆'.repeat(Math.max(0, 5 - Math.min(5, nota)))}
      </Text>
    </Text>
  );
}

export default function PerfilScreen({
  token,
  onSair,
  onEditar,
  onHistorico,
  onMinhasDoacoes,
  onMinhasSolicitacoes,
}: PerfilProps) {
  const [usuario, setUsuario] =
    useState<UsuarioPerfil | null>(null);

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const [avaliacoes, setAvaliacoes] =
    useState<Avaliacao[]>([]);

  const [carregandoAvaliacoes, setCarregandoAvaliacoes] =
    useState(false);

  const [erroAvaliacoes, setErroAvaliacoes] =
    useState('');

  const [solicitacoesPendentes, setSolicitacoesPendentes] = useState(0);
  const [modalRegrasVisivel, setModalRegrasVisivel] = useState(false);

  // BUSCAR PERFIL E AVALIAÇÕES AO ABRIR A TELA
  useFocusEffect(
    useCallback(() => {
      if (!token) {
        setErro(
          'Sessão não encontrada. Faça login novamente.'
        );
        setCarregando(false);
        return;
      }

      let ativo = true;
      const controlador = new AbortController();

      async function carregarPerfil(): Promise<void> {
        setCarregando(true);
        setErro('');
        setErroAvaliacoes('');
        setCarregandoAvaliacoes(true);
        setAvaliacoes([]);

        // 1. Buscar dados do perfil
        let dados: UsuarioPerfil & RespostaApi;

        try {
          const resposta = await fetch(
            `${API_URL}/usuarios/me`,
            {
              method: 'GET',
              headers: {
                Authorization: `Bearer ${token}`,
              },
              signal: controlador.signal,
            }
          );

          dados = (await resposta.json()) as
            UsuarioPerfil & RespostaApi;

          if (!resposta.ok) {
            if (resposta.status === 401) {
              throw new Error(
                'Sua sessão expirou. Faça login novamente.'
              );
            }

            const mensagem = Array.isArray(dados.message)
              ? dados.message.join(', ')
              : dados.message;

            throw new Error(
              mensagem || 'Não foi possível carregar seu perfil.'
            );
          }

          if (!ativo) return;

          setUsuario(dados);
        } catch (error: unknown) {
          if (!ativo || controlador.signal.aborted) return;

          if (error instanceof TypeError) {
            setErro('Não foi possível conectar ao servidor.');
          } else if (error instanceof Error) {
            setErro(error.message);
          } else {
            setErro('Erro ao carregar o perfil.');
          }

          setCarregando(false);
          setCarregandoAvaliacoes(false);
          return;
        }

        setCarregando(false);

        // Buscar solicitações recebidas nas minhas doações
        try {
          const respostaResgates = await fetch(
            `${API_URL}/resgates/meus`,
            {
              method: 'GET',
              headers: {
                Authorization: `Bearer ${token}`,
              },
              signal: controlador.signal,
            }
          );

          if (!respostaResgates.ok) {
            throw new Error('Não foi possível consultar as solicitações.');
          }

          const dadosResgates = await respostaResgates.json();

          const listaResgates: ResgateNotificacao[] =
            Array.isArray(dadosResgates)
              ? dadosResgates
              : dadosResgates.dados ?? [];

          if (!ativo) return;

          const pendentes = listaResgates.filter(
            (resgate) =>
              resgate.eh_doador &&
              resgate.status?.trim().toUpperCase() === 'PENDENTE'
          );

          setSolicitacoesPendentes(pendentes.length);
        } catch (error) {
          if (!ativo || controlador.signal.aborted) return;
          console.error('Erro ao consultar solicitações:', error);
        }

        // 2. Buscar avaliações recebidas
        try {
          if (!dados.id_usuario) {
            throw new Error(
              'Não foi possível identificar o usuário.'
            );
          }

          const respostaAvaliacoes = await fetch(
            `${API_URL}/avaliacoes/usuario/${dados.id_usuario}`,
            {
              method: 'GET',
              headers: {
                Authorization: `Bearer ${token}`,
              },
              signal: controlador.signal,
            }
          );

          if (!respostaAvaliacoes.ok) {
            throw new Error(
              'Não foi possível carregar suas avaliações.'
            );
          }

          const dadosAvaliacoes =
            await respostaAvaliacoes.json();

          if (!ativo) return;

          setAvaliacoes(
            Array.isArray(dadosAvaliacoes)
              ? dadosAvaliacoes
              : []
          );
        } catch (error: unknown) {
          if (!ativo || controlador.signal.aborted) return;

          setErroAvaliacoes(
            error instanceof Error
              ? error.message
              : 'Erro ao carregar avaliações.'
          );
        } finally {
          if (ativo) {
            setCarregandoAvaliacoes(false);
          }
        }
      }

      void carregarPerfil();

      return () => {
        ativo = false;
        controlador.abort();
      };
    }, [token])
  );

  // ESTADO DE CARREGAMENTO DO PERFIL
  if (carregando) {
    return (
      <View style={styles.estado}>
        <ActivityIndicator
          size="large"
          color="#69445D"
        />

        <Text style={styles.textoEstado}>
          Carregando seu perfil...
        </Text>
      </View>
    );
  }

  // ESTADO DE ERRO DO PERFIL
  if (erro) {
    return (
      <View style={styles.estado}>
        <Text style={styles.titulo}>Meu Perfil</Text>

        <Text style={styles.erro}>{erro}</Text>

        <TouchableOpacity
          style={styles.botaoSair}
          onPress={onSair}
        >
          <Text style={styles.textoSair}>
            Voltar para Login
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // CALCULAR MÉDIA DAS AVALIAÇÕES
  const quantidadeAvaliacoes = avaliacoes.length;

  const mediaAvaliacoes =
    quantidadeAvaliacoes > 0
      ? avaliacoes.reduce(
        (total, avaliacao) =>
          total + Number(avaliacao.nota || 0),
        0
      ) / quantidadeAvaliacoes
      : 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scroll}
    >
      {/* DADOS DO USUÁRIO */}
      <View style={styles.profileSection}>
        <View style={styles.avatar}>
          <Text style={styles.inicial}>
            {usuario?.nome?.charAt(0).toUpperCase() || 'U'}
          </Text>
        </View>

        <Text style={styles.nomeUsuario}>
          {usuario?.nome || 'Usuário'}
        </Text>

        {carregandoAvaliacoes ? (
          <ActivityIndicator color="#E6A23C" />
        ) : (
          <View style={styles.avaliacao}>
            <Estrelas nota={Math.round(mediaAvaliacoes)} />
            <Text style={styles.textoAvaliacao}>
              {mediaAvaliacoes.toFixed(1).replace('.', ',')} (
              {quantidadeAvaliacoes} avaliações)
            </Text>
          </View>
        )}
      </View>

      {/* SALDO DE FICHAS */}
      <TouchableOpacity
        style={styles.saldoCard}
        onPress={() => onHistorico('Fichas')}
        activeOpacity={0.75}
        accessibilityRole="button"
        accessibilityLabel="Ver extrato de fichas"
      >
        <TouchableOpacity
          style={styles.botaoInterrogacaoFichas}
          activeOpacity={0.75}
          onPress={() => setModalRegrasVisivel(true)}
          accessibilityLabel="Como funcionam as fichas e o prazo de 48h"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.textoInterrogacaoFichas}>?</Text>
        </TouchableOpacity>

        <Text style={styles.saldoLabel}>
          Saldo de fichas
        </Text>

        <Text style={styles.saldoValor}>
          {usuario?.saldo_fichas ?? '—'}
        </Text>

        <Text style={styles.saldoDescricao}>
          Fichas disponíveis ›
        </Text>
      </TouchableOpacity>

      {/* MENU */}
      <View style={styles.menu}>
        <Text style={styles.menuTitulo}>
          Minha conta
        </Text>

        {/* GERENCIAR MINHAS DOAÇÕES */}
        {onMinhasDoacoes && (
          <TouchableOpacity
            style={styles.menuItem}
            onPress={onMinhasDoacoes}
            activeOpacity={0.7}
          >
            <Text style={styles.menuIcone}>⇄</Text>

            <Text style={styles.menuTexto}>
              Gerenciar minhas doações
            </Text>

            {solicitacoesPendentes > 0 && (
              <View style={styles.badgeNotificacao}>
                <Text style={styles.textoBadge}>
                  {solicitacoesPendentes > 99 ? '99+' : solicitacoesPendentes}
                </Text>
              </View>
            )}

            <Text style={styles.seta}>›</Text>
          </TouchableOpacity>
        )}

        <View style={styles.divisor} />

        {/* MINHAS SOLICITAÇÕES */}
        <TouchableOpacity
          style={styles.menuItem}
          onPress={onMinhasSolicitacoes}
          activeOpacity={0.7}
        >
          <Text style={styles.menuIcone}>♡</Text>
          <Text style={styles.menuTexto}>
            Minhas solicitações
          </Text>
          <Text style={styles.seta}>›</Text>
        </TouchableOpacity>

        <View style={styles.divisor} />

        {/* MEU HISTÓRICO */}
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => onHistorico()}
          activeOpacity={0.7}
        >
          <Text style={styles.menuIcone}>◷</Text>
          <Text style={styles.menuTexto}>
            Meu histórico
          </Text>
          <Text style={styles.seta}>›</Text>
        </TouchableOpacity>
      </View>

      {/* AVALIAÇÕES RECEBIDAS */}
      <View style={styles.menu}>
        <Text style={styles.menuTitulo}>
          Avaliações
        </Text>

        {erroAvaliacoes ? (
          <Text style={styles.textoAvaliacao}>
            {erroAvaliacoes}
          </Text>
        ) : quantidadeAvaliacoes === 0 ? (
          <Text style={styles.textoAvaliacao}>
            Você ainda não recebeu avaliações.
          </Text>
        ) : (
          avaliacoes.map((avaliacao) => (
            <View
              key={avaliacao.id_avaliacao}
              style={styles.cardAvaliacao}
            >
              <Estrelas nota={avaliacao.nota} />

              <Text style={styles.textoAvaliacao}>
                {avaliacao.comentario || 'Avaliação recebida'}
              </Text>
            </View>
          ))
        )}
      </View>

      {/* EDITAR PERFIL */}
      <TouchableOpacity
        style={styles.botaoEditar}
        onPress={() => usuario && onEditar(usuario)}
      >
        <Text style={styles.textoEditar}>
          Editar perfil
        </Text>
      </TouchableOpacity>

      {/* SAIR */}
      <TouchableOpacity
        style={styles.botaoSair}
        onPress={onSair}
      >
        <Text style={styles.textoSair}>
          Sair da conta
        </Text>
      </TouchableOpacity>

      <Modal
        visible={modalRegrasVisivel}
        transparent
        animationType="fade"
        onRequestClose={() => setModalRegrasVisivel(false)}
      >
        <TouchableOpacity
          style={styles.backdropModal}
          activeOpacity={1}
          onPress={() => setModalRegrasVisivel(false)}
        >
          <TouchableOpacity
            style={styles.caixaModalRegras}
            activeOpacity={1}
            onPress={() => {}}
          >
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalTopo}>
                <View>
                  <Text style={styles.modalTag}>COMO FUNCIONA</Text>
                  <Text style={styles.tituloModalRegras}>
                    Fichas e regra das 48h
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.botaoFecharX}
                  activeOpacity={0.75}
                  onPress={() => setModalRegrasVisivel(false)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={styles.textoFecharX}>✕</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.topicoRoxo}>
                <Text style={styles.subtituloTopicoRoxo}>
                  Como ganhar fichas
                </Text>
                <Text style={styles.textoTopico}>
                  Ao concluir doações e validar entregas no app, você
                  acumula fichas para solicitar novos itens no catálogo.
                </Text>
              </View>

              <View style={styles.divisorPopup} />

              <View style={styles.topicoCoral}>
                <Text style={styles.subtituloTopicoCoral}>
                  Prazo de 48 horas
                </Text>
                <Text style={styles.textoTopico}>
                  Após 48 horas publicada sem resgate, a doação passa a
                  ter resgate gratuito, sem consumir ficha.
                </Text>
              </View>

              <TouchableOpacity
                style={styles.botaoFecharModal}
                activeOpacity={0.85}
                onPress={() => setModalRegrasVisivel(false)}
              >
                <Text style={styles.textoBotaoFecharModal}>
                  Entendi
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFDFC',
  },
  scroll: {
    paddingBottom: 35,
  },
  header: {
    backgroundColor: '#69445D',
    paddingVertical: 25,
    paddingHorizontal: 20,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
  },
  profileSection: {
    alignItems: 'center',
    padding: 25,
  },
  avatar: {
    width: 85,
    height: 85,
    borderRadius: 43,
    backgroundColor: '#F0E7ED',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  inicial: {
    fontSize: 34,
    fontWeight: '700',
    color: '#69445D',
  },
  nomeUsuario: {
    fontSize: 22,
    fontWeight: '700',
    color: '#352B31',
  },
  avaliacao: {
    alignItems: 'center',
    marginTop: 8,
  },
  estrelas: {
    fontSize: 22,
    color: '#E6A23C',
    letterSpacing: 2,
  },
  estrelasVazias: {
    color: '#D8CDD5',
  },
  textoAvaliacao: {
    fontSize: 13,
    color: '#7F7380',
    marginTop: 5,
  },
  saldoCard: {
    position: 'relative',
    backgroundColor: '#F0E7ED',
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  botaoInterrogacaoFichas: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: '#69445D',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
  },
  textoInterrogacaoFichas: {
    fontSize: 13,
    fontWeight: '700',
    color: '#69445D',
    lineHeight: 15,
  },
  saldoLabel: {
    fontSize: 16,
    color: '#69445D',
    fontWeight: '600',
  },
  saldoValor: {
    fontSize: 38,
    fontWeight: '700',
    color: '#69445D',
    marginVertical: 5,
  },
  saldoDescricao: {
    color: '#7F7380',
    fontSize: 13,
  },
  titulo: {
    fontSize: 24,
    fontWeight: '700',
    color: '#69445D',
    textAlign: 'center',
  },
  menu: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 22,
    padding: 18,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#EEE5EB',
  },
  menuTitulo: {
    fontSize: 17,
    fontWeight: '700',
    color: '#69445D',
    marginBottom: 12,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
  },
  menuIcone: {
    fontSize: 22,
    color: '#69445D',
    width: 38,
  },
  menuTexto: {
    flex: 1,
    fontSize: 15,
    color: '#352B31',
  },
  seta: {
    fontSize: 25,
    color: '#94758B',
  },
  divisor: {
    height: 1,
    backgroundColor: '#EEE5EB',
  },
  cardAvaliacao: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE5EB',
  },
  botaoEditar: {
    backgroundColor: '#69445D',
    marginHorizontal: 20,
    marginTop: 22,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  textoEditar: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  botaoSair: {
    borderWidth: 1,
    borderColor: '#69445D',
    marginHorizontal: 20,
    marginTop: 12,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  textoSair: {
    color: '#69445D',
    fontSize: 16,
    fontWeight: '600',
  },
  estado: {
    flex: 1,
    backgroundColor: '#FFFDFC',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 18,
  },
  textoEstado: {
    fontSize: 15,
    color: '#69445D',
    textAlign: 'center',
  },
  erro: {
    fontSize: 15,
    color: '#C62828',
    textAlign: 'center',
  },
  badgeNotificacao: {
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    borderRadius: 11,
    backgroundColor: '#D93025',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  textoBadge: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  backdropModal: {
    flex: 1,
    backgroundColor: 'rgba(53, 43, 49, 0.5)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  caixaModalRegras: {
    backgroundColor: '#FFFDFC',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EEE5EB',
    padding: 22,
    maxHeight: '82%',
    elevation: 6,
  },
  modalTopo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  modalTag: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: '#8E7DBE',
    marginBottom: 4,
  },
  tituloModalRegras: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#69445D',
  },
  botaoFecharX: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F0E9ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoFecharX: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#69445D',
  },
  topicoRoxo: {
    borderLeftWidth: 3,
    borderLeftColor: '#69445D',
    paddingLeft: 14,
    paddingVertical: 2,
  },
  subtituloTopicoRoxo: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#69445D',
    marginBottom: 5,
  },
  divisorPopup: {
    height: 1,
    backgroundColor: '#EEE5EB',
    marginVertical: 16,
  },
  topicoCoral: {
    borderLeftWidth: 3,
    borderLeftColor: '#FF6B5A',
    paddingLeft: 14,
    paddingVertical: 2,
  },
  subtituloTopicoCoral: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FF6B5A',
    marginBottom: 5,
  },
  textoTopico: {
    fontSize: 14,
    lineHeight: 21,
    color: '#352B31',
  },
  botaoFecharModal: {
    marginTop: 22,
    backgroundColor: '#69445D',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  textoBotaoFecharModal: {
    color: '#FFFDFC',
    fontSize: 15,
    fontWeight: 'bold',
  },
});