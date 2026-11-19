import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  Alert,
  ScrollView,
  Modal,
  TouchableOpacity,
  TextInput,
  Text,
  Platform,
} from 'react-native';
import {
  Button,
  Card,
  Title,
  Paragraph,
  FAB,
  Provider,
  Chip,
  Appbar,
  Searchbar,
} from 'react-native-paper';

import { useRoute } from '@react-navigation/native';

// Componentes do projeto
import Container from '../components/Container';
import Body from '../components/Body';

type Demanda = {
  id: string;
  titulo: string;
  descricao: string;
  usuario: string;
  categoria: string;
  localizacao: string;
  urgencia: 'Baixa' | 'Média' | 'Alta';
};

const API_URL = 'http://localhost:3000/demandas';

const DEMANDAS_INICIAIS: Demanda[] = [
  {
    id: '1',
    titulo: 'Cesta Básica para Família',
    descricao:
      'Pedido de doação de alimentos não perecíveis para família de 4 pessoas em situação de vulnerabilidade.',
    usuario: 'Maria Silva',
    categoria: 'Alimentos',
    localizacao: 'A 2km',
    urgencia: 'Alta',
  },
  {
    id: '2',
    titulo: 'Roupas de Frio (Infantil)',
    descricao: 'Casacos de frio para crianças pequenas (tamanho 4 a 8 anos).',
    usuario: 'Cariza',
    categoria: 'Roupas',
    localizacao: 'A 3.5km',
    urgencia: 'Média',
  },
  {
    id: '3',
    titulo: 'Cadeira de Sol',
    descricao: 'Cadeira de sol reclinável para área externa em bom estado.',
    usuario: 'Mona',
    categoria: 'Casa',
    localizacao: 'A 1.5km',
    urgencia: 'Baixa',
  },
  {
    id: '4',
    titulo: 'Cama para Pet',
    descricao: 'Caminha confortável para cachorro de porte pequeno.',
    usuario: 'Mona',
    categoria: 'Pet',
    localizacao: 'A 1.5km',
    urgencia: 'Média',
  },
];

type MuralDemandasProps = {
  navigation: any;
  token?: string;
};

const MuralDemandas = ({ navigation, token }: MuralDemandasProps) => {
  const route = useRoute<any>();
  const apenasMinhas = Boolean(route.params?.apenasMinhas);

  // Busca e Filtros
  const [searchQuery, setSearchQuery] = useState('');
  const [categoriaAtiva, setCategoriaAtiva] = useState('Todas');

  const [carregando, setCarregando] = useState(false);

  // Modal de Publicar Demanda
  const [modalNovaDemanda, setModalNovaDemanda] = useState(false);
  const [novoTitulo, setNovoTitulo] = useState('');
  const [novaCategoria, setNovaCategoria] = useState('');
  const [novaDescricao, setNovaDescricao] = useState('');
  const [novoRaio, setNovoRaio] = useState('');

  // Modal de Ver Detalhes / Ajudar
  const [demandaSelecionada, setDemandaSelecionada] = useState<Demanda | null>(null);

  const [confirmarCancelamento, setConfirmarCancelamento] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState('');
  const [idsCancelados, setIdsCancelados] = useState<string[]>([]);

  // Lista de demandas
  const [demandas, setDemandas] = useState<Demanda[]>(DEMANDAS_INICIAIS);

  // Carrega demandas do backend ao abrir a tela
  const carregarDemandas = async () => {
    try {
      const response = await fetch(API_URL);
      if (response.ok) {
        const dados = await response.json();
        if (Array.isArray(dados) && dados.length > 0) {
          const formatadas: Demanda[] = dados.map((d: any) => ({
            id: String(d.id),
            titulo: d.titulo || '',
            descricao: d.descricao || '',
            usuario: d.usuario || 'Usuário Atual',
            categoria: d.categoria || 'Geral',
            localizacao: d.localizacao || 'Próximo',
            urgencia: d.urgencia || 'Média',
          }));
          setDemandas(formatadas);
        }
      }
    } catch (error) {
      console.log('Usando lista local de demandas:', error);
    }
  };

  useEffect(() => {
    carregarDemandas();
  }, []);

  // Ação ao clicar no botão "Ajudar"
  const handleAjudar = (item: Demanda) => {
    const mensagem = `Deseja entrar em contato com ${item.usuario} para ajudar com "${item.titulo}"?`;

    if (Platform.OS === 'web') {
      const confirmou = window.confirm(mensagem);
      if (confirmou) {
        alert('Sucesso! Mensagem enviada. O solicitante entrará em contato.');
        setDemandaSelecionada(null);
      }
    } else {
      Alert.alert('Oferecer Ajuda', mensagem, [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: () => {
            Alert.alert('Sucesso', 'Mensagem enviada! O solicitante entrará em contato.');
            setDemandaSelecionada(null);
          },
        },
      ]);
    }
  };

  // Ação para cancelar/remover a solicitação
  const handleCancelarDemanda = async (item: Demanda) => {
    try {
      await fetch(`${API_URL}/${item.id}`, {
        method: 'DELETE',
      });
    } catch (error) {
      console.log('Removendo demanda da lista local:', error);
    }
    setIdsCancelados((prev) => [...prev, item.id]);
    setDemandas((prev) => prev.filter((d) => d.id !== item.id));

    setConfirmarCancelamento(false);
    setDemandaSelecionada(null);
    setMensagemSucesso('Solicitação cancelada com sucesso!');
    setTimeout(() => setMensagemSucesso(''), 4000);
  };
// Filtragem dinâmica
  const demandasFiltradas = demandas.filter((item) => {
    if (idsCancelados.includes(item.id)) return false;

    if (apenasMinhas) {
      const usuarioItem = String(item.usuario || '').trim().toLowerCase();
      const ehMinha = 
        usuarioItem === 'mona' || 
        usuarioItem === 'você' || 
        usuarioItem === 'usuário atual' || 
        usuarioItem.includes('mona');

      if (!ehMinha) {
        return false;
      }
    }
  
  
    const atendeTexto =
      item.titulo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.descricao.toLowerCase().includes(searchQuery.toLowerCase());

    const atendeCategoria =
      categoriaAtiva === 'Todas' ||
      item.categoria.toLowerCase() === categoriaAtiva.toLowerCase();

    return atendeTexto && atendeCategoria;
  });

  // Função única e unificada para Publicar Demanda
  const handlePublicar = async () => {
    if (!novoTitulo.trim() || !novaDescricao.trim()) {
      if (Platform.OS === 'web') {
        alert('Por favor, preencha o título e a descrição.');
      } else {
        Alert.alert('Atenção', 'Por favor, preencha o título e a descrição.');
      }
      return;
    }

    const dadosDemanda = {
      titulo: novoTitulo.trim(),
      descricao: novaDescricao.trim(),
      categoria: novaCategoria.trim() || 'Geral',
      localizacao: novoRaio.trim() ? `A ${novoRaio.trim()}km` : 'Próximo',
      urgencia: 'Média' as const,
      usuario: 'Usuário Atual',
    };

    try {
      setCarregando(true);

      if (token) {
        const resposta = await fetch(API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(dadosDemanda),
        });

        if (!resposta.ok) {
          console.warn('Aviso: Backend não salvou na BD, mas vamos atualizar o ecrã localmente.');
        }
      }

      const nova: Demanda = {
        id: Date.now().toString(),
        ...dadosDemanda,
      };

      setDemandas([nova, ...demandas]);
      setModalNovaDemanda(false);
      setNovoTitulo('');
      setNovaCategoria('');
      setNovaDescricao('');
      setNovoRaio('');

      if (Platform.OS === 'web') {
        alert('Demanda publicada com sucesso!');
      } else {
        Alert.alert('Sucesso', 'Demanda publicada com sucesso!');
      }
    } catch (erro) {
      console.error('Erro ao publicar demanda:', erro);
      const nova: Demanda = {
        id: Date.now().toString(),
        ...dadosDemanda,
      };
      setDemandas([nova, ...demandas]);
      setModalNovaDemanda(false);
      setNovoTitulo('');
      setNovaCategoria('');
      setNovaDescricao('');
      setNovoRaio('');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <Provider>
      <Container>
        {/* CABEÇALHO */}
        <Appbar.Header style={{ backgroundColor: '#69445D' }}>
          <Appbar.Content
            title={apenasMinhas ? 'Minhas Solicitações' : 'Mural de Demandas'}
            color="#FFFDFC"
          />
        </Appbar.Header>

        {/* BUSCA E FILTROS */}
        <View style={styles.filtrosSection}>
          <Searchbar
            placeholder="Buscar demandas..."
            onChangeText={setSearchQuery}
            value={searchQuery}
            style={styles.searchBar}
          />

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtrosContainer}
          >
            {['Todas', 'Alimentos', 'Casa', 'Roupas', 'Pet'].map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.chipFiltro,
                  categoriaAtiva === cat && styles.chipFiltroAtivo,
                ]}
                onPress={() => setCategoriaAtiva(cat)}
              >
                <Text
                  style={[
                    styles.textFiltro,
                    categoriaAtiva === cat && styles.textFiltroAtivo,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {mensagemSucesso !== '' && (
          <Text style={styles.mensagemSucesso}>{mensagemSucesso}</Text>
        )}

        <Body>
          <FlatList
            data={demandasFiltradas}
            keyExtractor={(item, index) => `${item.id}-${index}`}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <Card style={styles.card}>
                <Card.Content>
                  <Title style={styles.tituloCard}>{item.titulo}</Title>
                  <Paragraph style={styles.descCard}>{item.descricao}</Paragraph>

                  <View style={styles.tagsContainer}>
                    <Chip style={styles.chipTag} textStyle={styles.chipTagText}>
                      {item.categoria}
                    </Chip>
                    <Chip style={styles.chipTag} textStyle={styles.chipTagText}>
                      📍 {item.localizacao}
                    </Chip>
                  </View>

                  <Paragraph style={styles.usuarioText}>
                    Solicitado por: {item.usuario}
                  </Paragraph>
                </Card.Content>

                <Card.Actions style={styles.cardActions}>
                  <Button
                    mode="contained"
                    style={{ backgroundColor: '#FF6B5A' }}
                    labelStyle={{ color: '#FFFDFC' }}
                    onPress={() => handleAjudar(item)}
                  >
                    Ajudar
                  </Button>

                  <Button
                    mode="outlined"
                    style={{ borderColor: '#8E7DBE' }}
                    labelStyle={{ color: '#8E7DBE' }}
                    onPress={() => setDemandaSelecionada(item)}
                  >
                    Ver detalhes
                  </Button>
                </Card.Actions>
              </Card>
            )}
          />

          <FAB
            icon="plus"
            style={styles.fab}
            onPress={() => setModalNovaDemanda(true)}
            label="Nova Demanda"
            color="#FFFDFC"
          />
        </Body>

        {/* MODAL 1: TELA DE PUBLICAR DEMANDA */}
        <Modal
          visible={modalNovaDemanda}
          animationType="slide"
          onRequestClose={() => setModalNovaDemanda(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setModalNovaDemanda(false)}>
                <Text style={styles.modalBackText}>‹ Voltar</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Publicar Demanda</Text>
              <View style={{ width: 40 }} />
            </View>

            <ScrollView style={{ padding: 16 }}>
              <Text style={styles.label}>Título da Demanda</Text>
              <TextInput
                placeholder="Ex: Cesta Básica para Família"
                value={novoTitulo}
                onChangeText={setNovoTitulo}
                style={styles.inputBox}
              />

              <Text style={styles.label}>Categoria</Text>
              <TextInput
                placeholder="Ex: Alimentos, Roupas, Pet"
                value={novaCategoria}
                onChangeText={setNovaCategoria}
                style={styles.inputBox}
              />

              <Text style={styles.label}>Descrição detalhada</Text>
              <TextInput
                placeholder="Descreva a sua necessidade..."
                value={novaDescricao}
                onChangeText={setNovaDescricao}
                multiline
                numberOfLines={4}
                style={[styles.inputBox, { textAlignVertical: 'top' }]}
              />

              <Text style={styles.label}>Raio de alcance</Text>
              <TextInput
                placeholder="Ex: 2km"
                value={novoRaio}
                onChangeText={setNovoRaio}
                style={[styles.inputBox, { marginBottom: 20 }]}
              />

              <Button
                mode="contained"
                onPress={handlePublicar}
                loading={carregando}
                disabled={carregando}
                style={{ marginTop: 10, backgroundColor: '#FF6B5A' }}
                labelStyle={{ color: '#FFFDFC', fontWeight: 'bold' }}
              >
                Publicar
              </Button>
            </ScrollView>
          </View>
        </Modal>

        {/* MODAL 2: TELA DE DETALHES DA DEMANDA */}
        <Modal
          visible={!!demandaSelecionada}
          animationType="slide"
          onRequestClose={() => setDemandaSelecionada(null)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setDemandaSelecionada(null)}>
                <Text style={styles.modalBackText}>‹ Voltar</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Detalhes da Demanda</Text>
              <View style={{ width: 40 }} />
            </View>

            {demandaSelecionada && (
              <ScrollView style={{ padding: 16 }}>
                <Text style={styles.detalheTitulo}>{demandaSelecionada.titulo}</Text>
                <Text style={styles.detalheTexto}>{demandaSelecionada.descricao}</Text>
                
                <Text style={styles.detalheSubtitulo}>Solicitado por:</Text>
                <Text style={styles.detalheTexto}>{demandaSelecionada.usuario}</Text>

                <Text style={styles.detalheSubtitulo}>Categoria:</Text>
                <Text style={styles.detalheTexto}>{demandaSelecionada.categoria}</Text>

                <Button
                  mode="contained"
                  onPress={() => {
                    const item = demandaSelecionada;
                    setDemandaSelecionada(null);
                    handleAjudar(item);
                  }}
                  style={{ marginTop: 20, backgroundColor: '#FF6B5A' }}
                  labelStyle={{ color: '#FFFDFC', fontWeight: 'bold' }}
                >
                  Ajudar
                </Button>

                {apenasMinhas &&
                  (confirmarCancelamento ? (
                    <View style={{ marginTop: 16 }}>
                      <Text style={{ marginBottom: 10, fontWeight: 'bold', color: '#69445D' }}>
                        Tem certeza que deseja cancelar esta solicitação?
                      </Text>

                      <Button
                        mode="contained"
                        buttonColor="#FF6B5A"
                        onPress={() => handleCancelarDemanda(demandaSelecionada)}
                      >
                        Sim, cancelar
                      </Button>

                      <Button
                        mode="outlined"
                        textColor="#69445D"
                        style={{ marginTop: 8, borderColor: '#69445D' }}
                        onPress={() => setConfirmarCancelamento(false)}
                      >
                        Não
                      </Button>
                    </View>
                  ) : (
                    <Button
                      mode="outlined"
                      textColor="#FF6B5A"
                      style={{ marginTop: 12, borderColor: '#FF6B5A' }}
                      onPress={() => setConfirmarCancelamento(true)}
                    >
                      Cancelar solicitação
                    </Button>
                  ))}
              </ScrollView>
            )}
          </View>
        </Modal>
      </Container>
    </Provider>
  );
};

const styles = StyleSheet.create({
  filtrosContainer: {
    paddingVertical: 6,
    flexDirection: 'row',
  },
  chipFiltro: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#E0E0E0',
    marginRight: 8,
  },
  chipFiltroAtivo: {
    backgroundColor: '#69445D',
  },
  textFiltro: {
    color: '#333',
    fontSize: 14,
  },
  textFiltroAtivo: {
    color: '#FFFDFC',
    fontWeight: 'bold',
  },
  filtrosSection: {
    padding: 12,
    backgroundColor: '#F8F9FA',
  },
  searchBar: {
    marginBottom: 8,
    borderRadius: 8,
    backgroundColor: '#FFFDFC',
    elevation: 1,
  },
  list: {
    paddingBottom: 80,
  },
  card: {
    marginBottom: 12,
    backgroundColor: '#FFFDFC',
    borderRadius: 12,
    borderColor: '#F3A883',
    borderWidth: 1,
    elevation: 2,
  },
  tituloCard: {
    color: '#69445D',
    fontWeight: 'bold',
    fontSize: 18,
  },
  descCard: {
    color: '#4A3E3D',
    marginVertical: 6,
  },
  tagsContainer: {
    flexDirection: 'row',
    gap: 6,
    marginVertical: 6,
  },
  chipTag: {
    backgroundColor: '#F3A883',
    height: 28,
  },
  chipTagText: {
    color: '#69445D',
    fontSize: 11,
    fontWeight: 'bold',
  },
  usuarioText: {
    fontSize: 12,
    color: '#8E7DBE',
    marginTop: 4,
    fontWeight: '600',
  },
  cardActions: {
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    marginTop: 8,
    justifyContent: 'space-between',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#FF6B5A',
    borderRadius: 28,
  },
  modalContainer: {
    flex: 1,
    width: '100%',
    backgroundColor: '#FFFDFC',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 15,
    backgroundColor: '#69445D',
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  modalBackText: {
    fontSize: 16,
    color: '#FFFDFC',
    fontWeight: 'bold',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFDFC',
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4A3E3D',
    marginBottom: 4,
  },
  inputBox: {
    borderWidth: 1,
    borderColor: '#D8C7D3',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    backgroundColor: '#FFFDFC',
  },
  detalheTitulo: {
    fontSize: 22,
    color: '#69445D',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  detalheSubtitulo: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#8E7DBE',
    marginTop: 12,
  },
  detalheTexto: {
    fontSize: 16,
    color: '#333',
    marginTop: 4,
  },
  mensagemSucesso: {
    color: '#2E7D32',
    backgroundColor: '#E8F5E9',
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 12,
    marginTop: 8,
    fontWeight: '600',
  },
});

export default MuralDemandas;