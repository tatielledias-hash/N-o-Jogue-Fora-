import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import { API_URL as BASE_API_URL } from '../services/api';

export type NovaDemandaPayload = {
  titulo: string;
  descricao: string;
  categoria: string;
  localizacao: string;
  raio_km?: number;
  urgencia: 'Baixa' | 'Média' | 'Alta';
  usuario: string;
};

type UsuarioInfo = {
  nome?: string;
  name?: string;
  usuario?: string;
} | null;

type CadastrarDemandaProps = {
  token?: string;
  nomeUsuario?: string;
  usuarioLogado?: UsuarioInfo;
  onDemandaCadastrada?: (novaDemanda: NovaDemandaPayload & { id?: string }) => void;
};

const API_URL = `${BASE_API_URL}/demandas`;

const CATEGORIAS = [
  'Alimentos',
  'Casa',
  'Roupas',
  'Pet',
  'Higiene',
  'Outros',
];

function parseRaioKm(raio?: string): number | undefined {
  if (!raio?.trim()) return undefined;
  const limpo = raio.trim().replace(',', '.').replace(/\s*km$/i, '').trim();
  const numero = Number(limpo);
  return Number.isFinite(numero) && numero > 0 ? numero : undefined;
}

function resolverNomeSolicitante(
  nomeParam?: string,
  nomeProp?: string,
  usuarioLogado?: UsuarioInfo,
): string {
  const candidato =
    nomeParam?.trim() ||
    nomeProp?.trim() ||
    usuarioLogado?.nome?.trim() ||
    usuarioLogado?.name?.trim() ||
    usuarioLogado?.usuario?.trim();

  if (candidato && candidato.toLowerCase() !== 'usuário atual') {
    return candidato;
  }

  return 'Mona';
}

export default function CadastrarDemandaScreen({
  token,
  nomeUsuario,
  usuarioLogado,
  onDemandaCadastrada,
}: CadastrarDemandaProps) {
  const route = useRoute<any>();
  const nomeSolicitante = resolverNomeSolicitante(
    route.params?.nomeUsuario,
    nomeUsuario,
    usuarioLogado,
  );

  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [categoria, setCategoria] = useState('Alimentos');
  const [raio, setRaio] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState('');
  const [mensagemSucesso, setMensagemSucesso] = useState('');

  async function handlePublicar() {
    setMensagemErro('');
    setMensagemSucesso('');

    if (!titulo.trim() || !descricao.trim()) {
      const msg = 'Preencha o título e a descrição da demanda.';
      setMensagemErro(msg);
      if (Platform.OS === 'web') {
        window.alert(msg);
      } else {
        Alert.alert('Atenção', msg);
      }
      return;
    }

    const raioKm = parseRaioKm(raio);

    const dadosDemanda: NovaDemandaPayload = {
      titulo: titulo.trim(),
      descricao: descricao.trim(),
      categoria: categoria || 'Outros',
      localizacao: 'Próximo',
      ...(raioKm !== undefined ? { raio_km: raioKm } : {}),
      urgencia: 'Média',
      usuario: nomeSolicitante,
    };

    try {
      setCarregando(true);

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const resposta = await fetch(API_URL, {
        method: 'POST',
        headers,
        body: JSON.stringify(dadosDemanda),
      });

      let criada: NovaDemandaPayload & { id?: string } = {
        id: Date.now().toString(),
        ...dadosDemanda,
      };

      if (resposta.ok) {
        const corpo = await resposta.json().catch(() => null);
        if (corpo && (corpo.id || corpo.id_demanda)) {
          const usuarioResposta = String(
            corpo.usuario ||
              corpo.nome_usuario ||
              corpo.usuario_nome ||
              corpo.solicitante ||
              '',
          ).trim();

          criada = {
            ...dadosDemanda,
            id: String(corpo.id ?? corpo.id_demanda),
            titulo: corpo.titulo || dadosDemanda.titulo,
            descricao: corpo.descricao || dadosDemanda.descricao,
            categoria:
              corpo.categoria || corpo.nome_categoria || dadosDemanda.categoria,
            localizacao: corpo.localizacao
              ? String(corpo.localizacao).replace(/(km)+$/i, 'km')
              : dadosDemanda.localizacao,
            raio_km:
              corpo.raio_km !== undefined
                ? Number(corpo.raio_km)
                : dadosDemanda.raio_km,
            usuario:
              usuarioResposta &&
              usuarioResposta.toLowerCase() !== 'usuário atual'
                ? usuarioResposta
                : nomeSolicitante,
          };
        }
      }

      setMensagemSucesso('Demanda publicada com sucesso!');
      setTitulo('');
      setDescricao('');
      setCategoria('Alimentos');
      setRaio('');

      if (onDemandaCadastrada) {
        onDemandaCadastrada(criada);
      }
    } catch {
      const novaLocal = {
        id: Date.now().toString(),
        ...dadosDemanda,
      };
      setMensagemSucesso('Demanda adicionada ao mural.');
      if (onDemandaCadastrada) {
        onDemandaCadastrada(novaLocal);
      }
    } finally {
      setCarregando(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.conteudo}>
      <View style={styles.grupo}>
        <Text style={styles.label}>Título da demanda *</Text>
        <TextInput
          placeholder="Ex: Cesta Básica para Família"
          placeholderTextColor="#999999"
          value={titulo}
          onChangeText={setTitulo}
          style={styles.input}
        />
      </View>

      <View style={styles.grupo}>
        <Text style={styles.label}>Descrição detalhada *</Text>
        <TextInput
          placeholder="Descreva a sua necessidade..."
          placeholderTextColor="#999999"
          value={descricao}
          onChangeText={setDescricao}
          multiline
          numberOfLines={4}
          style={[styles.input, styles.inputArea]}
        />
      </View>

      <View style={styles.grupo}>
        <Text style={styles.label}>Categoria *</Text>
        <View style={styles.opcoes}>
          {CATEGORIAS.map((cat) => {
            const ativa = categoria === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.opcao, ativa && styles.opcaoAtiva]}
                activeOpacity={0.8}
                onPress={() => setCategoria(cat)}
              >
                <Text style={styles.textoOpcao}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.grupo}>
        <Text style={styles.label}>Raio de alcance (km)</Text>
        <TextInput
          placeholder="Ex: 8"
          placeholderTextColor="#999999"
          value={raio}
          onChangeText={setRaio}
          keyboardType="numeric"
          style={styles.input}
        />
      </View>

      <Text style={styles.ajuda}>* Campos obrigatórios</Text>

      {mensagemErro !== '' && (
        <Text style={styles.mensagemErro}>{mensagemErro}</Text>
      )}

      <TouchableOpacity
        style={styles.botao}
        onPress={handlePublicar}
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
  inputArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  opcoes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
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
  ajuda: {
    color: '#7F7380',
    marginBottom: 12,
    fontSize: 13,
  },
  botao: {
    backgroundColor: '#FF6B5A',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 6,
  },
  textoBotao: {
    color: '#FFFDFC',
    fontSize: 16,
    fontWeight: 'bold',
  },
  mensagemErro: {
    color: '#B3261E',
    backgroundColor: '#FDECEA',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    fontWeight: '600',
  },
  mensagemSucesso: {
    color: '#2E7D32',
    backgroundColor: '#E8F5E9',
    padding: 12,
    borderRadius: 8,
    marginTop: 14,
    fontWeight: '600',
  },
});