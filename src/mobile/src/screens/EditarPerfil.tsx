
import React, { useEffect, useState } from 'react';
import { API_URL } from '../services/api';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';

import type { UsuarioPerfil } from './Perfil';

// Estrutura do endereço
type EnderecoSeparado = {
  cep: string;
  rua: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  estado: string;
};

// Propriedades recebidas pela tela
type EditarPerfilProps = {
  usuario: UsuarioPerfil;
  token: string;
  onSalvar: () => void;
  onCancelar: () => void;
};

// Resposta do ViaCEP
type RespostaViaCep = {
  cep?: string;
  logradouro?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
  erro?: boolean;
};

// Mensagens retornadas pelo backend
type RespostaApi = {
  message?: string | string[];
};

// FORMATAR TELEFONE COM DDD
function formatarTelefone(valor: string): string {
  const numeros = valor.replace(/\D/g, '').slice(0, 11);

  if (numeros.length === 0) {
    return '';
  }

  if (numeros.length <= 2) {
    return `(${numeros}`;
  }

  if (numeros.length <= 6) {
    return `(${numeros.slice(0, 2)}) ${numeros.slice(2)}`;
  }

  const tamanhoPrimeiraParte =
    numeros.length === 11 ? 5 : 4;

  return (
    `(${numeros.slice(0, 2)}) ` +
    `${numeros.slice(2, 2 + tamanhoPrimeiraParte)}-` +
    `${numeros.slice(2 + tamanhoPrimeiraParte)}`
  );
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

  const numerosCep = cepMatch[1].replace(/\D/g, '');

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

  restante = restante.slice(0, cidadeMatch.index);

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

  restante = restante.slice(0, bairroMatch.index);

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

export default function EditarPerfilScreen({
  usuario,
  token,
  onSalvar,
  onCancelar,
}: EditarPerfilProps) {
  // Recuperar endereço cadastrado
  const enderecoInicial = separarEndereco(
    usuario.endereco
  );

  // Dados pessoais
  const [nome, setNome] = useState<string>(
    usuario.nome || ''
  );

  // Carregar telefone já formatado
  const [telefone, setTelefone] = useState<string>(
    formatarTelefone(usuario.telefone || '')
  );

  // Endereço separado
  const [cep, setCep] = useState<string>(
    enderecoInicial?.cep || ''
  );

  const [rua, setRua] = useState<string>(
    enderecoInicial?.rua || ''
  );

  const [numero, setNumero] = useState<string>(
    enderecoInicial?.numero || ''
  );

  const [complemento, setComplemento] = useState<string>(
    enderecoInicial?.complemento || ''
  );

  const [bairro, setBairro] = useState<string>(
    enderecoInicial?.bairro || ''
  );

  const [cidade, setCidade] = useState<string>(
    enderecoInicial?.cidade || ''
  );

  const [estado, setEstado] = useState<string>(
    enderecoInicial?.estado || ''
  );

  // Suporte para endereços em formatos antigos
  const [modoEndereco, setModoEndereco] =
    useState<'separado' | 'completo'>(
      enderecoInicial ? 'separado' : 'completo'
    );

  const [enderecoCompleto, setEnderecoCompleto] =
    useState<string>(usuario.endereco || '');

  // Consulta do CEP
  const [cepParaConsulta, setCepParaConsulta] =
    useState<string>('');

  const [buscandoCep, setBuscandoCep] =
    useState<boolean>(false);

  const [mensagemCep, setMensagemCep] =
    useState<string>('');

  // Controle de atualização
  const [carregando, setCarregando] =
    useState<boolean>(false);

  const [erro, setErro] = useState<string>('');

  // ATUALIZAR TELEFONE COM MÁSCARA
  function atualizarTelefone(valor: string): void {
    setTelefone(formatarTelefone(valor));
  }

  // FORMATAR CEP
  function atualizarCep(valor: string): void {
    const numeros = valor
      .replace(/\D/g, '')
      .slice(0, 8);

    const formatado =
      numeros.length > 5
        ? `${numeros.slice(0, 5)}-${numeros.slice(5)}`
        : numeros;

    if (formatado !== cep) {
      setRua('');
      setBairro('');
      setCidade('');
      setEstado('');
    }

    setCep(formatado);
    setMensagemCep('');

    // Consultar apenas quando modificar o CEP
    setCepParaConsulta(
      numeros.length === 8 ? numeros : ''
    );
  }

  // CONSULTAR ENDEREÇO PELO VIACEP
  useEffect(() => {
    if (cepParaConsulta.length !== 8) {
      setBuscandoCep(false);
      return;
    }

    let ativo = true;
    const controlador = new AbortController();

    setBuscandoCep(true);
    setMensagemCep('');

    const tempo = setTimeout(async () => {
      try {
        const resposta = await fetch(
          `https://viacep.com.br/ws/${cepParaConsulta}/json/`,
          {
            signal: controlador.signal,
          }
        );

        if (!resposta.ok) {
          throw new Error(
            'Falha ao consultar o CEP.'
          );
        }

        const dados =
          (await resposta.json()) as RespostaViaCep;

        if (!ativo) {
          return;
        }

        if (dados.erro) {
          setMensagemCep(
            'CEP não encontrado. Preencha o endereço manualmente.'
          );
          return;
        }

        setRua(dados.logradouro || '');
        setBairro(dados.bairro || '');
        setCidade(dados.localidade || '');
        setEstado(dados.uf || '');

        setMensagemCep(
          'Endereço encontrado! Confira os dados e o número.'
        );
      } catch {
        if (!ativo || controlador.signal.aborted) {
          return;
        }

        setMensagemCep(
          'Não foi possível consultar o CEP. Preencha manualmente.'
        );
      } finally {
        if (ativo) {
          setBuscandoCep(false);
        }
      }
    }, 400);

    return () => {
      ativo = false;
      clearTimeout(tempo);
      controlador.abort();
    };
  }, [cepParaConsulta]);

  // SALVAR ALTERAÇÕES NO BACKEND
  async function salvarAlteracoes(): Promise<void> {
    if (carregando || buscandoCep) {
      return;
    }

    setErro('');

    // Validar sessão
    if (!token) {
      setErro(
        'Sessão não encontrada. Faça login novamente.'
      );
      return;
    }

    // Validar nome
    if (!nome.trim()) {
      setErro('Informe seu nome completo.');
      return;
    }

    // Validar telefone, quando informado
    const numerosTelefone = telefone.replace(/\D/g, '');

    if (
      numerosTelefone.length > 0 &&
      numerosTelefone.length !== 10 &&
      numerosTelefone.length !== 11
    ) {
      setErro(
        'Informe um telefone válido com DDD e 10 ou 11 números.'
      );
      return;
    }

    let enderecoAtualizado = '';

    // Validar endereço com campos separados
    if (modoEndereco === 'separado') {
      if (
        cep.replace(/\D/g, '').length !== 8 ||
        !rua.trim() ||
        !numero.trim() ||
        !bairro.trim() ||
        !cidade.trim() ||
        !estado.trim()
      ) {
        setErro(
          'Preencha todos os campos obrigatórios do endereço.'
        );
        return;
      }

      if (!/^[A-Za-z]{2}$/.test(estado.trim())) {
        setErro(
          'Informe a sigla do estado com duas letras.'
        );
        return;
      }

      enderecoAtualizado = [
        `${rua.trim()}, ${numero.trim()}`,

        complemento.trim()
          ? `Complemento: ${complemento.trim()}`
          : null,

        bairro.trim(),

        `${cidade.trim()} - ${estado.trim().toUpperCase()}`,

        `CEP: ${cep}`,
      ]
        .filter(Boolean)
        .join(', ');
    } else {
      // Preservar endereço em formato antigo
      enderecoAtualizado = enderecoCompleto.trim();

      if (!enderecoAtualizado) {
        setErro('Informe seu endereço.');
        return;
      }
    }

    if (enderecoAtualizado.length > 255) {
      setErro(
        'O endereço está muito longo. Resuma as informações.'
      );
      return;
    }

    setCarregando(true);

    try {
      // Utiliza a URL centralizada do projeto,
      // compatível com a versão web.
      const resposta = await fetch(
        `${API_URL}/usuarios/me`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            nome: nome.trim(),
            telefone: telefone.trim(),
            endereco: enderecoAtualizado,
          }),
        }
      );

      let dados: RespostaApi = {};

      try {
        dados =
          (await resposta.json()) as RespostaApi;
      } catch {
        dados = {};
      }

      if (!resposta.ok) {
        const mensagem = Array.isArray(dados.message)
          ? dados.message.join(', ')
          : dados.message;

        throw new Error(
          resposta.status === 401
            ? 'Sua sessão expirou. Faça login novamente.'
            : mensagem ||
                'Não foi possível atualizar o perfil.'
        );
      }

      // Retornar para o Perfil atualizado
      onSalvar();
    } catch (error: unknown) {
      if (error instanceof TypeError) {
        setErro(
          'Não foi possível conectar ao servidor.'
        );
      } else if (error instanceof Error) {
        setErro(error.message);
      } else {
        setErro(
          'Ocorreu um erro ao atualizar o perfil.'
        );
      }
    } finally {
      setCarregando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={
        Platform.OS === 'ios' ? 'padding' : undefined
      }
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Text style={styles.titulo}>
            Editar Perfil
          </Text>

          <Text style={styles.subtitulo}>
            Atualize suas informações pessoais
          </Text>

          {/* DADOS PESSOAIS */}
          <Text style={styles.secao}>
            Dados pessoais
          </Text>

          <Text style={styles.label}>
            Nome completo *
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Seu nome completo"
            placeholderTextColor="#A8A0A6"
            value={nome}
            onChangeText={setNome}
            autoCapitalize="words"
            maxLength={120}
            editable={!carregando}
          />

          <Text style={styles.label}>
            E-mail
          </Text>

          <View style={styles.campoBloqueado}>
            <Text style={styles.textoBloqueado}>
              {usuario.email}
            </Text>
          </View>

          <Text style={styles.ajuda}>
            A alteração do e-mail ficará disponível em outra etapa.
          </Text>

          <Text style={styles.label}>
            Telefone (opcional)
          </Text>

          <TextInput
            style={styles.input}
            placeholder="(19) 99999-9999"
            placeholderTextColor="#A8A0A6"
            keyboardType="phone-pad"
            value={telefone}
            onChangeText={atualizarTelefone}
            maxLength={15}
            editable={!carregando}
          />

          {/* ENDEREÇO */}
          <Text style={styles.secao}>
            Seu endereço
          </Text>

          {modoEndereco === 'completo' ? (
            <>
              <Text style={styles.ajuda}>
                Seu endereço foi salvo em um formato diferente.
                Você pode mantê-lo ou atualizar usando o CEP.
              </Text>

              <Text style={styles.label}>
                Endereço completo *
              </Text>

              <TextInput
                style={[
                  styles.input,
                  styles.inputMultilinha,
                ]}
                placeholder="Informe seu endereço"
                placeholderTextColor="#A8A0A6"
                multiline
                value={enderecoCompleto}
                onChangeText={setEnderecoCompleto}
                maxLength={255}
                editable={!carregando}
              />

              <TouchableOpacity
                onPress={() => {
                  setModoEndereco('separado');
                  setMensagemCep('');
                }}
                disabled={carregando}
              >
                <Text style={styles.link}>
                  Atualizar endereço usando CEP
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.label}>
                CEP *
              </Text>

              <TextInput
                style={styles.input}
                placeholder="00000-000"
                placeholderTextColor="#A8A0A6"
                keyboardType="numeric"
                value={cep}
                onChangeText={atualizarCep}
                maxLength={9}
                editable={!carregando}
              />

              {buscandoCep && (
                <View style={styles.statusCep}>
                  <ActivityIndicator
                    size="small"
                    color="#69445D"
                  />

                  <Text style={styles.ajudaStatus}>
                    Buscando endereço...
                  </Text>
                </View>
              )}

              {!!mensagemCep && !buscandoCep && (
                <Text style={styles.ajuda}>
                  {mensagemCep}
                </Text>
              )}

              <Text style={styles.label}>
                Rua / Avenida *
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Nome da rua ou avenida"
                placeholderTextColor="#A8A0A6"
                value={rua}
                onChangeText={setRua}
                maxLength={120}
                editable={!carregando}
              />

              <View style={styles.linha}>
                <View style={styles.coluna}>
                  <Text style={styles.label}>
                    Número *
                  </Text>

                  <TextInput
                    style={styles.input}
                    placeholder="Ex.: 123"
                    placeholderTextColor="#A8A0A6"
                    keyboardType="numeric"
                    value={numero}
                    onChangeText={setNumero}
                    maxLength={12}
                    editable={!carregando}
                  />
                </View>

                <View style={styles.coluna}>
                  <Text style={styles.label}>
                    Complemento
                  </Text>

                  <TextInput
                    style={styles.input}
                    placeholder="Ex.: Apto 12"
                    placeholderTextColor="#A8A0A6"
                    value={complemento}
                    onChangeText={setComplemento}
                    maxLength={50}
                    editable={!carregando}
                  />
                </View>
              </View>

              <Text style={styles.label}>
                Bairro *
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Nome do bairro"
                placeholderTextColor="#A8A0A6"
                value={bairro}
                onChangeText={setBairro}
                maxLength={80}
                editable={!carregando}
              />

              <View style={styles.linha}>
                <View
                  style={[
                    styles.coluna,
                    styles.colunaCidade,
                  ]}
                >
                  <Text style={styles.label}>
                    Cidade *
                  </Text>

                  <TextInput
                    style={styles.input}
                    placeholder="Sua cidade"
                    placeholderTextColor="#A8A0A6"
                    value={cidade}
                    onChangeText={setCidade}
                    maxLength={80}
                    editable={!carregando}
                  />
                </View>

                <View style={styles.coluna}>
                  <Text style={styles.label}>
                    Estado *
                  </Text>

                  <TextInput
                    style={styles.input}
                    placeholder="SP"
                    placeholderTextColor="#A8A0A6"
                    value={estado}
                    onChangeText={(valor: string) => {
                      setEstado(
                        valor
                          .replace(/[^a-zA-Z]/g, '')
                          .toUpperCase()
                      );
                    }}
                    maxLength={2}
                    editable={!carregando}
                  />
                </View>
              </View>
            </>
          )}

          {/* MENSAGEM DE ERRO */}
          {!!erro && (
            <Text style={styles.erro}>
              {erro}
            </Text>
          )}

          {/* SALVAR ALTERAÇÕES */}
          <TouchableOpacity
            style={[
              styles.botao,
              (carregando || buscandoCep) &&
                styles.desabilitado,
            ]}
            onPress={salvarAlteracoes}
            disabled={carregando || buscandoCep}
            activeOpacity={0.8}
          >
            {carregando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.textoBotao}>
                Salvar alterações
              </Text>
            )}
          </TouchableOpacity>

          {/* CANCELAR */}
          <TouchableOpacity
            style={styles.botaoCancelar}
            onPress={onCancelar}
            disabled={carregando}
          >
            <Text style={styles.textoCancelar}>
              Cancelar
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFDFC',
  },

  scroll: {
    flexGrow: 1,
    alignItems: 'center',
    padding: 20,
    paddingBottom: 40,
  },

  card: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 18,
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
    marginBottom: 22,
  },

  secao: {
    fontSize: 18,
    fontWeight: '600',
    color: '#69445D',
    marginTop: 18,
    marginBottom: 18,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E8DFE5',
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#69445D',
    marginBottom: 8,
  },

  input: {
    borderWidth: 1,
    borderColor: '#D8CDD5',
    backgroundColor: '#FFFDFC',
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    color: '#333333',
    marginBottom: 18,
    minWidth: 0,
  },

  inputMultilinha: {
    minHeight: 90,
    textAlignVertical: 'top',
  },

  campoBloqueado: {
    backgroundColor: '#F3F0F2',
    borderColor: '#D8CDD5',
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
  },

  textoBloqueado: {
    color: '#6C626B',
    fontSize: 15,
  },

  ajuda: {
    color: '#7F7380',
    fontSize: 13,
    marginBottom: 15,
    lineHeight: 20,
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

  statusCep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },

  ajudaStatus: {
    color: '#7F7380',
    fontSize: 13,
  },

  link: {
    color: '#69445D',
    fontSize: 14,
    fontWeight: '500',
    textDecorationLine: 'underline',
    marginBottom: 15,
  },

  erro: {
    color: '#C62828',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 15,
  },

  botao: {
    backgroundColor: '#69445D',
    borderRadius: 12,
    padding: 16,
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },

  desabilitado: {
    opacity: 0.65,
  },

  textoBotao: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },

  botaoCancelar: {
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },

  textoCancelar: {
    fontSize: 15,
    fontWeight: '500',
    color: '#69445D',
    textDecorationLine: 'underline',
  },
});
