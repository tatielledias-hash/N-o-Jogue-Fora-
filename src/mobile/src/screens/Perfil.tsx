
import React, {
  useCallback,
  useState,
} from 'react';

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

// Propriedades da tela
type PerfilProps = {
  token: string;
  onSair: () => void;
  onEditar: (usuario: UsuarioPerfil) => void;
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
function formatarData(
  data?: string | null
): string {
  if (!data) {
    return 'Não informada';
  }

  const dataFormatada = new Date(data);

  if (Number.isNaN(dataFormatada.getTime())) {
    return 'Não informada';
  }

  return dataFormatada.toLocaleDateString('pt-BR');
}

// FORMATAR TELEFONE COM DDD
function formatarTelefone(
  telefone?: string | null
): string {
  if (!telefone?.trim()) {
    return 'Não informado';
  }

  let numeros = telefone.replace(/\D/g, '');

  // Aceitar números brasileiros com código +55
  if (
    numeros.startsWith('55') &&
    (numeros.length === 12 || numeros.length === 13)
  ) {
    numeros = numeros.slice(2);
  }

  // Celular: (19) 99999-9999
  if (numeros.length === 11) {
    return (
      `(${numeros.slice(0, 2)}) ` +
      `${numeros.slice(2, 7)}-` +
      `${numeros.slice(7)}`
    );
  }

  // Telefone fixo: (19) 9999-9999
  if (numeros.length === 10) {
    return (
      `(${numeros.slice(0, 2)}) ` +
      `${numeros.slice(2, 6)}-` +
      `${numeros.slice(6)}`
    );
  }

  // Preservar números em formatos desconhecidos
  return telefone.trim();
}

// SEPARAR O ENDEREÇO SALVO NO BANCO
function separarEndereco(
  endereco?: string | null
): EnderecoSeparado | null {
  if (!endereco?.trim()) {
    return null;
  }

  let restante = endereco.trim();

  // Extrair CEP
  const cepMatch = restante.match(
    /,\s*CEP:\s*(\d{5}-?\d{3})\s*$/i
  );

  if (
    !cepMatch ||
    cepMatch.index === undefined
  ) {
    return null;
  }

  const numerosCep = cepMatch[1].replace(
    /\D/g,
    ''
  );

  const cep =
    `${numerosCep.slice(0, 5)}-` +
    `${numerosCep.slice(5)}`;

  restante = restante.slice(0, cepMatch.index);

  // Extrair cidade e estado
  const cidadeMatch = restante.match(
    /,\s*([^,]+)\s*-\s*([A-Za-z]{2})\s*$/
  );

  if (
    !cidadeMatch ||
    cidadeMatch.index === undefined
  ) {
    return null;
  }

  const cidade = cidadeMatch[1].trim();
  const estado = cidadeMatch[2].toUpperCase();

  restante = restante.slice(
    0,
    cidadeMatch.index
  );

  // Extrair bairro
  const bairroMatch = restante.match(
    /,\s*([^,]+)\s*$/
  );

  if (
    !bairroMatch ||
    bairroMatch.index === undefined
  ) {
    return null;
  }

  const bairro = bairroMatch[1].trim();

  restante = restante.slice(
    0,
    bairroMatch.index
  );

  // Extrair complemento, caso exista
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

  // Separar rua e número
  const ultimoSeparador = restante.lastIndexOf(',');

  if (ultimoSeparador < 0) {
    return null;
  }

  const rua = restante
    .slice(0, ultimoSeparador)
    .trim();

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
      <Text style={styles.label}>
        {label}
      </Text>

      <View style={styles.campo}>
        <Text style={styles.valor}>
          {valor?.trim() || 'Não informado'}
        </Text>
      </View>
    </View>
  );
}

export default function PerfilScreen({
  token,
  onSair,
  onEditar,
}: PerfilProps) {
  const [usuario, setUsuario] =
    useState<UsuarioPerfil | null>(null);

  const [carregando, setCarregando] =
    useState(true);

  const [erro, setErro] = useState('');

  // BUSCAR DADOS AO ABRIR OU RETORNAR AO PERFIL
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

          const dados =
            (await resposta.json()) as
              UsuarioPerfil & RespostaApi;

          if (!resposta.ok) {
            if (resposta.status === 401) {
              throw new Error(
                'Sua sessão expirou. Faça login novamente.'
              );
            }

            const mensagem = Array.isArray(
              dados.message
            )
              ? dados.message.join(', ')
              : dados.message;

            throw new Error(
              mensagem ||
                'Não foi possível carregar seu perfil.'
            );
          }

          if (ativo) {
            setUsuario(dados);
          }
        } catch (error: unknown) {
          if (
            !ativo ||
            controlador.signal.aborted
          ) {
            return;
          }

          if (error instanceof TypeError) {
            setErro(
              'Não foi possível conectar ao servidor.'
            );
          } else if (error instanceof Error) {
            setErro(error.message);
          } else {
            setErro(
              'Erro ao carregar o perfil.'
            );
          }
        } finally {
          if (ativo) {
            setCarregando(false);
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

  // ESTADO DE CARREGAMENTO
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

  // ESTADO DE ERRO
  if (erro) {
    return (
      <View style={styles.estado}>
        <Text style={styles.titulo}>
          Meu Perfil
        </Text>

        <Text style={styles.erro}>
          {erro}
        </Text>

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

  // Separar endereço para exibição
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
        <Text style={styles.titulo}>
          Meu Perfil
        </Text>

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
          valor={formatarTelefone(
            usuario?.telefone
          )}
        />

        {/* ENDEREÇO */}
        <Text style={styles.secao}>
          Endereço cadastrado
        </Text>

        {enderecoSeparado ? (
          <>
            {/* CEP E NÚMERO */}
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

            {/* RUA */}
            <CampoPerfil
              label="Rua / Avenida"
              valor={enderecoSeparado.rua}
            />

            {/* BAIRRO E COMPLEMENTO */}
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

            {/* CIDADE E ESTADO */}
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
          // Preservar endereços salvos em formatos antigos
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
          valor={formatarData(
            usuario?.data_cadastro
          )}
        />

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
