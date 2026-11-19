import React, { useState } from 'react';
import { StyleSheet, Text, View, FlatList, Alert, Platform, Modal, TextInput, TouchableOpacity } from 'react-native';
import { Button } from 'react-native-paper';

export default function MinhasSolicitacoesScreen() {
  const [solicitacoes, setSolicitacoes] = useState([
    { id: '1', titulo: 'Cadeira de Sol', status: 'Pendente', data: '17/11/2026' },
    { id: '2', titulo: 'Cama para Pet', status: 'Pendente', data: '17/11/2026' },
  ]);

  const [modalEditVisible, setModalEditVisible] = useState(false);
  const [itemEmEdicao, setItemEmEdicao] = useState<any>(null);
  const [novoTituloEdit, setNovoTituloEdit] = useState('');

  const abrirEdicao = (item: any) => {
    setItemEmEdicao(item);
    setNovoTituloEdit(item.titulo);
    setModalEditVisible(true);
  };

  const salvarEdicao = () => {
    if (!novoTituloEdit.trim()) {
      Alert.alert('Atenção', 'O título não pode estar vazio.');
      return;
    }

    setSolicitacoes(
      solicitacoes.map((item) =>
        item.id === itemEmEdicao.id ? { ...item, titulo: novoTituloEdit.trim() } : item
      )
    );
    setModalEditVisible(false);
    setItemEmEdicao(null);
  };

  const handleCancelar = (id: string, titulo: string) => {
    const mensagem = `Tem certeza que deseja cancelar a solicitação "${titulo}"?`;
    
    if (Platform.OS === 'web') {
      if (window.confirm(mensagem)) {
        setSolicitacoes(solicitacoes.filter((item) => item.id !== id));
      }
    } else {
      Alert.alert(
        'Cancelar Solicitação',
        mensagem,
        [
          { text: 'Não', style: 'cancel' },
          {
            text: 'Sim, cancelar',
            style: 'destructive',
            onPress: () => setSolicitacoes(solicitacoes.filter((item) => item.id !== id)),
          },
        ]
      );
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Minhas Solicitações</Text>
      
      <FlatList
        data={solicitacoes}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.titulo}>{item.titulo}</Text>
            <Text style={styles.status}>Status: {item.status}</Text>
            <Text style={styles.data}>Data: {item.data}</Text>

            <View style={styles.buttonContainer}>
              <Button
                mode="outlined"
                style={styles.btnEditar}
                labelStyle={styles.btnEditarText}
                onPress={() => abrirEdicao(item)}
              >
                Editar solicitação
              </Button>

              <Button
                mode="outlined"
                style={styles.btnCancelar}
                labelStyle={styles.btnCancelarText}
                onPress={() => handleCancelar(item.id, item.titulo)}
              >
                Cancelar solicitação
              </Button>
            </View>
          </View>
        )}
      />

      {/* MODAL DE EDIÇÃO */}
      <Modal
        visible={modalEditVisible}
        animationType="slide"
        onRequestClose={() => setModalEditVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setModalEditVisible(false)}>
              <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#6200ee' }}>‹ Voltar</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Editar Solicitação</Text>
            <View style={{ width: 40 }} />
          </View>

          <View style={{ padding: 20 }}>
            <Text style={{ marginBottom: 8, fontWeight: 'bold', color: '#333' }}>Novo Título</Text>
            <TextInput
              value={novoTituloEdit}
              onChangeText={setNovoTituloEdit}
              style={styles.input}
            />

            <Button
              mode="contained"
              onPress={salvarEdicao}
              style={{ marginTop: 20, backgroundColor: '#6200ee' }}
            >
              Salvar Alterações
            </Button>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5', paddingTop: 60 },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, color: '#333' },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 8, marginBottom: 15, elevation: 2 },
  titulo: { fontSize: 18, fontWeight: 'bold', color: '#4B3654' },
  status: { fontSize: 14, color: '#666', marginTop: 5 },
  data: { fontSize: 12, color: '#999', marginTop: 5, marginBottom: 12 },
  buttonContainer: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 10,
    gap: 8,
  },
  btnEditar: {
    borderColor: '#8E7DBE',
    borderRadius: 8,
  },
  btnEditarText: {
    color: '#8E7DBE',
  },
  btnCancelar: {
    borderColor: '#FF6B5A',
    borderRadius: 8,
  },
  btnCancelarText: {
    color: '#FF6B5A',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFDFC',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
    backgroundColor: '#F8F9FA',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#222',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 10,
    backgroundColor: '#fff',
    fontSize: 16,
  },
});