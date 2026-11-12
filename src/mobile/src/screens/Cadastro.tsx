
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

// Propriedades recebidas pela tela
type CadastroProps = {
  onVoltarLogin: () => void;
};

// Estrutura da resposta do ViaCEP
type ViaCepResposta = {
  cep?: string;
  logradouro?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
  erro?: boolean;
};

// Possíveis erros retornados pelo backend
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

  // Celular com 11 dígitos ou telefone fixo com até 10
  const tamanhoPrimeiraParte =
    numeros.length === 11 ? 5 : 4;

  return (
    `(${numeros.slice(0, 2)}) ` +
    `${numeros.slice(2, 2 + tamanhoPrimeiraParte)}-` +
    `${numeros.slice(2 + tamanhoPrimeiraParte)}`
  );
}

export default function CadastroScreen({
  onVoltarLogin,
}: CadastroProps) {
  // Informações pessoais
  const [nome, setNome] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [telefone, setTelefone] = useState<string>('');

  // Endereço
  const [cep, setCep] = useState<string>('');
  const [rua, setRua] = useState<string>('');
  const [numero, setNumero] = useState<string>('');
  const [complemento, setComplemento] = useState<string>('');
  const [bairro, setBairro] = useState<string>('');
  const [cidade, setCidade] = useState<string>('');
  const [estado, setEstado] = useState<string>('');

  // Segurança da conta
  const [senha, setSenha] = useState<string>('');
  const [confirmarSenha, setConfirmarSenha] =
    useState<string>('');
  const [mostrarSenha, setMostrarSenha] =
    useState<boolean>(false);

  // Controle do formulário
  const [buscandoCep, setBuscandoCep] =
    useState<boolean>(false);
  const [mensagemCep, setMensagemCep] =
    useState<string>('');
  const [carregando, setCarregando] =
    useState<boolean>(false);
  const [erro, setErro] = useState<string>('');
  const [sucesso, setSucesso] = useState<boolean>(false);

  // ATUALIZAR TELEFONE COM MÁSCARA
  function atualizarTelefone(valor: string): void {
    setTelefone(formatarTelefone(valor));
  }

  // FORMATAR CEP: 00000-000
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
      setMensagemCep('');
    }

    setCep(formatado);
  }

  // CONSULTAR ENDEREÇO AUTOMATICAMENTE PELO CEP
  useEffect(() => {
    const numeros = cep.replace(/\D/g, '');

    if (numeros.length !== 8) {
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
          `https://viacep.com.br/ws/${numeros}/json/`,
          {
            signal: controlador.signal,
          }
        );

        if (!resposta.ok) {
          throw new Error('Falha ao consultar o CEP.');
        }

        const dados =
          (await resposta.json()) as ViaCepResposta;

        if (!ativo) {
          return;
        }

        if (dados.erro) {
          setMensagemCep(
            'CEP não encontrado. Confira ou preencha manualmente.'
          );
          return;
        }

        setRua(dados.logradouro || '');
        setBairro(dados.bairro || '');
        setCidade(dados.localidade || '');
        setEstado(dados.uf || '');

        setMensagemCep(
          'CEP consultado! Confira os dados e informe o número.'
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
  }, [cep]);

  // REALIZAR CADASTRO NO BACKEND
  async function fazerCadastro(): Promise<void> {
    if (carregando) {
      return;
    }

    setErro('');

    // Validar campos obrigatórios
    if (
      !nome.trim() ||
      !email.trim() ||
      !cep.trim() ||
      !rua.trim() ||
      !numero.trim() ||
      !bairro.trim() ||
      !cidade.trim() ||
      !estado.trim() ||
      !senha ||
      !confirmarSenha
    ) {
      setErro('Preencha todos os campos obrigatórios.');
      return;
    }

    // Validar e-mail
    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailValido.test(email.trim())) {
      setErro('Informe um e-mail válido.');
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

    // Validar CEP
    if (cep.replace(/\D/g, '').length !== 8) {
      setErro('O CEP deve conter 8 números.');
      return;
    }

    // Validar estado
    if (!/^[A-Za-z]{2}$/.test(estado.trim())) {
      setErro(
        'Informe a sigla do estado com 2 letras.'
      );
      return;
    }

    // Validar senha
    if (senha.length < 8) {
      setErro(
        'A senha deve conter pelo menos 8 caracteres.'
      );
      return;
    }

    if (senha !== confirmarSenha) {
      setErro('As senhas não coincidem.');
      return;
    }

    // Aguardar consulta do CEP
    if (buscandoCep) {
      setErro('Aguarde a consulta do CEP terminar.');
      return;
    }

    // O backend armazena o endereço em uma string
    const enderecoCompleto = [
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

    if (enderecoCompleto.length > 255) {
      setErro(
        'O endereço está muito longo. Resuma as informações.'
      );
      return;
    }

    setCarregando(true);

    try {
      // Usa a URL centralizada do projeto.
      // Web: localhost:3000
      // Emulador Android: 10.0.2.2:3000
      const resposta = await fetch(
        `${API_URL}/usuarios`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            nome: nome.trim(),
            email: email.trim().toLowerCase(),
            telefone: telefone.trim(),
            endereco: enderecoCompleto,
            cep,
            senha,
          }),
        }
      );

      const dados =
        (await resposta.json()) as RespostaApi;

      if (!resposta.ok) {
        const mensagem = Array.isArray(dados.message)
          ? dados.message.join(', ')
          : dados.message;

        throw new Error(
          mensagem ||
            'Não foi possível realizar o cadastro.'
        );
      }

      // Cadastro realizado
      setSucesso(true);
      setSenha('');
      setConfirmarSenha('');
    } catch (error: unknown) {
      if (error instanceof TypeError) {
        setErro(
          'Não foi possível conectar ao servidor.'
        );
      } else if (error instanceof Error) {
        setErro(error.message);
      } else {
        setErro('Erro ao cadastrar usuário.');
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
          <View style={styles.detalhe} />

          <Text style={styles.titulo}>
            Criar conta
          </Text>

          <Text style={styles.subtitulo}>
            Faça parte do Não Joga Fora
          </Text>

          {sucesso ? (
            <View style={styles.areaSucesso}>
              <Text style={styles.sucesso}>
                Conta criada com sucesso!
              </Text>

              <Text style={styles.textoSucesso}>
                Agora você pode entrar com seu e-mail e senha.
              </Text>

              <TouchableOpacity
                style={styles.botao}
                onPress={onVoltarLogin}
              >
                <Text style={styles.botaoTexto}>
                  Ir para Login
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {/* INFORMAÇÕES PESSOAIS */}
              <Text style={styles.secao}>
                Informações pessoais
              </Text>

              <Text style={styles.label}>
                Nome completo *
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Digite seu nome completo"
                placeholderTextColor="#A8A0A6"
                value={nome}
                onChangeText={setNome}
                autoCapitalize="words"
                maxLength={120}
                editable={!carregando}
              />

              <Text style={styles.label}>
                E-mail *
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Digite seu e-mail"
                placeholderTextColor="#A8A0A6"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={email}
                onChangeText={setEmail}
                maxLength={150}
                editable={!carregando}
              />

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

                  <Text style={styles.textoStatus}>
                    Buscando endereço...
                  </Text>
                </View>
              )}

              {!!mensagemCep && !buscandoCep && (
                <Text style={styles.mensagemCep}>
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
                    onChangeText={(valor: string) =>
                      setEstado(
                        valor
                          .replace(/[^a-zA-Z]/g, '')
                          .toUpperCase()
                      )
                    }
                    maxLength={2}
                    autoCapitalize="characters"
                    editable={!carregando}
                  />
                </View>
              </View>

              {/* SEGURANÇA DA CONTA */}
              <Text style={styles.secao}>
                Segurança da conta
              </Text>

              <Text style={styles.label}>
                Senha *
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Mínimo de 8 caracteres"
                placeholderTextColor="#A8A0A6"
                value={senha}
                onChangeText={setSenha}
                secureTextEntry={!mostrarSenha}
                autoComplete="new-password"
                editable={!carregando}
              />

              <Text style={styles.label}>
                Confirmar senha *
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Digite sua senha novamente"
                placeholderTextColor="#A8A0A6"
                value={confirmarSenha}
                onChangeText={setConfirmarSenha}
                secureTextEntry={!mostrarSenha}
                editable={!carregando}
              />

              <TouchableOpacity
                onPress={() =>
                  setMostrarSenha(!mostrarSenha)
                }
                disabled={carregando}
              >
                <Text style={styles.mostrarSenha}>
                  {mostrarSenha
                    ? 'Ocultar senhas'
                    : 'Mostrar senhas'}
                </Text>
              </TouchableOpacity>

              {/* ERRO */}
              {!!erro && (
                <Text style={styles.erro}>
                  {erro}
                </Text>
              )}

              {/* CRIAR CONTA */}
              <TouchableOpacity
                style={[
                  styles.botao,
                  (carregando || buscandoCep) &&
                    styles.botaoDesabilitado,
                ]}
                onPress={fazerCadastro}
                disabled={carregando || buscandoCep}
              >
                {carregando ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.botaoTexto}>
                    Criar conta
                  </Text>
                )}
              </TouchableOpacity>

              {/* VOLTAR PARA LOGIN */}
              <TouchableOpacity
                style={styles.linkContainer}
                onPress={onVoltarLogin}
                disabled={carregando}
              >
                <Text style={styles.link}>
                  Já tenho uma conta. Entrar
                </Text>
              </TouchableOpacity>
            </>
          )}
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
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    padding: 28,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
  },
  detalhe: {
    width: 65,
    height: 7,
    backgroundColor: '#FF6B5A',
    borderRadius: 5,
    alignSelf: 'center',
    marginBottom: 24,
  },
  titulo: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#69445D',
    textAlign: 'center',
  },
  subtitulo: {
    fontSize: 16,
    color: '#69445D',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 28,
  },
  secao: {
    fontSize: 18,
    fontWeight: '600',
    color: '#69445D',
    marginTop: 16,
    marginBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#E8DFE5',
    paddingBottom: 8,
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
    borderRadius: 10,
    padding: 14,
    marginBottom: 18,
    fontSize: 15,
    backgroundColor: '#FFFDFC',
    minWidth: 0,
    color: '#333333',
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
    marginBottom: 15,
  },
  textoStatus: {
    color: '#69445D',
    fontSize: 13,
  },
  mensagemCep: {
    color: '#69445D',
    fontSize: 13,
    marginBottom: 15,
  },
  mostrarSenha: {
    color: '#69445D',
    textAlign: 'right',
    marginBottom: 20,
  },
  erro: {
    color: '#C62828',
    textAlign: 'center',
    marginBottom: 15,
  },
  botao: {
    backgroundColor: '#69445D',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  botaoDesabilitado: {
    opacity: 0.7,
  },
  botaoTexto: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  linkContainer: {
    alignItems: 'center',
    marginTop: 25,
  },
  link: {
    color: '#69445D',
    fontSize: 15,
    textDecorationLine: 'underline',
  },
  areaSucesso: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  sucesso: {
    color: '#287D45',
    fontWeight: '600',
    fontSize: 20,
    textAlign: 'center',
  },
  textoSucesso: {
    color: '#69445D',
    fontSize: 15,
    textAlign: 'center',
    marginVertical: 20,
  },
});
