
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
} from 'react-native';

type Props = {
  token: string;
  id_item: number;
  onVoltar: () => void;
};

export default function EditarDoacaoScreen({
  token,
  id_item,
  onVoltar,
}: Props) {
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [tipoItem, setTipoItem] = useState('OBJETO');
  const [estadoConservacao, setEstadoConservacao] = useState('');
  const [condicao, setCondicao] = useState('');
  const [dataValidade, setDataValidade] = useState('');
  const [foto, setFoto] = useState('');
  const [categoria, setCategoria] = useState('1');
  const [mensagemSucesso, setMensagemSucesso] = useState('');

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    carregarDoacao();
  }, [id_item]);

  async function carregarDoacao() {
    try {
      const resposta = await fetch(
        `http://localhost:3000/itens/${id_item}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!resposta.ok) {
        throw new Error('Não foi possível carregar a doação.');
      }

      const item = await resposta.json();

      setTitulo(item.titulo ?? '');
      setDescricao(item.descricao ?? '');
      setTipoItem(item.tipo_item ?? 'OBJETO');
      setEstadoConservacao(item.estado_conservacao ?? '');
      setCondicao(item.condicao ?? '');
      setDataValidade(
        item.data_validade
          ? String(item.data_validade).substring(0, 10)
          : '',
      );
      setFoto(item.foto ?? '');
      setCategoria(String(item.id_categoria ?? 1));
    } catch {
      Alert.alert('Erro', 'Não foi possível carregar a doação.');
    } finally {
      setCarregando(false);
    }
  }

  async function salvarAlteracoes() {
    if (!titulo.trim()) {
      Alert.alert('Atenção', 'Informe o título da doação.');
      return;
    }

    const dados = {
      titulo: titulo.trim(),
      descricao: descricao.trim(),
      tipo_item: tipoItem,
      estado_conservacao: estadoConservacao || undefined,
      condicao: condicao || undefined,
      data_validade: dataValidade || undefined,
      foto: foto || undefined,
      id_categoria: Number(categoria),
    };

    try {
      setSalvando(true);

      const resposta = await fetch(
        `http://localhost:3000/itens/${id_item}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(dados),
        },
      );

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

  function campo(
    label: string,
    valor: string,
    alterar: (texto: string) => void,
  ) {
    return (
      <View style={styles.grupo}>
        <Text style={styles.label}>{label}</Text>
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

      {campo('Título', titulo, setTitulo)}
      {campo('Descrição', descricao, setDescricao)}

      <Text style={styles.label}>Tipo do item</Text>
      <View style={styles.opcoes}>
        {['OBJETO', 'ALIMENTO'].map((tipo) => (
          <TouchableOpacity
            key={tipo}
            style={[
              styles.opcao,
              tipoItem === tipo && styles.opcaoAtiva,
            ]}
            onPress={() => setTipoItem(tipo)}
          >
            <Text style={styles.textoOpcao}>
              {tipo === 'OBJETO' ? 'Objeto' : 'Alimento'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {campo(
        'Estado de conservação',
        estadoConservacao,
        setEstadoConservacao,
      )}
      {campo('Condição do item', condicao, setCondicao)}

      <Text style={styles.label}>Categoria</Text>
      <View style={styles.opcoes}>
        {[
          { id: '1', nome: 'Roupas' },
          { id: '2', nome: 'Alimentos' },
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
            <Text style={styles.textoOpcao}>{item.nome}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {campo('Data de validade (AAAA-MM-DD)', dataValidade, setDataValidade)}
      {campo('Foto (URL)', foto, setFoto)}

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
        onPress={onVoltar}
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
