
import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  Alert,
  ScrollView,
  Platform,
} from 'react-native';

import {
  Button,
  Card,
  Title,
  Paragraph,
  FAB,
  Portal,
  Dialog,
  Provider,
  Chip,
  Appbar,
} from 'react-native-paper';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { Rotas } from '../navigation/AppNavigator';

// Componentes do projeto
import Container from '../components/Container';
import Body from '../components/Body';
import Input from '../components/Input';
import Menu from '../components/Menu';

// Estrutura de uma demanda
type Demanda = {
  id: string;
  titulo: string;
  descricao: string;
  usuario: string;
  id_usuario: number | null;
  id_item: number | null;
  id_pedido: number | null;
  fichas_utilizadas: string | number;
  horario_retirada: string;
  local_retirada: string;
};

// Tipagem da navegação
type NavegacaoMural = NativeStackNavigationProp<
  Rotas,
  'MuralDemandas'
>;

const MuralDemandas = () => {
  // Acesso às rotas do aplicativo
  const navigation = useNavigation<NavegacaoMural>();

  // NAVEGAÇÃO PELO MENU INFERIOR
  const navegarPeloMenu = (tela: string): void => {
    switch (tela) {
      case 'Home':
        navigation.navigate('Inicio');
        break;

      case 'MuralDemandas':
        // O usuário já está no Mural
        break; case 'Catalogo':
        
         navigation.navigate('Catalogo');
        break;

       case 'MinhasDoacoes':
        navigation.navigate('MinhasDoacoes');
        break;

      case 'Perfil':
        navigation.navigate('Perfil');
        break;

      default:
        break;
    }
  };

  // Lista inicial de dados para testes na interface
  const [demandas, setDemandas] = useState<Demanda[]>([
    {
      id: '1',
      titulo: 'Cesta Básica para Família',
      descricao: 'Pedido de doação de alimentos não perecíveis.',
      usuario: 'Maria Silva',
      id_usuario: 101,
      id_item: 12,
      id_pedido: 1,
      fichas_utilizadas: '2',
      horario_retirada: '14:00 - 17:00',
      local_retirada: 'Rua Principal, 123 - Centro',
    },
    {
      id: '2',
      titulo: 'Roupas de Frio (Infantil)',
      descricao: 'Casacos de frio para crianças pequenas.',
      usuario: 'Cariza',
      id_usuario: 102,
      id_item: 15,
      id_pedido: 2,
      fichas_utilizadas: '1',
      horario_retirada: '09:00 - 12:00',
      local_retirada: 'Bairro Novo, 45',
    },
  ]);

  // Estados de controle do formulário e do modal
  const [visible, setVisible] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [idUsuario, setIdUsuario] = useState('');
  const [idItem, setIdItem] = useState('');
  const [idPedido, setIdPedido] = useState('');
  const [fichasUtilizadas, setFichasUtilizadas] = useState('');
  const [horarioRetirada, setHorarioRetirada] = useState('');
  const [localRetirada, setLocalRetirada] = useState('');

  // ABRIR MODAL: NOVA DEMANDA OU EDIÇÃO
  const showModal = (item: Demanda | null = null) => {
    if (item) {
      setEditId(item.id);
      setTitulo(item.titulo);
      setDescricao(item.descricao);
      setIdUsuario(String(item.id_usuario || ''));
      setIdItem(String(item.id_item || ''));
      setIdPedido(String(item.id_pedido || ''));
      setFichasUtilizadas(
        String(item.fichas_utilizadas || '')
      );
      setHorarioRetirada(item.horario_retirada || '');
      setLocalRetirada(item.local_retirada || '');
    } else {
      setEditId(null);
      setTitulo('');
      setDescricao('');
      setIdUsuario('');
      setIdItem('');
      setIdPedido('');
      setFichasUtilizadas('');
      setHorarioRetirada('');
      setLocalRetirada('');
    }

    setVisible(true);
  };

  // FECHAR MODAL
  const hideModal = () => {
    setVisible(false);
  };

  // SALVAR DEMANDA: CRIAR OU ATUALIZAR
  const handleSalvar = () => {
    if (!titulo || !descricao) {
      Alert.alert(
        'Atenção',
        'Por favor, preencha o título e a descrição.'
      );
      return;
    }

    const dadosFormulario = {
      titulo,
      descricao,
      id_usuario: idUsuario
        ? Number(idUsuario)
        : null,
      id_item: idItem
        ? Number(idItem)
        : null,
      id_pedido: idPedido
        ? Number(idPedido)
        : null,
      fichas_utilizadas: fichasUtilizadas
        ? Number(fichasUtilizadas)
        : 0,
      horario_retirada: horarioRetirada,
      local_retirada: localRetirada,
      usuario: 'Usuário Atual',
    };

    if (editId) {
      setDemandas(
        demandas.map((item) =>
          item.id === editId
            ? { ...item, ...dadosFormulario }
            : item
        )
      );
    } else {
      setDemandas([
        ...demandas,
        {
          id: Date.now().toString(),
          ...dadosFormulario,
        },
      ]);
    }

    hideModal();
  };

  // EXCLUIR DEMANDA
  const handleExcluir = (id: string) => {
    const executarExclusao = () => {
      setDemandas(
        demandas.filter((item) => item.id !== id)
      );
    };

    if (Platform.OS === 'web') {
      if (
        window.confirm(
          'Deseja realmente eliminar este pedido?'
        )
      ) {
        executarExclusao();
      }
    } else {
      Alert.alert(
        'Confirmar Exclusão',
        'Deseja realmente eliminar este pedido?',
        [
          {
            text: 'Cancelar',
            style: 'cancel',
          },
          {
            text: 'Excluir',
            onPress: executarExclusao,
          },
        ]
      );
    }
  };

  // RENDERIZAR CADA CARD DO MURAL
  const renderItem = ({
    item,
  }: {
    item: Demanda;
  }) => (
    <Card style={styles.card}>
      <Card.Content>
        <Title style={styles.tituloCard}>
          {item.titulo}
        </Title>

        <Paragraph style={styles.descCard}>
          {item.descricao}
        </Paragraph>

        <View style={styles.infoContainer}>
          {item.local_retirada ? (
            <Paragraph style={styles.detalheText}>
              📍 Local: {item.local_retirada}
            </Paragraph>
          ) : null}

          {item.horario_retirada ? (
            <Paragraph style={styles.detalheText}>
              ⏰ Horário: {item.horario_retirada}
            </Paragraph>
          ) : null}

          {item.fichas_utilizadas ? (
            <Chip
              style={styles.chip}
              textStyle={styles.chipText}
            >
              Fichas: {item.fichas_utilizadas}
            </Chip>
          ) : null}
        </View>

        <Paragraph style={styles.usuarioText}>
          Solicitado por: {item.usuario}
        </Paragraph>
      </Card.Content>

      <Card.Actions style={styles.cardActions}>
        <Button
          mode="contained"
          buttonColor="#FF6B5A"
          textColor="#FFFDFC"
        >
          Ajudar / Resgatar
        </Button>

        <Button
          mode="text"
          textColor="#8E7DBE"
          onPress={() => showModal(item)}
        >
          Editar
        </Button>

        <Button
          mode="text"
          textColor="#69445D"
          onPress={() => handleExcluir(item.id)}
        >
          Excluir
        </Button>
      </Card.Actions>
    </Card>
  );

  return (
    <Provider>
      <Container>

        {/* CABEÇALHO DO MURAL */}
        <Appbar.Header
          style={{
            backgroundColor: '#69445D',
          }}
        >
          <Appbar.Content
            title="Mural de Demandas"
            titleStyle={{
              color: '#FFFDFC',
            }}
          />
        </Appbar.Header>

        {/* CONTEÚDO PRINCIPAL */}
        <Body>
          <FlatList
            data={demandas}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.list}
          />

          {/* BOTÃO NOVA DEMANDA */}
          <FAB
            icon="plus"
            style={styles.fab}
            onPress={() => showModal()}
            label="Nova Demanda"
            color="#FFFDFC"
          />

          {/* MODAL DE CADASTRO E EDIÇÃO */}
          <Portal>
            <Dialog
              visible={visible}
              onDismiss={hideModal}
              style={styles.dialog}
            >
              <Dialog.Title style={styles.dialogTitle}>
                {editId
                  ? 'Editar Demanda'
                  : 'Nova Demanda'}
              </Dialog.Title>

              <Dialog.ScrollArea>
                <ScrollView
                  contentContainerStyle={
                    styles.dialogContent
                  }
                >
                  <Input
                    label="Título da necessidade *"
                    value={titulo}
                    onChangeText={setTitulo}
                  />

                  <Input
                    label="Descrição detalhada *"
                    value={descricao}
                    onChangeText={setDescricao}
                    multiline
                  />

                  <Input
                    label="Local de Retirada"
                    value={localRetirada}
                    onChangeText={setLocalRetirada}
                    placeholder="Ex: Rua Central, nº 100"
                  />

                  <Input
                    label="Horário de Retirada"
                    value={horarioRetirada}
                    onChangeText={setHorarioRetirada}
                    placeholder="Ex: Seg a Sex das 14h às 18h"
                  />

                  <View style={styles.row}>
                    <View style={styles.halfInput}>
                      <Input
                        label="Fichas"
                        value={fichasUtilizadas}
                        onChangeText={setFichasUtilizadas}
                        keyboardType="numeric"
                      />
                    </View>

                    <View style={styles.halfInput}>
                      <Input
                        label="ID Usuário"
                        value={idUsuario}
                        onChangeText={setIdUsuario}
                        keyboardType="numeric"
                      />
                    </View>
                  </View>

                  <View style={styles.row}>
                    <View style={styles.halfInput}>
                      <Input
                        label="ID Item"
                        value={idItem}
                        onChangeText={setIdItem}
                        keyboardType="numeric"
                      />
                    </View>

                    <View style={styles.halfInput}>
                      <Input
                        label="ID Pedido"
                        value={idPedido}
                        onChangeText={setIdPedido}
                        keyboardType="numeric"
                      />
                    </View>
                  </View>
                </ScrollView>
              </Dialog.ScrollArea>

              <Dialog.Actions>
                <Button
                  textColor="#69445D"
                  onPress={hideModal}
                >
                  Cancelar
                </Button>

                <Button
                  mode="contained"
                  buttonColor="#FF6B5A"
                  onPress={handleSalvar}
                >
                  Salvar
                </Button>
              </Dialog.Actions>
            </Dialog>
          </Portal>
        </Body>

        {/* MENU INFERIOR COM NAVEGAÇÃO FUNCIONAL */}
        <Menu
          telaAtual="MuralDemandas"
          aoNavegar={navegarPeloMenu}
        />

      </Container>
    </Provider>
  );
};

// ESTILOS DO MURAL
const styles = StyleSheet.create({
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
    marginBottom: 8,
  },

  infoContainer: {
    marginVertical: 4,
  },

  detalheText: {
    fontSize: 13,
    color: '#555555',
  },

  chip: {
    backgroundColor: '#F3A883',
    alignSelf: 'flex-start',
    marginTop: 6,
  },

  chipText: {
    color: '#69445D',
    fontWeight: 'bold',
  },

  usuarioText: {
    fontSize: 12,
    color: '#8E7DBE',
    marginTop: 8,
    fontWeight: '600',
  },

  cardActions: {
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    marginTop: 8,
  },

  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#FF6B5A',
    borderRadius: 28,
  },

  dialog: {
    backgroundColor: '#FFFDFC',
    maxHeight: '80%',
  },

  dialogTitle: {
    color: '#69445D',
  },

  dialogContent: {
    paddingHorizontal: 0,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  halfInput: {
    width: '48%',
  },
});

export default MuralDemandas;
