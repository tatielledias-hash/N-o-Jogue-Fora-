import React, { useState, useEffect, useRef } from 'react';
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
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { API_URL } from '../services/api';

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

function IconeCalendario() {
  return (
    <View style={styles.iconeCalendarioBox} accessible={false}>
      <View style={styles.iconeCalendarioTopo} />
      <View style={styles.iconeCalendarioGrade}>
        <View style={styles.iconeCalendarioPonto} />
        <View style={styles.iconeCalendarioPonto} />
        <View style={styles.iconeCalendarioPonto} />
        <View style={styles.iconeCalendarioPonto} />
      </View>
    </View>
  );
}

function parseDataDdMmAaaa(valor: string): Date {
  const partes = valor.split('-');
  if (partes.length === 3) {
    const dia = Number(partes[0]);
    const mes = Number(partes[1]) - 1;
    const ano = Number(partes[2]);
    const data = new Date(ano, mes, dia);
    if (
      !Number.isNaN(data.getTime()) &&
      data.getFullYear() === ano &&
      data.getMonth() === mes &&
      data.getDate() === dia
    ) {
      return data;
    }
  }
  return new Date();
}

export default function CadastrarDoacaoScreen({ token, onItemCadastrado }: Props) {
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [tipoItem, setTipoItem] = useState('OBJETO');
  const [estadoConservacao, setEstadoConservacao] = useState('');
  const [condicao, setCondicao] = useState('');
  const [dataValidade, setDataValidade] = useState('');
  const [mostrarCalendario, setMostrarCalendario] = useState(false);

  const inputDataWebRef = useRef<HTMLInputElement | null>(null);

  const selecionarData = (event: DateTimePickerEvent, dataSelecionada?: Date) => {
    setMostrarCalendario(false);

    if (event.type === 'dismissed' || !dataSelecionada) {
      return;
    }

    const dia = String(dataSelecionada.getDate()).padStart(2, '0');
    const mes = String(dataSelecionada.getMonth() + 1).padStart(2, '0');
    const ano = dataSelecionada.getFullYear();

    setDataValidade(`${dia}-${mes}-${ano}`);
  };

  function abrirSeletorData() {
    if (Platform.OS === 'web') {
      const inputWeb = inputDataWebRef.current;
      if (inputWeb) {
        if (typeof inputWeb.showPicker === 'function') {
          inputWeb.showPicker();
        } else {
          inputWeb.click();
        }
      }
      return;
    }

    setMostrarCalendario(true);
  }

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
  const [mensagemErro, setMensagemErro] = useState('');

  const [carregando, setCarregando] = useState(false);

  async function cadastrarDoacao() {
    setMensagemErro('');
    setMensagemSucesso('');

    if (!foto.trim()) {
      const msg = 'Adicione uma foto do item para publicar a doação.';
      setMensagemErro(msg);
      Alert.alert('Atenção', msg);
      return;
    }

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
      const msg = 'Preencha todos os campos obrigatórios.';
      setMensagemErro(msg);
      Alert.alert('Atenção', msg);
      return;
    }

    const exigeValidade = categoria === '1' || categoria === '5';
    if (exigeValidade && dataValidade.trim().length !== 10) {
      const msg =
        'A data de validade (DD-MM-AAAA) é obrigatória para Alimentos e Higiene.';
      setMensagemErro(msg);
      Alert.alert('Atenção', msg);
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

      const resposta = await fetch(`${API_URL}/itens`, {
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
          : resultado.message || 'Não foi possível publicar a doação.';

        Alert.alert('Erro', mensagem);
        return;
      }

      setMensagemSucesso('Doação publicada com sucesso!');

      setTitulo('');
      setDescricao('');
      setTipoItem('OBJETO');
      setEstadoConservacao('');
      setCondicao('');
      setDataValidade('');
      setFoto('');
      setCategoria('');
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
      Alert.alert(
        'Erro',
        'Não foi possível conectar ao servidor. Veja a consola.'
      );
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
          {label}
          {obrigatorio ? ' *' : ''}
        </Text>
        <TextInput
          style={styles.input}
          value={valor}
          onChangeText={alterar}
          placeholder={label}
          placeholderTextColor="#999999"
        />
      </View>
    );
  }

  async function selecionarImagem() {
    const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissao.granted) {
      Alert.alert(
        'Permissão negada',
        'Precisamos de permissão para acessar sua galeria.'
      );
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

  const valorDataIsoWeb =
    dataValidade.length === 10
      ? dataValidade.split('-').reverse().join('-')
      : '';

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

        <TouchableOpacity
          style={styles.botaoAdicionarFoto}
          onPress={selecionarImagem}
        >
          <Text style={styles.textoBotaoAdicionar}>
            {foto ? 'Alterar foto' : 'Adicionar foto *'}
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
        ].map((item) => {
          const ativa = categoria === item.id;
          return (
            <TouchableOpacity
              key={item.id}
              style={[styles.opcao, ativa && styles.opcaoAtiva]}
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
              <Text style={styles.textoOpcao}>{item.nome}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {categoria === '1' || categoria === '5' ? (
        <>
          {campo(
            'Estado de conservação',
            estadoConservacao,
            setEstadoConservacao
          )}
          <View style={styles.grupo}>
            <Text style={styles.label}>Data de validade (DD-MM-AAAA) *</Text>

            <View style={styles.linhaData}>
              <TextInput
                style={[styles.input, styles.inputData]}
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
                placeholderTextColor="#999999"
                keyboardType="numeric"
                maxLength={10}
              />

              <TouchableOpacity
                onPress={abrirSeletorData}
                style={styles.botaoCalendario}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Abrir calendário para escolher data de validade"
              >
                <IconeCalendario />
              </TouchableOpacity>
            </View>

            {Platform.OS === 'web' && (
              <input
                ref={inputDataWebRef}
                type="date"
                value={valorDataIsoWeb}
                onChange={(event) => {
                  const partes = event.target.value.split('-');
                  if (partes.length === 3) {
                    setDataValidade(`${partes[2]}-${partes[1]}-${partes[0]}`);
                  }
                }}
                style={{
                  position: 'absolute',
                  opacity: 0,
                  pointerEvents: 'none',
                  width: 1,
                  height: 1,
                }}
              />
            )}

            {Platform.OS !== 'web' && mostrarCalendario && (
              <DateTimePicker
                value={parseDataDdMmAaaa(dataValidade)}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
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
        placeholderTextColor="#999999"
        keyboardType="numeric"
        value={cep}
        onChangeText={atualizarCep}
        maxLength={9}
        editable={!carregando}
      />

      {buscandoCep && (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            marginBottom: 12,
          }}
        >
          <ActivityIndicator size="small" color="#69445D" />
          <Text style={{ color: '#69445D', fontSize: 13 }}>
            Buscando endereço...
          </Text>
        </View>
      )}

      {!!mensagemCep && !buscandoCep && (
        <Text style={{ color: '#69445D', fontSize: 13, marginBottom: 12 }}>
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

      {mensagemErro !== '' && (
        <Text
          style={{
            color: '#B3261E',
            backgroundColor: '#FDECEA',
            padding: 12,
            borderRadius: 8,
            marginBottom: 12,
            fontWeight: '600',
          }}
        >
          {mensagemErro}
        </Text>
      )}

      <TouchableOpacity
        style={styles.botao}
        onPress={cadastrarDoacao}
        disabled={carregando}
        activeOpacity={0.85}
      >
        {carregando ? (
          <ActivityIndicator color="#FFFDFC" />
        ) : (
          <Text style={styles.textoBotao}>Publicar</Text>
        )}
      </TouchableOpacity>

      {mensagemSucesso !== '' && (
        <Text style={styles.mensagemSucesso}>{mensagemSucesso}</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFDFC',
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
    marginTop: 14,
    marginBottom: 15,
    fontWeight: '600',
  },
  grupo: {
    marginBottom: 15,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#69445D',
    marginBottom: 7,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E8E2E5',
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    color: '#352B31',
    backgroundColor: '#F7F5F6',
  },
  linhaData: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputData: {
    flex: 1,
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
    borderColor: '#69445D',
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#FFFDFC',
  },
  opcaoAtiva: {
    backgroundColor: '#F0E9ED',
    borderWidth: 2,
    borderColor: '#69445D',
  },
  textoOpcao: {
    color: '#69445D',
    fontWeight: '600',
  },
  botaoCalendario: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#69445D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconeCalendarioBox: {
    width: 18,
    height: 18,
    borderRadius: 3,
    borderWidth: 1.6,
    borderColor: '#FFFDFC',
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  iconeCalendarioTopo: {
    height: 4,
    backgroundColor: '#FFFDFC',
    width: '100%',
  },
  iconeCalendarioGrade: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-evenly',
    alignContent: 'center',
    paddingHorizontal: 1.5,
    gap: 2,
  },
  iconeCalendarioPonto: {
    width: 2.5,
    height: 2.5,
    borderRadius: 1,
    backgroundColor: '#FFFDFC',
  },
  secao: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#69445D',
    marginTop: 15,
    marginBottom: 15,
  },
  ajuda: {
    color: '#7F7380',
    marginBottom: 15,
    fontSize: 13,
  },
  botao: {
    backgroundColor: '#FF6B5A',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  textoBotao: {
    color: '#FFFDFC',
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
    borderColor: '#EEE5EB',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F7F5F6',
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
    backgroundColor: '#F0E9ED',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#69445D',
  },
  textoBotaoAdicionar: {
    color: '#69445D',
    fontWeight: 'bold',
    fontSize: 14,
  },
});