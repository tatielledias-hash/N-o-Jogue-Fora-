
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StyleSheet,
  Image,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';

type Props = {
  token: string;
  onItemCadastrado?: () => void;
};

type ViaCepResposta = {
  cep?: string;
  logradouro?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
  erro?: boolean;
};

export default function CadastrarDoacaoScreen({ token, onItemCadastrado }: Props) {
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [tipoItem, setTipoItem] = useState('OBJETO');
  const [estadoConservacao, setEstadoConservacao] = useState('');
  const [condicao, setCondicao] = useState('');
  const [dataValidade, setDataValidade] = useState('');
  const [mostrarCalendario, setMostrarCalendario] = useState(false);
  const selecionarData = (event: any, dataSelecionada?: Date) => {
  setMostrarCalendario(false);

  if (dataSelecionada) {
    const dia = String(dataSelecionada.getDate()).padStart(2, '0');
    const mes = String(dataSelecionada.getMonth() + 1).padStart(2, '0');
    const ano = dataSelecionada.getFullYear();

    setDataValidade(`${dia}-${mes}-${ano}`);
  }
};
  const [foto, setFoto] = useState('');

  const [categoria, setCategoria] = useState('');

  const [cep, setCep] = useState('');
  const [rua, setRua] = useState('');
  const [numero, setNumero] = useState('');
  const [complemento, setComplemento] = useState('');
  const [bairro, setBairro] = useState('');
  const [cidade, setCidade] = useState('');
  const [estado, setEstado] = useState('');

  const [buscandoCep, setBuscandoCep] = useState(false);
  const [mensagemCep, setMensagemCep] = useState('');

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
       tipoItem === 'ALIMENTO' && dataValidade.length === 10
     ? dataValidade.split('-').reverse().join('-')
     : undefined,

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
      setTimeout(() => {

      if (onItemCadastrado) {
        onItemCadastrado();
      }

    }, 1200);
  } catch (erro) {
    console.error('Erro detalhado no fetch:', erro);
    Alert.alert('Erro', 'Não foi possível conectar ao servidor. Veja a consola.');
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

  async function selecionarImagem() {
    const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissao.granted) {
      Alert.alert('Permissão negada', 'Precisamos de permissão para acessar sua galeria.');
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
      base64: true,
    });

    if (!resultado.canceled && resultado.assets && resultado.assets.length > 0) {
      const asset = resultado.assets[0];

      if (asset.base64) {
        const imagemBase64 = `data:image/jpeg;base64,${asset.base64}`;
        setFoto(imagemBase64);
      } else {
        setFoto(asset.uri);
      }
    }
  }
  function atualizarCep(valor: string): void {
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

        const dados = (await resposta.json()) as ViaCepResposta;

        if (!ativo) {
          return;
        }

        if (dados.erro) {
          setMensagemCep('CEP não encontrado. Preencha manualmente.');
          return;
        }

        setRua(dados.logradouro || '');
        setBairro(dados.bairro || '');
        setCidade(dados.localidade || '');
        setEstado(dados.uf || '');
        setMensagemCep('CEP consultado com sucesso!');
      } catch {
        if (!ativo || controlador.signal.aborted) {
          return;
        }
        setMensagemCep('Não foi possível consultar o CEP.');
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

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.conteudo}>

      <View style={styles.containerFoto}>
        <TouchableOpacity style={styles.molduraFoto} onPress={selecionarImagem}>
          {foto ? (
            <Image source={{ uri: foto }} style={styles.imagemPreview} />
          ) : (
            <View style={styles.placeholderFoto}>
              <Text style={styles.textoX}>×</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.botaoAdicionarFoto} onPress={selecionarImagem}>
          <Text style={styles.textoBotaoAdicionar}>
            {foto ? 'Alterar foto' : 'Adicionar foto'}
          </Text>
        </TouchableOpacity>
      </View>

      {campo('Título', titulo, setTitulo, true)}
      {campo('Descrição', descricao, setDescricao)}

      <Text style={styles.label}>Categoria *</Text>

      <View style={styles.opcoes}>
        {[
          { id: '1', nome: 'Alimentos' },
          { id: '2', nome: 'Casa' },
          { id: '3', nome: 'Roupas' },
          { id: '4', nome: 'Pet' },
          { id: '5', nome: 'Higiene' },
          { id: '6', nome: 'Outros' },
        ].map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[
              styles.opcao,
              categoria === item.id && styles.opcaoAtiva,
            ]}
            onPress={() => {
              setCategoria(item.id);
              if (item.id === '1' || item.id === '5') {
                setTipoItem('ALIMENTO');
              } else {
                setTipoItem('OBJETO');
                setDataValidade('');
              }
            }}
          >
            <Text style={styles.textoOpcao}>
              {item.nome}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {categoria === '1' || categoria === '5' ? (
        <>
          {campo('Estado de conservação', estadoConservacao, setEstadoConservacao)}
        <View style={styles.grupo}>
  <Text style={styles.label}>Data de validade (DD-MM-AAAA)</Text>

  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
    <TextInput
      style={[styles.input, { flex: 1 }]}
      value={dataValidade}
      onChangeText={(texto) => {
        const numeros = texto.replace(/\D/g, '').slice(0, 8);

        const formatada =
          numeros.length <= 2
            ? numeros
            : numeros.length <= 4
              ? `${numeros.slice(0, 2)}-${numeros.slice(2)}`
              : `${numeros.slice(0, 2)}-${numeros.slice(2, 4)}-${numeros.slice(4)}`;

        setDataValidade(formatada);
      }}
      placeholder="DD-MM-AAAA"
      placeholderTextColor="#999"
      keyboardType="numeric"
      maxLength={10}
    />

    {Platform.OS === 'web' ? (
  <input
    type="date"
    value={
      dataValidade.length === 10
        ? dataValidade.split('-').reverse().join('-')
        : ''
    }
    onChange={(event) => {
      const partes = event.target.value.split('-');
      if (partes.length === 3) {
        setDataValidade(`${partes[2]}-${partes[1]}-${partes[0]}`);
      }
    }}
    style={{
      width: 48,
      height: 48,
      border: 'none',
      borderRadius: 8,
      cursor: 'pointer',
    }}
  />
) : (
  <TouchableOpacity
    onPress={() => setMostrarCalendario(true)}
    style={{
      backgroundColor: '#69445D',
      padding: 12,
      borderRadius: 8,
    }}
  >
    <Text style={{ fontSize: 22 }}>📅</Text>
  </TouchableOpacity>
)}
  </View>

  {mostrarCalendario && (
    <DateTimePicker
      value={new Date()}
      mode="date"
      display="default"
      onChange={selecionarData}
    />
  )}
</View>
        </>
      ) : (
        campo('Condição do item', condicao, setCondicao)
      )}

      <Text style={styles.secao}>Local de disponibilização</Text>

      <Text style={styles.label}>CEP *</Text>
      <TextInput
        style={styles.input}
        placeholder="00000-000"
        placeholderTextColor="#999"
        keyboardType="numeric"
        value={cep}
        onChangeText={atualizarCep}
        maxLength={9}
        editable={!carregando}
      />

      {buscandoCep && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <ActivityIndicator size="small" color="#5B3A8E" />
          <Text style={{ color: '#5B3A8E', fontSize: 13 }}>Buscando endereço...</Text>
        </View>
      )}

      {!!mensagemCep && !buscandoCep && (
        <Text style={{ color: '#5B3A8E', fontSize: 13, marginBottom: 12 }}>
          {mensagemCep}
        </Text>
      )}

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
  containerFoto: {
    alignItems: 'center',
    marginBottom: 20,
  },
  molduraFoto: {
    width: 140,
    height: 140,
    borderWidth: 1.5,
    borderColor: '#69445D',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    marginBottom: 10,
    overflow: 'hidden',
  },
  placeholderFoto: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoX: {
    fontSize: 50,
    color: '#8E7DBE',
    fontWeight: '300',
  },
  imagemPreview: {
    width: '100%',
    height: '100%',
  },
  botaoAdicionarFoto: {
    backgroundColor: '#E8DDF5',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#69445D',
  },
  textoBotaoAdicionar: {
    color: '#69445D',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
