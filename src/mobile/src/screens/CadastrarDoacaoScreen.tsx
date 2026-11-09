
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

type Props = {
  token: string;
};

export default function CadastrarDoacaoScreen({ token }: Props) {
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [tipoItem, setTipoItem] = useState('OBJETO');
  const [estadoConservacao, setEstadoConservacao] = useState('');
  const [condicao, setCondicao] = useState('');
  const [dataValidade, setDataValidade] = useState('');
  const [foto, setFoto] = useState('');

  const [categoria, setCategoria] = useState('1');

  const [cep, setCep] = useState('');
  const [rua, setRua] = useState('');
  const [numero, setNumero] = useState('');
  const [complemento, setComplemento] = useState('');
  const [bairro, setBairro] = useState('');
  const [cidade, setCidade] = useState('');
  const [estado, setEstado] = useState('');
  const [mensagemSucesso, setMensagemSucesso] = useState('');

  const [carregando, setCarregando] = useState(false);

  async function cadastrarDoacao() {
    if (
      !titulo.trim() ||
      !cep.trim() ||
      !rua.trim() ||
      !numero.trim() ||
      !bairro.trim() ||
      !cidade.trim() ||
      !estado.trim() ||
      !categoria.trim()
    ) {
      Alert.alert('Atenção', 'Preencha todos os campos obrigatórios.');
      return;
    }

    const dados = {
      titulo: titulo.trim(),
      descricao: descricao.trim(),
      tipo_item: tipoItem,

      estado_conservacao:
        tipoItem === 'ALIMENTO' ? estadoConservacao || undefined : undefined,

      condicao:
        tipoItem === 'OBJETO' ? condicao || undefined : undefined,

      data_validade:
        tipoItem === 'ALIMENTO' ? dataValidade || undefined : undefined,

      foto: foto || undefined,
      id_categoria: Number(categoria),
      cep: cep.trim(),
      rua: rua.trim(),
      numero: numero.trim(),
      complemento: complemento.trim() || undefined,
      bairro: bairro.trim(),
      cidade: cidade.trim(),
      estado: estado.trim().toUpperCase(),
    };

    try {
      setCarregando(true);

      const resposta = await fetch('http://localhost:3000/itens', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(dados),
      });

      const resultado = await resposta.json();

      if (!resposta.ok) {
        const mensagem = Array.isArray(resultado.message)
          ? resultado.message.join('\n')
          : resultado.message || 'Não foi possível cadastrar a doação.';

        Alert.alert('Erro', mensagem);
        return;
      }

      setMensagemSucesso('Doação cadastrada com sucesso!');

      setTitulo('');
      setDescricao('');
      setTipoItem('OBJETO');
      setEstadoConservacao('');
      setCondicao('');
      setDataValidade('');
      setFoto('');
      setCategoria('1');
      setCep('');
      setRua('');
      setNumero('');
      setComplemento('');
      setBairro('');
      setCidade('');
      setEstado('');
    } catch {
      Alert.alert('Erro', 'Não foi possível conectar ao servidor.');
    } finally {
      setCarregando(false);
    }
  }

  function campo(
    label: string,
    valor: string,
    alterar: (texto: string) => void,
    obrigatorio = false
  ) {
    return (
      <View style={styles.grupo}>
        <Text style={styles.label}>
          {label}{obrigatorio ? ' *' : ''}
        </Text>
        <TextInput
          style={styles.input}
          value={valor}
          onChangeText={alterar}
          placeholder={label}
          placeholderTextColor="#999"
        />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.conteudo}>
      <Text style={styles.titulo}>Cadastrar doação</Text>
      <Text style={styles.subtitulo}>
        Preencha as informações do item que deseja doar.
      </Text>


      {campo('Título', titulo, setTitulo, true)}
      {campo('Descrição', descricao, setDescricao)}

      <Text style={styles.label}>Tipo do item *</Text>
      <View style={styles.opcoes}>
        <TouchableOpacity
          style={[styles.opcao, tipoItem === 'OBJETO' && styles.opcaoAtiva]}
          onPress={() => {
            setTipoItem('OBJETO');
            setCategoria('1');
            setEstadoConservacao('');
            setDataValidade('');
          }}
        >
          <Text style={styles.textoOpcao}>Objeto</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.opcao, tipoItem === 'ALIMENTO' && styles.opcaoAtiva]}
          onPress={() => {
            setTipoItem('ALIMENTO');
            setCategoria('2');
            setCondicao('');
          }}
        >
          <Text style={styles.textoOpcao}>Alimento</Text>
        </TouchableOpacity>
      </View>

      {tipoItem === 'OBJETO' && (
        campo('Condição do item', condicao, setCondicao)
      )}

      {tipoItem === 'ALIMENTO' && (
        <>
          {campo('Estado de conservação', estadoConservacao, setEstadoConservacao)}

          {campo('Data de validade (AAAA-MM-DD)', dataValidade, setDataValidade)}
        </>
      )}

      {tipoItem === 'OBJETO' && (
        <>
          <Text style={styles.label}>Categoria *</Text>

          <View style={styles.opcoes}>
            {[
              { id: '1', nome: 'Roupas' },
              { id: '3', nome: 'Eletrônicos' },
              { id: '4', nome: 'Outros' },
            ].map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.opcao,
                  categoria === item.id && styles.opcaoAtiva,
                ]}
                onPress={() => setCategoria(item.id)}
              >
                <Text style={styles.textoOpcao}>
                  {item.nome}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      {campo('Foto (URL)', foto, setFoto)}

      <Text style={styles.secao}>Local de disponibilização</Text>

      {campo('CEP', cep, setCep, true)}
      {campo('Rua', rua, setRua, true)}
      {campo('Número', numero, setNumero, true)}
      {campo('Complemento', complemento, setComplemento)}
      {campo('Bairro', bairro, setBairro, true)}
      {campo('Cidade', cidade, setCidade, true)}
      {campo('Estado (UF)', estado, setEstado, true)}

      <Text style={styles.ajuda}>* Campos obrigatórios</Text>

      <TouchableOpacity
        style={styles.botao}
        onPress={cadastrarDoacao}
        disabled={carregando}
      >
        {carregando ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.textoBotao}>Cadastrar doação</Text>
        )}
      </TouchableOpacity>

      {mensagemSucesso !== '' && (
        <Text style={styles.mensagemSucesso}>
          {mensagemSucesso}
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  conteudo: {
    padding: 20,
    paddingBottom: 40,
  },

  mensagemSucesso: {
    color: '#2E7D32',
    backgroundColor: '#E8F5E9',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    fontWeight: '600',
  },
  titulo: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#5B3A8E',
    marginBottom: 8,
  },
  subtitulo: {
    fontSize: 15,
    color: '#666666',
    marginBottom: 22,
  },
  grupo: {
    marginBottom: 15,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 7,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: '#333333',
    backgroundColor: '#FFFFFF',
  },
  opcoes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 18,
    marginTop: 8,
  },
  opcao: {
    borderWidth: 1,
    borderColor: '#5B3A8E',
    borderRadius: 8,
    padding: 10,
  },
  opcaoAtiva: {
    backgroundColor: '#E8DDF5',
    borderWidth: 2,
  },
  textoOpcao: {
    color: '#5B3A8E',
    fontWeight: '600',
  },
  secao: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#5B3A8E',
    marginTop: 15,
    marginBottom: 15,
  },
  ajuda: {
    color: '#777777',
    marginBottom: 15,
  },
  botao: {
    backgroundColor: '#5B3A8E',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  textoBotao: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
