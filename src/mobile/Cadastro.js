
import React, { useEffect, useState } from 'react';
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

export default function Cadastro({ onVoltarLogin }) {
  // Informações pessoais
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');

  // Endereço
  const [cep, setCep] = useState('');
  const [rua, setRua] = useState('');
  const [numero, setNumero] = useState('');
  const [complemento, setComplemento] = useState('');
  const [bairro, setBairro] = useState('');
  const [cidade, setCidade] = useState('');
  const [estado, setEstado] = useState('');

  // Senha
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);

  // Controle
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [mensagemCep, setMensagemCep] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState(false);

  // Formatar CEP: 00000-000
  function atualizarCep(valor) {
    const numeros = valor.replace(/\D/g, '').slice(0, 8);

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

  // Buscar automaticamente quando o CEP tiver 8 números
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
          { signal: controlador.signal }
        );

        if (!resposta.ok) {
          throw new Error('Falha ao consultar o CEP.');
        }

        const dados = await resposta.json();

        if (!ativo) return;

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
      } catch (error) {
        if (!ativo) return;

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

  // Enviar cadastro ao backend NestJS
  async function fazerCadastro() {
    setErro('');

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

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErro('Informe um e-mail válido.');
      return;
    }

    if (cep.replace(/\D/g, '').length !== 8) {
      setErro('O CEP deve conter 8 números.');
      return;
    }

    if (!/^[A-Za-z]{2}$/.test(estado.trim())) {
      setErro('Informe a sigla do estado com 2 letras.');
      return;
    }

    if (senha.length < 8) {
      setErro('A senha deve conter pelo menos 8 caracteres.');
      return;
    }

    if (senha !== confirmarSenha) {
      setErro('As senhas não coincidem.');
      return;
    }

    if (buscandoCep) {
      setErro('Aguarde a consulta do CEP terminar.');
      return;
    }

    // O backend atual recebe um único campo de endereço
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
      setErro('O endereço está muito longo. Resuma as informações.');
      return;
    }

    setCarregando(true);

    try {
      const resposta = await fetch(
        'http://localhost:3000/usuarios',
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
            senha,
          }),
        }
      );

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          Array.isArray(dados.message)
            ? dados.message.join(', ')
            : dados.message ||
                'Não foi possível realizar o cadastro.'
        );
      }

      setSucesso(true);
      setSenha('');
      setConfirmarSenha('');
    } catch (error) {
      setErro(
        error instanceof TypeError
          ? 'Não foi possível conectar ao servidor.'
          : error?.message || 'Erro ao cadastrar usuário.'
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <View style={styles.detalhe} />

          <Text style={styles.titulo}>Criar conta</Text>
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
              <Text style={styles.secao}>
                Informações pessoais
              </Text>

              <Text style={styles.label}>Nome completo *</Text>
              <TextInput
                style={styles.input}
                placeholder="Digite seu nome completo"
                value={nome}
                onChangeText={setNome}
                autoCapitalize="words"
                maxLength={120}
              />

              <Text style={styles.label}>E-mail *</Text>
              <TextInput
                style={styles.input}
                placeholder="Digite seu e-mail"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={email}
                onChangeText={setEmail}
                maxLength={150}
              />

              <Text style={styles.label}>
                Telefone (opcional)
              </Text>
              <TextInput
                style={styles.input}
                placeholder="(19) 99999-9999"
                keyboardType="phone-pad"
                value={telefone}
                onChangeText={setTelefone}
                maxLength={20}
              />

              <Text style={styles.secao}>Seu endereço</Text>

              <Text style={styles.label}>CEP *</Text>
              <TextInput
                style={styles.input}
                placeholder="00000-000"
                keyboardType="numeric"
                value={cep}
                onChangeText={atualizarCep}
                maxLength={9}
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

              <Text style={styles.label}>Rua / Avenida *</Text>
              <TextInput
                style={styles.input}
                placeholder="Nome da rua ou avenida"
                value={rua}
                onChangeText={setRua}
                maxLength={120}
              />

              <View style={styles.linha}>
                <View style={styles.coluna}>
                  <Text style={styles.label}>Número *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ex.: 123"
                    placeholderTextColor="#A8A0A6"
                    keyboardType="numeric"
                    value={numero}
                    onChangeText={setNumero}
                    maxLength={12}
                  />
                </View>

                <View style={styles.coluna}>
                  <Text style={styles.label}>Complemento</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ex.: Apto 12"
                    placeholderTextColor="#A8A0A6"
                    value={complemento}
                    onChangeText={setComplemento}
                    maxLength={50}
                  />
                </View>
              </View>

              <Text style={styles.label}>Bairro *</Text>
              <TextInput
                style={styles.input}
                placeholder="Nome do bairro"
                value={bairro}
                onChangeText={setBairro}
                maxLength={80}
              />

              <View style={styles.linha}>
                <View style={[styles.coluna, { flex: 2 }]}>
                  <Text style={styles.label}>Cidade *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Sua cidade"
                    value={cidade}
                    onChangeText={setCidade}
                    maxLength={80}
                  />
                </View>

                <View style={styles.coluna}>
                  <Text style={styles.label}>Estado *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="SP"
                    value={estado}
                    onChangeText={(valor) =>
                      setEstado(
                        valor.replace(/[^a-zA-Z]/g, '')
                          .toUpperCase()
                      )
                    }
                    maxLength={2}
                    autoCapitalize="characters"
                  />
                </View>
              </View>

              <Text style={styles.secao}>
                Segurança da conta
              </Text>

              <Text style={styles.label}>Senha *</Text>
              <TextInput
                style={styles.input}
                placeholder="Mínimo de 8 caracteres"
                value={senha}
                onChangeText={setSenha}
                secureTextEntry={!mostrarSenha}
                autoComplete="new-password"
              />

              <Text style={styles.label}>
                Confirmar senha *
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Digite sua senha novamente"
                value={confirmarSenha}
                onChangeText={setConfirmarSenha}
                secureTextEntry={!mostrarSenha}
              />

              <TouchableOpacity
                onPress={() => setMostrarSenha(!mostrarSenha)}
              >
                <Text style={styles.mostrarSenha}>
                  {mostrarSenha
                    ? 'Ocultar senhas'
                    : 'Mostrar senhas'}
                </Text>
              </TouchableOpacity>

              {!!erro && (
                <Text style={styles.erro}>{erro}</Text>
              )}

              <TouchableOpacity
                style={styles.botao}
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

              <TouchableOpacity
                style={styles.linkContainer}
                onPress={onVoltarLogin}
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
    fontFamily: 'Poppins_700Bold',
    fontSize: 30,
    color: '#69445D',
    textAlign: 'center',
  },
  subtitulo: {
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    color: '#69445D',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 28,
  },
  secao: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 18,
    color: '#69445D',
    marginTop: 16,
    marginBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#E8DFE5',
    paddingBottom: 8,
  },
  label: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    color: '#69445D',
    marginBottom: 8,
  },
  input: {
    fontFamily: 'Inter_400Regular',
    borderWidth: 1,
    borderColor: '#D8CDD5',
    borderRadius: 10,
    padding: 14,
    marginBottom: 18,
    fontSize: 15,
    backgroundColor: '#FFFDFC',
    minWidth: 0,
  },
  linha: {
    flexDirection: 'row',
    gap: 12,
  },
  coluna: {
    flex: 1,
    minWidth: 0,
  },
  statusCep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 15,
  },
  textoStatus: {
    fontFamily: 'Inter_400Regular',
    color: '#69445D',
    fontSize: 13,
  },
  mensagemCep: {
    fontFamily: 'Inter_400Regular',
    color: '#69445D',
    fontSize: 13,
    marginBottom: 15,
  },
  mostrarSenha: {
    fontFamily: 'Inter_500Medium',
    color: '#69445D',
    textAlign: 'right',
    marginBottom: 20,
  },
  erro: {
    fontFamily: 'Inter_400Regular',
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
  botaoTexto: {
    fontFamily: 'Poppins_600SemiBold',
    color: '#FFFFFF',
    fontSize: 16,
  },
  linkContainer: {
    alignItems: 'center',
    marginTop: 25,
  },
  link: {
    fontFamily: 'Inter_500Medium',
    color: '#69445D',
    fontSize: 15,
    textDecorationLine: 'underline',
  },
  areaSucesso: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  sucesso: {
    fontFamily: 'Poppins_600SemiBold',
    color: '#287D45',
    fontSize: 20,
    textAlign: 'center',
  },
  textoSucesso: {
    fontFamily: 'Inter_400Regular',
    color: '#69445D',
    fontSize: 15,
    textAlign: 'center',
    marginVertical: 20,
  },
});
