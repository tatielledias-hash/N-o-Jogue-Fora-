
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

// Separar o endereço salvo anteriormente no banco
function separarEndereco(endereco) {
  if (!endereco) return null;

  let restante = endereco.trim();

  const cepMatch = restante.match(
    /,\s*CEP:\s*(\d{5}-?\d{3})\s*$/i
  );

  if (!cepMatch) return null;

  const cep = cepMatch[1].replace(/\D/g, '');
  restante = restante.slice(0, cepMatch.index);

  const cidadeMatch = restante.match(
    /,\s*([^,]+)\s*-\s*([A-Za-z]{2})\s*$/
  );

  if (!cidadeMatch) return null;

  const cidade = cidadeMatch[1].trim();
  const estado = cidadeMatch[2].toUpperCase();
  restante = restante.slice(0, cidadeMatch.index);

  const bairroMatch = restante.match(/,\s*([^,]+)\s*$/);

  if (!bairroMatch) return null;

  const bairro = bairroMatch[1].trim();
  restante = restante.slice(0, bairroMatch.index);

  let complemento = '';

  const complementoMatch = restante.match(
    /,\s*Complemento:\s*(.+)$/i
  );

  if (complementoMatch) {
    complemento = complementoMatch[1].trim();
    restante = restante.slice(0, complementoMatch.index);
  }

  const ultimoSeparador = restante.lastIndexOf(',');

  if (ultimoSeparador < 0) return null;

  const rua = restante.slice(0, ultimoSeparador).trim();
  const numero = restante.slice(ultimoSeparador + 1).trim();

  if (!rua || !numero || !bairro || !cidade) {
    return null;
  }

  return {
    cep: `${cep.slice(0, 5)}-${cep.slice(5)}`,
    rua,
    numero,
    complemento,
    bairro,
    cidade,
    estado,
  };
}

export default function EditarPerfil({
  usuario,
  token,
  onSalvar,
  onCancelar,
}) {
  const enderecoInicial = separarEndereco(usuario?.endereco);

  const [nome, setNome] = useState(usuario?.nome || '');
  const [telefone, setTelefone] = useState(
    usuario?.telefone || ''
  );

  // Endereço separado
  const [cep, setCep] = useState(enderecoInicial?.cep || '');
  const [rua, setRua] = useState(enderecoInicial?.rua || '');
  const [numero, setNumero] = useState(
    enderecoInicial?.numero || ''
  );
  const [complemento, setComplemento] = useState(
    enderecoInicial?.complemento || ''
  );
  const [bairro, setBairro] = useState(
    enderecoInicial?.bairro || ''
  );
  const [cidade, setCidade] = useState(
    enderecoInicial?.cidade || ''
  );
  const [estado, setEstado] = useState(
    enderecoInicial?.estado || ''
  );

  // Preservar endereços que foram salvos em outro formato
  const [modoEndereco, setModoEndereco] = useState(
    enderecoInicial ? 'separado' : 'completo'
  );

  const [enderecoCompleto, setEnderecoCompleto] = useState(
    usuario?.endereco || ''
  );

  // Controle da consulta de CEP
  const [cepParaConsulta, setCepParaConsulta] = useState('');
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [mensagemCep, setMensagemCep] = useState('');

  // Controle de atualização
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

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
    }

    setCep(formatado);
    setMensagemCep('');

    // Consultar apenas quando o usuário modificar o CEP
    setCepParaConsulta(
      numeros.length === 8 ? numeros : ''
    );
  }

  // Consultar o ViaCEP
  useEffect(() => {
    if (cepParaConsulta.length !== 8) {
      setBuscandoCep(false);
      return;
    }

    let ativo = true;
    const controlador = new AbortController();

    setBuscandoCep(true);

    const tempo = setTimeout(async () => {
      try {
        const resposta = await fetch(
          `https://viacep.com.br/ws/${cepParaConsulta}/json/`,
          { signal: controlador.signal }
        );

        if (!resposta.ok) {
          throw new Error('Falha ao consultar o CEP.');
        }

        const dados = await resposta.json();

        if (!ativo) return;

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
  }, [cepParaConsulta]);

  // Salvar alterações na API
  async function salvarAlteracoes() {
    setErro('');

    if (carregando || buscandoCep) return;

    if (!nome.trim()) {
      setErro('Informe seu nome completo.');
      return;
    }

    let enderecoAtualizado = '';

    if (modoEndereco === 'separado') {
      if (
        cep.replace(/\D/g, '').length !== 8 ||
        !rua.trim() ||
        !numero.trim() ||
        !bairro.trim() ||
        !cidade.trim() ||
        !estado.trim()
      ) {
        setErro('Preencha todos os campos do endereço.');
        return;
      }

      if (!/^[A-Za-z]{2}$/.test(estado.trim())) {
        setErro('Informe a sigla do estado com 2 letras.');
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
      const resposta = await fetch(
        'http://localhost:3000/usuarios/me',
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

      const dados = await resposta.json();

      if (!resposta.ok) {
        const mensagem = Array.isArray(dados.message)
          ? dados.message.join(', ')
          : dados.message;

        throw new Error(
          resposta.status === 401
            ? 'Sua sessão expirou. Faça login novamente.'
            : mensagem || 'Não foi possível atualizar o perfil.'
        );
      }

      // Devolver os dados atualizados para a tela de Perfil
      onSalvar(dados);
    } catch (error) {
      setErro(
        error instanceof TypeError
          ? 'Não foi possível conectar ao servidor.'
          : error?.message || 'Erro ao atualizar o perfil.'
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

          <Text style={styles.titulo}>Editar Perfil</Text>

          <Text style={styles.subtitulo}>
            Atualize suas informações pessoais
          </Text>

          <Text style={styles.secao}>Dados pessoais</Text>

          <Text style={styles.label}>Nome completo *</Text>
          <TextInput
            style={styles.input}
            placeholder="Seu nome completo"
            placeholderTextColor="#A8A0A6"
            value={nome}
            onChangeText={setNome}
            autoCapitalize="words"
            maxLength={120}
          />

          <Text style={styles.label}>E-mail</Text>
          <View style={styles.campoBloqueado}>
            <Text style={styles.textoBloqueado}>
              {usuario?.email}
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
            onChangeText={setTelefone}
            maxLength={20}
          />

          <Text style={styles.secao}>Seu endereço</Text>

          {modoEndereco === 'completo' ? (
            <>
              <Text style={styles.ajuda}>
                Seu endereço foi salvo em um formato anterior.
                Você pode mantê-lo ou atualizar usando o CEP.
              </Text>

              <Text style={styles.label}>Endereço completo *</Text>
              <TextInput
                style={[styles.input, styles.inputMultilinha]}
                multiline
                value={enderecoCompleto}
                onChangeText={setEnderecoCompleto}
                maxLength={255}
              />

              <TouchableOpacity
                onPress={() => {
                  setModoEndereco('separado');
                  setMensagemCep('');
                }}
              >
                <Text style={styles.link}>
                  Atualizar endereço usando CEP
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.label}>CEP *</Text>
              <TextInput
                style={styles.input}
                placeholder="00000-000"
                placeholderTextColor="#A8A0A6"
                keyboardType="numeric"
                value={cep}
                onChangeText={atualizarCep}
                maxLength={9}
              />

              {buscandoCep && (
                <View style={styles.statusCep}>
                  <ActivityIndicator
                    color="#69445D"
                    size="small"
                  />
                  <Text style={styles.ajuda}>
                    Buscando endereço...
                  </Text>
                </View>
              )}

              {!!mensagemCep && !buscandoCep && (
                <Text style={styles.ajuda}>
                  {mensagemCep}
                </Text>
              )}

              <Text style={styles.label}>Rua / Avenida *</Text>
              <TextInput
                style={styles.input}
                placeholder="Nome da rua ou avenida"
                placeholderTextColor="#A8A0A6"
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
                placeholderTextColor="#A8A0A6"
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
                    placeholderTextColor="#A8A0A6"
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
                    placeholderTextColor="#A8A0A6"
                    value={estado}
                    onChangeText={(valor) =>
                      setEstado(
                        valor
                          .replace(/[^a-zA-Z]/g, '')
                          .toUpperCase()
                      )
                    }
                    maxLength={2}
                  />
                </View>
              </View>
            </>
          )}

          {!!erro && (
            <Text style={styles.erro}>{erro}</Text>
          )}

          <TouchableOpacity
            style={[
              styles.botao,
              (carregando || buscandoCep) && styles.desabilitado,
            ]}
            onPress={salvarAlteracoes}
            disabled={carregando || buscandoCep}
          >
            {carregando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.textoBotao}>
                Salvar alterações
              </Text>
            )}
          </TouchableOpacity>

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
    padding: 26,
    borderRadius: 18,
  },
  detalhe: {
    width: 65,
    height: 7,
    borderRadius: 5,
    backgroundColor: '#FF6B5A',
    alignSelf: 'center',
    marginBottom: 24,
  },
  titulo: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 28,
    color: '#69445D',
    textAlign: 'center',
  },
  subtitulo: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: '#7F7380',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 22,
  },
  secao: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 18,
    color: '#69445D',
    marginTop: 18,
    marginBottom: 18,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E8DFE5',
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
    backgroundColor: '#FFFDFC',
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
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
    fontFamily: 'Inter_400Regular',
    color: '#6C626B',
    fontSize: 15,
  },
  ajuda: {
    fontFamily: 'Inter_400Regular',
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
  statusCep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  link: {
    fontFamily: 'Inter_500Medium',
    color: '#69445D',
    textDecorationLine: 'underline',
    marginBottom: 15,
  },
  erro: {
    fontFamily: 'Inter_400Regular',
    color: '#C62828',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 15,
  },
  botao: {
    backgroundColor: '#69445D',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 14,
  },
  desabilitado: {
    opacity: 0.65,
  },
  textoBotao: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 16,
    color: '#FFFFFF',
  },
  botaoCancelar: {
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  textoCancelar: {
    fontFamily: 'Inter_500Medium',
    fontSize: 15,
    color: '#69445D',
    textDecorationLine: 'underline',
  },
});
