import React, { useEffect, useState } from 'react';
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
import { API_URL } from '../services/api';

type CampoProps = {
  label: string;
  valor: string;
  alterar: (texto: string) => void;
  obrigatorio?: boolean;
};

type ViaCepResposta = {
  cep?: string;
  logradouro?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
  erro?: boolean;
};

const CATEGORIAS = [
  { id: '1', nome: 'Alimentos' },
  { id: '2', nome: 'Casa' },
  { id: '3', nome: 'Roupas' },
  { id: '4', nome: 'Pet' },
  { id: '5', nome: 'Higiene' },
  { id: '6', nome: 'Outros' },
];

function CampoTexto({ label, valor, alterar, obrigatorio = false }: CampoProps) {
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
        placeholderTextColor="#999"
      />
    </View>
  );
}

function formatarValidadeParaTela(valor?: string | null): string {
  if (!valor) return '';
  const dataLimpa = String(valor).split('T')[0];

  if (/^\d{4}-\d{2}-\d{2}$/.test(dataLimpa)) {
    const [ano, mes, dia] = dataLimpa.split('-');
    return `${dia}-${mes}-${ano}`;
  }

  if (/^\d{2}-\d{2}-\d{4}$/.test(dataLimpa)) {
    return dataLimpa;
  }

  return '';
}

function formatarCep(valor?: string | null): string {
  if (!valor) return '';
  const numeros = String(valor).replace(/\D/g, '').slice(0, 8);
  return numeros.length > 5
    ? `${numeros.slice(0, 5)}-${numeros.slice(5)}`
    : numeros;
}

export default function EditarDoacaoScreen({
  route,
  navigation,
  token,
}: any) {
  const idItem =
    route?.params?.id_item ??
    route?.params?.item?.id_item ??
    route?.params?.item?.id;

  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [tipoItem, setTipoItem] = useState('OBJETO');
  const [estadoConservacao, setEstadoConservacao] = useState('');
  const [condicao, setCondicao] = useState('');
  const [dataValidade, setDataValidade] = useState('');
  const [mostrarCalendario, setMostrarCalendario] = useState(false);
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
  const [ignorarProximaBuscaCep, setIgnorarProximaBuscaCep] = useState(false);

  const [mensagemSucesso, setMensagemSucesso] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const exigeValidade = categoria === '1' || categoria === '5';

  useEffect(() => {
    let ativo = true;

    async function carregarDoacao() {
      if (!idItem) {
        if (ativo) setCarregando(false);
        return;
      }

      try {
        setCarregando(true);
        const resposta = await fetch(`${API_URL}/itens/${idItem}`, {
          headers: token
            ? {
                Authorization: `Bearer ${token}`,
              }
            : undefined,
        });

        if (!resposta.ok) {
          throw new Error('Não foi possível carregar a doação.');
        }

        const payload = await resposta.json();
        const item = payload?.dados ?? payload?.item ?? payload;

        if (!ativo || !item) return;

        const catId = String(
          item.id_categoria ?? item.categoria?.id_categoria ?? item.categoria?.id ?? '1',
        );
        const loc = item.localizacao ?? item.endereco ?? {};

        setTitulo(item.titulo ?? '');
        setDescricao(item.descricao ?? '');
        setCategoria(catId);
        setTipoItem(
          item.tipo_item ??
            (catId === '1' || catId === '5' ? 'ALIMENTO' : 'OBJETO'),
        );
        setEstadoConservacao(item.estado_conservacao ?? '');
        setCondicao(item.condicao ?? '');
        setDataValidade(formatarValidadeParaTela(item.data_validade));
        setFoto(item.foto ?? '');

        setIgnorarProximaBuscaCep(true);
        setCep(formatarCep(loc.cep ?? item.cep));
        setRua(loc.rua ?? loc.logradouro ?? item.rua ?? '');
        setNumero(loc.numero ?? item.numero ?? '');
        setComplemento(loc.complemento ?? item.complemento ?? '');
        setBairro(loc.bairro ?? item.bairro ?? '');
        setCidade(loc.cidade ?? loc.localidade ?? item.cidade ?? '');
        setEstado(loc.estado ?? loc.uf ?? item.estado ?? '');
      } catch {
        if (ativo) {
          Alert.alert('Erro', 'Não foi possível carregar a doação.');
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    void carregarDoacao();

    return () => {
      ativo = false;
    };
  }, [idItem, token]);

  function atualizarCep(valor: string): void {
    const formatado = formatarCep(valor);

    if (formatado !== cep) {
      setIgnorarProximaBuscaCep(false);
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

    if (ignorarProximaBuscaCep) {
      setIgnorarProximaBuscaCep(false);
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
          },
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
  }, [cep, ignorarProximaBuscaCep]);

  function selecionarData(_event: any, dataSelecionada?: Date) {
    setMostrarCalendario(false);

    if (dataSelecionada) {
      const dia = String(dataSelecionada.getDate()).padStart(2, '0');
      const mes = String(dataSelecionada.getMonth() + 1).padStart(2, '0');
      const ano = dataSelecionada.getFullYear();

      setDataValidade(`${dia}-${mes}-${ano}`);
    }
  }

  async function selecionarImagem() {
    const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissao.granted) {
      Alert.alert(
        'Permissão negada',
        'Precisamos de permissão para acessar sua galeria.',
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
        setFoto(`data:image/jpeg;base64,${asset.base64}`);
      } else {
        setFoto(asset.uri);
      }
    }
  }

  async function salvarAlteracoes() {
    if (!titulo.trim()) {
      Alert.alert('Atenção', 'Informe o título da doação.');
      return;
    }

    if (exigeValidade && dataValidade.trim().length !== 10) {
      Alert.alert(
        'Atenção',
        'A data de validade (DD-MM-AAAA) é obrigatória para Alimentos e Higiene.',
      );
      return;
    }

    const temEndereco =
      cep.trim() ||
      rua.trim() ||
      numero.trim() ||
      bairro.trim() ||
      cidade.trim() ||
      estado.trim();

    const dados = {
      titulo: titulo.trim(),
      descricao: descricao.trim(),
      tipo_item: tipoItem,
      estado_conservacao: exigeValidade
        ? estadoConservacao.trim() || undefined
        : undefined,
      condicao: !exigeValidade ? condicao.trim() || undefined : undefined,
      data_validade:
        exigeValidade && dataValidade.length === 10
          ? dataValidade.split('-').reverse().join('-')
          : undefined,
      foto: foto || undefined,
      id_categoria: Number(categoria),
      ...(temEndereco
        ? {
            cep: cep.trim() || undefined,
            rua: rua.trim() || undefined,
            numero: numero.trim() || undefined,
            complemento: complemento.trim() || undefined,
            bairro: bairro.trim() || undefined,
            cidade: cidade.trim() || undefined,
            estado: estado.trim() ? estado.trim().toUpperCase() : undefined,
          }
        : {}),
    };

    try {
      setSalvando(true);
      setMensagemSucesso('');

      const resposta = await fetch(`${API_URL}/itens/${idItem}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(dados),
      });

      const resultado = await resposta.json();

      if (!resposta.ok) {
        const mensagem = Array.isArray(resultado.message)
          ? resultado.message.join('\n')
          : resultado.message || 'Não foi possível atualizar a doação.';

        Alert.alert('Erro', mensagem);
        return;
      }

      setMensagemSucesso('Doação atualizada com sucesso!');
    } catch {
      Alert.alert('Erro', 'Não foi possível conectar ao servidor.');
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <View style={styles.carregando}>
        <ActivityIndicator size="large" color="#5B3A8E" />
        <Text>Carregando doação...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.conteudo}
    >
      <Text style={styles.titulo}>Editar doação</Text>
      <Text style={styles.subtitulo}>
        Altere as informações da sua doação.
      </Text>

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
            {foto ? 'Alterar foto' : 'Adicionar foto'}
          </Text>
        </TouchableOpacity>
      </View>

      <CampoTexto label="Título" valor={titulo} alterar={setTitulo} obrigatorio />
      <CampoTexto label="Descrição" valor={descricao} alterar={setDescricao} />

      <Text style={styles.label}>Categoria *</Text>
      <View style={styles.opcoes}>
        {CATEGORIAS.map((itemCat) => (
          <TouchableOpacity
            key={itemCat.id}
            style={[
              styles.opcao,
              categoria === itemCat.id && styles.opcaoAtiva,
            ]}
            onPress={() => {
              setCategoria(itemCat.id);
              if (itemCat.id === '1' || itemCat.id === '5') {
                setTipoItem('ALIMENTO');
              } else {
                setTipoItem('OBJETO');
                setDataValidade('');
              }
            }}
          >
            <Text style={styles.textoOpcao}>{itemCat.nome}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {exigeValidade ? (
        <>
          <CampoTexto
            label="Estado de conservação"
            valor={estadoConservacao}
            alterar={setEstadoConservacao}
          />
          <View style={styles.grupo}>
            <Text style={styles.label}>Data de validade (DD-MM-AAAA) *</Text>

            <View style={styles.linhaValidade}>
              <TextInput
                style={[styles.input, styles.inputValidade]}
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
                  style={styles.inputDataWeb}
                />
              ) : (
                <TouchableOpacity
                  onPress={() => setMostrarCalendario(true)}
                  style={styles.botaoCalendario}
                >
                  <Text style={styles.iconeCalendario}>📅</Text>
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
        <CampoTexto
          label="Condição do item"
          valor={condicao}
          alterar={setCondicao}
        />
      )}

      <Text style={styles.secao}>Endereço de retirada</Text>

      <Text style={styles.label}>CEP</Text>
      <TextInput
        style={styles.input}
        placeholder="00000-000"
        placeholderTextColor="#999"
        keyboardType="numeric"
        value={cep}
        onChangeText={atualizarCep}
        maxLength={9}
        editable={!salvando}
      />

      {buscandoCep && (
        <View style={styles.statusCep}>
          <ActivityIndicator size="small" color="#5B3A8E" />
          <Text style={styles.textoStatusCep}>Buscando endereço...</Text>
        </View>
      )}

      {!!mensagemCep && !buscandoCep && (
        <Text style={styles.textoStatusCep}>{mensagemCep}</Text>
      )}

      <CampoTexto label="Rua" valor={rua} alterar={setRua} />
      <CampoTexto label="Número" valor={numero} alterar={setNumero} />
      <CampoTexto label="Complemento" valor={complemento} alterar={setComplemento} />
      <CampoTexto label="Bairro" valor={bairro} alterar={setBairro} />
      <CampoTexto label="Cidade" valor={cidade} alterar={setCidade} />
      <CampoTexto label="Estado (UF)" valor={estado} alterar={setEstado} />

      <TouchableOpacity
        style={styles.botao}
        onPress={salvarAlteracoes}
        disabled={salvando}
      >
        {salvando ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.textoBotao}>Salvar alterações</Text>
        )}
      </TouchableOpacity>

      {mensagemSucesso !== '' && (
        <Text style={styles.mensagemSucesso}>
          {mensagemSucesso}
        </Text>
      )}

      <TouchableOpacity
        style={styles.botaoVoltar}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.textoVoltar}>Voltar</Text>
      </TouchableOpacity>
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
    marginTop: 12,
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
  secao: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#5B3A8E',
    marginTop: 15,
    marginBottom: 15,
  },
  statusCep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  textoStatusCep: {
    color: '#5B3A8E',
    fontSize: 13,
    marginBottom: 12,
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
  linhaValidade: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputValidade: {
    flex: 1,
  },
  inputDataWeb: {
    width: 48,
    height: 48,
    border: 'none',
    borderRadius: 8,
    cursor: 'pointer',
  } as any,
  botaoCalendario: {
    backgroundColor: '#69445D',
    padding: 12,
    borderRadius: 8,
  },
  iconeCalendario: {
    fontSize: 22,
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
  botaoVoltar: {
    padding: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  textoVoltar: {
    color: '#5B3A8E',
    fontWeight: 'bold',
  },
  carregando: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
});