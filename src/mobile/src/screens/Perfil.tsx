
import React, { useCallback, useState } from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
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

// Propriedades da tela
type PerfilProps = {
  token: string;
  onSair: () => void;
  onEditar: (usuario: UsuarioPerfil) => void;
  onHistorico: () => void;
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

// SEPARAR O ENDEREÇO SALVO NO BANCO
function separarEndereco(
  endereco?: string | null
): EnderecoSeparado | null {
  if (!endereco?.trim()) return null;

  let restante = endereco.trim();

  const cepMatch = restante.match(
    /,\s*CEP:\s*(\d{5}-?\d{3})\s*$/i
  );

  if (!cepMatch || cepMatch.index === undefined) {
    return null;
  }

  const numerosCep = cepMatch[1].replace(/\D/g, '');

  const cep =
    `${numerosCep.slice(0, 5)}-` +
    `${numerosCep.slice(5)}`;

  restante = restante.slice(0, cepMatch.index);

  const cidadeMatch = restante.match(
    /,\s*([^,]+)\s*-\s*([A-Za-z]{2})\s*$/
  );

  if (!cidadeMatch || cidadeMatch.index === undefined) {
    return null;
  }

  const cidade = cidadeMatch[1].trim();
  const estado = cidadeMatch[2].toUpperCase();

  restante = restante.slice(0, cidadeMatch.index);

  const bairroMatch = restante.match(/,\s*([^,]+)\s*$/);

  if (!bairroMatch || bairroMatch.index === undefined) {
    return null;
  }

  const bairro = bairroMatch[1].trim();

  restante = restante.slice(0, bairroMatch.index);

  let complemento = '';

  const complementoMatch = restante.match(
    /,\s*Complemento:\s*(.+)$/i
  );

  if (
    complementoMatch &&
    complementoMatch.index !== undefined
  ) {
    complemento = complementoMatch[1].trim();

    restante = restante.slice(
      0,
      complementoMatch.index
    );
  }

  const ultimoSeparador = restante.lastIndexOf(',');

  if (ultimoSeparador < 0) return null;

  const rua = restante.slice(0, ultimoSeparador).trim();

  const numero = restante
    .slice(ultimoSeparador + 1)
    .trim();

  if (
    !rua ||
    !numero ||
    !bairro ||
    !cidade ||
    !estado
  ) {
    return null;
  }

  return {
    cep,
    rua,
    numero,
    complemento,
    bairro,
    cidade,
    estado,
  };
}

// CAMPO PARA EXIBIR INFORMAÇÕES DO PERFIL
function CampoPerfil({
  label,
  valor,
}: {
  label: string;
  valor?: string | null;
}) {
  return (
    <View style={styles.grupoCampo}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.campo}>
        <Text style={styles.valor}>
          {valor?.trim() || 'Não informado'}
        </Text>
      </View>
    </View>
  );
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
            'http://localhost:3000/usuarios/me',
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

        // 2. Buscar avaliações recebidas
        try {
          if (!dados.id_usuario) {
            throw new Error(
              'Não foi possível identificar o usuário.'
            );
          }

          const respostaAvaliacoes = await fetch(
            `http://localhost:3000/avaliacoes/usuario/${dados.id_usuario}`,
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

  // SEPARAR ENDEREÇO
  const enderecoSeparado = separarEndereco(
    usuario?.endereco
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scroll}
    >
      <View style={styles.card}>
        {/* AVATAR */}
        <View style={styles.avatar}>
          <Text style={styles.inicial}>
            {usuario?.nome?.charAt(0).toUpperCase() || 'U'}
          </Text>
        </View>

        {/* TÍTULO */}
        <Text style={styles.titulo}>Meu Perfil</Text>

        <Text style={styles.subtitulo}>
          Suas informações cadastradas
        </Text>

        {/* INFORMAÇÕES PESSOAIS */}
        <Text style={styles.secao}>
          Informações pessoais
        </Text>

        <CampoPerfil
          label="Nome completo"
          valor={usuario?.nome}
        />

        <CampoPerfil
          label="E-mail"
          valor={usuario?.email}
        />

        <CampoPerfil
          label="Telefone"
          valor={formatarTelefone(usuario?.telefone)}
        />

        {/* ENDEREÇO */}
        <Text style={styles.secao}>
          Endereço cadastrado
        </Text>

        {enderecoSeparado ? (
          <>
            <View style={styles.linha}>
              <View style={styles.coluna}>
                <CampoPerfil
                  label="CEP"
                  valor={enderecoSeparado.cep}
                />
              </View>

              <View style={styles.coluna}>
                <CampoPerfil
                  label="Número"
                  valor={enderecoSeparado.numero}
                />
              </View>
            </View>

            <CampoPerfil
              label="Rua / Avenida"
              valor={enderecoSeparado.rua}
            />

            <View style={styles.linha}>
              <View style={styles.coluna}>
                <CampoPerfil
                  label="Bairro"
                  valor={enderecoSeparado.bairro}
                />
              </View>

              <View style={styles.coluna}>
                <CampoPerfil
                  label="Complemento"
                  valor={
                    enderecoSeparado.complemento ||
                    'Não informado'
                  }
                />
              </View>
            </View>

            <View style={styles.linha}>
              <View
                style={[
                  styles.coluna,
                  styles.colunaCidade,
                ]}
              >
                <CampoPerfil
                  label="Cidade"
                  valor={enderecoSeparado.cidade}
                />
              </View>

              <View style={styles.coluna}>
                <CampoPerfil
                  label="Estado"
                  valor={enderecoSeparado.estado}
                />
              </View>
            </View>
          </>
        ) : (
          <CampoPerfil
            label="Endereço completo"
            valor={usuario?.endereco}
          />
        )}

        {/* INFORMAÇÕES DA CONTA */}
        <Text style={styles.secao}>
          Informações da conta
        </Text>

        <CampoPerfil
          label="Data de cadastro"
          valor={formatarData(usuario?.data_cadastro)}
        />

        {/* MINHAS AVALIAÇÕES */}
        <Text style={styles.secao}>
          Minhas avaliações
        </Text>

        {carregandoAvaliacoes ? (
          <View style={styles.estadoAvaliacoes}>
            <ActivityIndicator
              size="small"
              color="#69445D"
            />

            <Text style={styles.textoEstado}>
              Carregando avaliações...
            </Text>
          </View>
        ) : erroAvaliacoes ? (
          <Text style={styles.mensagemVazia}>
            {erroAvaliacoes}
          </Text>
        ) : quantidadeAvaliacoes === 0 ? (
          <View style={styles.cardVazio}>
            <Text style={styles.iconeVazio}>☆</Text>

            <Text style={styles.tituloVazio}>
              Você ainda não recebeu avaliações
            </Text>

            <Text style={styles.textoVazio}>
              Quando alguém avaliar uma entrega concluída,
              ela aparecerá aqui.
            </Text>
          </View>
        ) : (
          <>
            {/* RESUMO DAS AVALIAÇÕES */}
            <View style={styles.resumoAvaliacoes}>
              <Text style={styles.mediaNota}>
                {mediaAvaliacoes.toFixed(1).replace('.', ',')}
              </Text>

              <View style={styles.detalhesMedia}>
                <Estrelas nota={Math.round(mediaAvaliacoes)} />

                <Text style={styles.textoQuantidade}>
                  {quantidadeAvaliacoes}{' '}
                  {quantidadeAvaliacoes === 1
                    ? 'avaliação recebida'
                    : 'avaliações recebidas'}
                </Text>
              </View>
            </View>

            {/* LISTA DE AVALIAÇÕES */}
            {avaliacoes.map((avaliacao) => (
              <View
                key={avaliacao.id_avaliacao}
                style={styles.cardAvaliacao}
              >
                <View style={styles.cabecalhoAvaliacao}>
                  <Estrelas nota={avaliacao.nota} />

                  <Text style={styles.dataAvaliacao}>
                    {formatarData(
                      avaliacao.data_avaliacao
                    )}
                  </Text>
                </View>

                <Text style={styles.identificacaoAvaliador}>
                  Avaliação recebida
                </Text>

                {avaliacao.comentario?.trim() ? (
                  <Text style={styles.comentario}>
                    "{avaliacao.comentario.trim()}"
                  </Text>
                ) : (
                  <Text style={styles.semComentario}>
                    Nenhum comentário foi escrito.
                  </Text>
                )}
              </View>
            ))}
          </>
        )}

        {/* EDITAR PERFIL */}
        <TouchableOpacity
          style={styles.botaoEditar}
          onPress={() => {
            if (usuario) {
              onEditar(usuario);
            }
          }}
          disabled={!usuario}
          activeOpacity={0.8}
        >
          <TouchableOpacity
          style={styles.botaoEditar}
          onPress={onHistorico}
          activeOpacity={0.8}
       >
         <Text style={styles.textoEditar}>
          Meu histórico
         </Text>
       </TouchableOpacity> 
       
          <Text style={styles.textoEditar}>
            Editar perfil
          </Text>
        </TouchableOpacity>

        {/* SAIR DA CONTA */}
        <TouchableOpacity
          style={styles.botaoSair}
          onPress={onSair}
          activeOpacity={0.8}
        >
          <Text style={styles.textoSair}>
            Sair da conta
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

  scroll: {
    alignItems: 'center',
    padding: 20,
    paddingBottom: 40,
  },

  card: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 24,
  },

  avatar: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: '#F0E7ED',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 18,
  },

  inicial: {
    fontSize: 32,
    fontWeight: '700',
    color: '#69445D',
  },

  titulo: {
    fontSize: 28,
    fontWeight: '700',
    color: '#69445D',
    textAlign: 'center',
  },

  subtitulo: {
    fontSize: 14,
    color: '#7F7380',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 24,
  },

  secao: {
    fontSize: 18,
    fontWeight: '600',
    color: '#69445D',
    marginTop: 20,
    marginBottom: 18,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E8DFE5',
  },

  grupoCampo: {
    flex: 1,
    marginBottom: 18,
  },

  label: {
    fontSize: 14,
    color: '#69445D',
    fontWeight: '600',
    marginBottom: 8,
  },

  campo: {
    borderWidth: 1,
    borderColor: '#D8CDD5',
    borderRadius: 10,
    padding: 14,
    backgroundColor: '#FFFDFC',
    minHeight: 52,
    justifyContent: 'center',
  },

  valor: {
    fontSize: 15,
    color: '#333333',
    flexShrink: 1,
  },

  linha: {
    flexDirection: 'row',
    gap: 12,
  },

  coluna: {
    flex: 1,
    minWidth: 0,
  },

  colunaCidade: {
    flex: 2,
  },

  // ESTILOS DAS AVALIAÇÕES
  estadoAvaliacoes: {
    alignItems: 'center',
    padding: 20,
    gap: 10,
  },

  resumoAvaliacoes: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F2F6',
    borderRadius: 12,
    padding: 18,
    marginBottom: 16,
    gap: 16,
  },

  mediaNota: {
    fontSize: 38,
    fontWeight: '700',
    color: '#69445D',
  },

  detalhesMedia: {
    flex: 1,
    gap: 5,
  },

  estrelas: {
    fontSize: 22,
    color: '#E6A23C',
    letterSpacing: 2,
  },

  estrelasVazias: {
    color: '#D8CDD5',
  },

  textoQuantidade: {
    fontSize: 13,
    color: '#7F7380',
  },

  cardAvaliacao: {
    borderWidth: 1,
    borderColor: '#E8DFE5',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    backgroundColor: '#FFFDFC',
  },

  cabecalhoAvaliacao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },

  dataAvaliacao: {
    fontSize: 12,
    color: '#8A7D87',
  },

  identificacaoAvaliador: {
    fontSize: 13,
    fontWeight: '600',
    color: '#69445D',
    marginTop: 8,
  },

  comentario: {
    fontSize: 14,
    color: '#444444',
    lineHeight: 21,
    marginTop: 8,
  },

  semComentario: {
    fontSize: 13,
    color: '#8A7D87',
    fontStyle: 'italic',
    marginTop: 8,
  },

  cardVazio: {
    backgroundColor: '#F8F2F6',
    borderRadius: 12,
    padding: 22,
    alignItems: 'center',
  },

  iconeVazio: {
    fontSize: 34,
    color: '#94758B',
    marginBottom: 8,
  },

  tituloVazio: {
    fontSize: 15,
    fontWeight: '600',
    color: '#69445D',
    textAlign: 'center',
  },

  textoVazio: {
    fontSize: 13,
    color: '#7F7380',
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
  },

  mensagemVazia: {
    fontSize: 14,
    color: '#8A7D87',
    textAlign: 'center',
    padding: 15,
  },

  botaoEditar: {
    backgroundColor: '#69445D',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
    minHeight: 54,
  },

  textoEditar: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },

  botaoSair: {
    borderWidth: 1,
    borderColor: '#69445D',
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    minHeight: 54,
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
});
