import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Button, FAB } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';

type Item = {
  id_item: number;
  titulo: string;
  descricao?: string;
  tipo_item: string;
  estado_conservacao?: string;
  foto?: string | null;
  status: string;
  id_categoria?: number;
  categoria?: {
    id_categoria?: number;
    nome?: string;
    nome_categoria?: string;
  };
  distancia_estimada?: string | number | null;
  localizacao?: {
    distancia?: number | string;
  };
  data_validade?: string;
  data_publicacao?: string;
};

type OpcaoSelect = {
  id: string;
  label: string;
};

const categorias = [
  { id: 0, nome: 'Todas' },
  { id: 1, nome: 'Alimentos' },
  { id: 2, nome: 'Casa' },
  { id: 3, nome: 'Roupas' },
  { id: 4, nome: 'Pet' },
  { id: 5, nome: 'Higiene' },
  { id: 6, nome: 'Outros' },
];

const opcoesLocalizacao: OpcaoSelect[] = [
  { id: 'TODAS', label: 'Localização' },
  { id: 'ATE_2', label: 'Até 2 km' },
  { id: 'ATE_5', label: 'Até 5 km' },
  { id: 'ATE_10', label: 'Até 10 km' },
];

const opcoesUrgencia: OpcaoSelect[] = [
  { id: 'TODAS', label: 'Urgência' },
  { id: 'URGENTE', label: 'Vencimento próximo' },
  { id: 'GRATUITAS', label: 'Resgate gratuito' },
];

function IconeLupa() {
  return (
    <View style={styles.lupaContainer} accessible={false}>
      <View style={styles.lupaCirculo} />
      <View style={styles.lupaHaste} />
    </View>
  );
}

function extrairKm(item: Item): number | null {
  const origem =
    item.distancia_estimada ?? item.localizacao?.distancia ?? null;
  if (origem === null || origem === undefined) return null;
  const texto = String(origem).replace(',', '.');
  const match = texto.match(/[\d.]+/);
  if (!match) return null;
  const valor = parseFloat(match[0]);
  return Number.isNaN(valor) ? null : valor;
}

function formatarDistancia(item: Item): string | null {
  const origem =
    item.distancia_estimada ?? item.localizacao?.distancia ?? null;
  if (origem === null || origem === undefined) return null;
  const texto = String(origem).trim();
  if (!texto) return null;
  if (texto.toLowerCase().includes('km')) {
    return texto;
  }
  return `${texto} km`;
}

function verificarUrgenciaItem(item: Item): boolean {
  if (!item.data_validade) return false;
  let ano: number;
  let mes: number;
  let dia: number;

  if (item.data_validade.includes('T')) {
    const [dataParte] = item.data_validade.split('T');
    const partes = dataParte.split('-');
    if (partes.length !== 3) return false;
    ano = parseInt(partes[0], 10);
    mes = parseInt(partes[1], 10) - 1;
    dia = parseInt(partes[2], 10);
  } else if (item.data_validade.includes('-')) {
    const partes = item.data_validade.split('-');
    if (partes.length !== 3) return false;
    ano = parseInt(partes[0], 10);
    mes = parseInt(partes[1], 10) - 1;
    dia = parseInt(partes[2], 10);
  } else {
    const partes = item.data_validade.split('/');
    if (partes.length !== 3) return false;
    dia = parseInt(partes[0], 10);
    mes = parseInt(partes[1], 10) - 1;
    ano = parseInt(partes[2], 10);
  }

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const validade = new Date(ano, mes, dia);
  validade.setHours(0, 0, 0, 0);
  const diffDias = Math.ceil(
    (validade.getTime() - hoje.getTime()) / (1000 * 3600 * 24)
  );
  return diffDias >= 0 && diffDias <= 3;
}

function obterDataPublicacao(item: any): Date | null {
  const bruto =
    item?.data_publicacao ??
    item?.dataPublicacao ??
    item?.criado_em ??
    item?.createdAt ??
    null;

  if (!bruto) return null;

  if (bruto instanceof Date) {
    return Number.isNaN(bruto.getTime()) ? null : bruto;
  }

  const texto = String(bruto).trim();

  if (/^\d{4}-\d{2}-\d{2}$/.test(texto)) {
    const [ano, mes, dia] = texto.split('-').map(Number);
    return new Date(ano, mes - 1, dia, 0, 0, 0, 0);
  }

  if (/^\d{2}\/\d{2}\/\d{4}$/.test(texto)) {
    const [dia, mes, ano] = texto.split('/').map(Number);
    return new Date(ano, mes - 1, dia, 0, 0, 0, 0);
  }

  const data = new Date(texto);
  return Number.isNaN(data.getTime()) ? null : data;
}

function verificarGratuitoItem(item: any): boolean {
  const bruto =
    item?.data_publicacao ??
    item?.data_disponibilizacao ??
    item?.dataPublicacao ??
    item?.dataDisponibilizacao ??
    null;

  if (!bruto) return false;

  let ano: number;
  let mes: number;
  let dia: number;

  if (bruto instanceof Date) {
    if (Number.isNaN(bruto.getTime())) return false;
    ano = bruto.getFullYear();
    mes = bruto.getMonth();
    dia = bruto.getDate();
  } else {
    const texto = String(bruto).trim();

    if (texto.includes('T')) {
      const [dataParte] = texto.split('T');
      const partes = dataParte.split('-');
      if (partes.length !== 3) return false;
      ano = parseInt(partes[0], 10);
      mes = parseInt(partes[1], 10) - 1;
      dia = parseInt(partes[2], 10);
    } else if (/^\d{4}-\d{2}-\d{2}/.test(texto)) {
      const partes = texto.slice(0, 10).split('-');
      if (partes.length !== 3) return false;
      ano = parseInt(partes[0], 10);
      mes = parseInt(partes[1], 10) - 1;
      dia = parseInt(partes[2], 10);
    } else if (texto.includes('/')) {
      const partes = texto.split('/');
      if (partes.length !== 3) return false;
      dia = parseInt(partes[0], 10);
      mes = parseInt(partes[1], 10) - 1;
      ano = parseInt(partes[2], 10);
    } else {
      const data = new Date(texto);
      if (Number.isNaN(data.getTime())) return false;
      ano = data.getFullYear();
      mes = data.getMonth();
      dia = data.getDate();
    }
  }

  const publicacao = new Date(ano, mes, dia);
  publicacao.setHours(0, 0, 0, 0);

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  const diferencaEmMs = hoje.getTime() - publicacao.getTime();
  const diferencaEmHoras = diferencaEmMs / (1000 * 3600);

  return diferencaEmHoras >= 48;
}

export default function CatalogoScreen({ navigation, route, token }: any) {
  const [itens, setItens] = useState<Item[]>([]);
  const [buscando, setBuscando] = useState(true);
  const [erro, setErro] = useState('');

  const [pesquisa, setPesquisa] = useState('');
  const [categoriaSelecionada, setCategoriaSelecionada] = useState<number>(
    route?.params?.categoriaInicial ?? 0
  );
  const [localizacaoSelecionada, setLocalizacaoSelecionada] =
    useState<string>('TODAS');
  const [urgenciaSelecionada, setUrgenciaSelecionada] =
    useState<string>('TODAS');

  const [menuAberto, setMenuAberto] = useState<
    'CATEGORIA' | 'LOCALIZACAO' | 'URGENCIA' | null
  >(null);

  useEffect(() => {
    setCategoriaSelecionada(route?.params?.categoriaInicial ?? 0);
  }, [route?.params?.categoriaInicial]);

  const carregarItens = useCallback(async () => {
    try {
      setBuscando(true);
      setErro('');

      const resposta = await fetch('http://localhost:3000/itens', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!resposta.ok) {
        throw new Error('Não foi possível carregar as doações.');
      }

      const dados = await resposta.json();
      setItens(Array.isArray(dados) ? dados : []);
    } catch {
      setErro('Não foi possível conectar ao servidor.');
    } finally {
      setBuscando(false);
    }
  }, [token]);

  useEffect(() => {
    carregarItens();
  }, [carregarItens]);

  useFocusEffect(
    useCallback(() => {
      carregarItens();
    }, [carregarItens])
  );

  function nomeCategoria(item: Item) {
    return (
      item.categoria?.nome_categoria ||
      item.categoria?.nome ||
      'Categoria não informada'
    );
  }

  const categoriaAtualLabel = useMemo(() => {
    if (categoriaSelecionada === 0) return 'Categoria';
    return (
      categorias.find((c) => c.id === categoriaSelecionada)?.nome ||
      'Categoria'
    );
  }, [categoriaSelecionada]);

  const localizacaoAtualLabel = useMemo(() => {
    return (
      opcoesLocalizacao.find((o) => o.id === localizacaoSelecionada)?.label ||
      'Localização'
    );
  }, [localizacaoSelecionada]);

  const urgenciaAtualLabel = useMemo(() => {
    return (
      opcoesUrgencia.find((o) => o.id === urgenciaSelecionada)?.label ||
      'Urgência'
    );
  }, [urgenciaSelecionada]);

  const itensFiltrados = useMemo(() => {
    const termo = pesquisa.trim().toLowerCase();

    return itens.filter((item) => {
      const correspondePesquisa =
        !termo ||
        item.titulo.toLowerCase().includes(termo) ||
        (item.descricao || '').toLowerCase().includes(termo);

      const idCategoria = item.id_categoria ?? item.categoria?.id_categoria;
      const nomeCatItem = nomeCategoria(item).trim().toLowerCase();
      const nomeCatFiltro = (
        categorias.find((c) => c.id === categoriaSelecionada)?.nome || ''
      )
        .trim()
        .toLowerCase();

      const correspondeCategoria =
        categoriaSelecionada === 0 ||
        idCategoria === categoriaSelecionada ||
        nomeCatItem === nomeCatFiltro;

      let correspondeLocalizacao = true;
      if (localizacaoSelecionada !== 'TODAS') {
        const km = extrairKm(item);
        if (km === null) {
          correspondeLocalizacao = false;
        } else if (localizacaoSelecionada === 'ATE_2') {
          correspondeLocalizacao = km <= 2;
        } else if (localizacaoSelecionada === 'ATE_5') {
          correspondeLocalizacao = km <= 5;
        } else if (localizacaoSelecionada === 'ATE_10') {
          correspondeLocalizacao = km <= 10;
        }
      }

      let correspondeUrgencia = true;
      if (urgenciaSelecionada === 'URGENTE') {
        correspondeUrgencia = verificarUrgenciaItem(item);
      } else if (urgenciaSelecionada === 'GRATUITAS') {
        correspondeUrgencia = verificarGratuitoItem(item);
      }

      return (
        correspondePesquisa &&
        correspondeCategoria &&
        correspondeLocalizacao &&
        correspondeUrgencia &&
        item.status === 'DISPONIVEL'
      );
    });
  }, [
    itens,
    pesquisa,
    categoriaSelecionada,
    localizacaoSelecionada,
    urgenciaSelecionada,
  ]);

  function alternarMenu(tipo: 'CATEGORIA' | 'LOCALIZACAO' | 'URGENCIA') {
    setMenuAberto((prev) => (prev === tipo ? null : tipo));
  }

  return (
    <View style={styles.container}>
      <View style={styles.barraFiltrosWrapper}>
        <View style={styles.caixaPesquisa}>
          <IconeLupa />
          <TextInput
            style={styles.inputPesquisa}
            placeholder="Buscar doações..."
            placeholderTextColor="#999999"
            value={pesquisa}
            onChangeText={setPesquisa}
          />
        </View>

        <View style={styles.linhaSelects}>
          <View style={styles.selectColuna}>
            <TouchableOpacity
              style={[
                styles.selectBox,
                (menuAberto === 'CATEGORIA' || categoriaSelecionada !== 0) &&
                  styles.selectBoxDestaque,
                menuAberto === 'CATEGORIA' && styles.selectBoxAberto,
              ]}
              activeOpacity={0.8}
              onPress={() => alternarMenu('CATEGORIA')}
            >
              <Text
                style={[
                  styles.selectTexto,
                  (menuAberto === 'CATEGORIA' ||
                    categoriaSelecionada !== 0) &&
                    styles.selectTextoAtivo,
                ]}
                numberOfLines={1}
              >
                {categoriaAtualLabel}
              </Text>
              <Text style={styles.selectSeta}>
                {menuAberto === 'CATEGORIA' ? '▴' : '▾'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.selectColuna}>
            <TouchableOpacity
              style={[
                styles.selectBox,
                (menuAberto === 'LOCALIZACAO' ||
                  localizacaoSelecionada !== 'TODAS') &&
                  styles.selectBoxDestaque,
                menuAberto === 'LOCALIZACAO' && styles.selectBoxAberto,
              ]}
              activeOpacity={0.8}
              onPress={() => alternarMenu('LOCALIZACAO')}
            >
              <Text
                style={[
                  styles.selectTexto,
                  (menuAberto === 'LOCALIZACAO' ||
                    localizacaoSelecionada !== 'TODAS') &&
                    styles.selectTextoAtivo,
                ]}
                numberOfLines={1}
              >
                {localizacaoAtualLabel}
              </Text>
              <Text style={styles.selectSeta}>
                {menuAberto === 'LOCALIZACAO' ? '▴' : '▾'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.selectColuna}>
            <TouchableOpacity
              style={[
                styles.selectBox,
                (menuAberto === 'URGENCIA' ||
                  urgenciaSelecionada !== 'TODAS') &&
                  styles.selectBoxDestaque,
                menuAberto === 'URGENCIA' && styles.selectBoxAberto,
              ]}
              activeOpacity={0.8}
              onPress={() => alternarMenu('URGENCIA')}
            >
              <Text
                style={[
                  styles.selectTexto,
                  (menuAberto === 'URGENCIA' ||
                    urgenciaSelecionada !== 'TODAS') &&
                    styles.selectTextoAtivo,
                ]}
                numberOfLines={1}
              >
                {urgenciaAtualLabel}
              </Text>
              <Text style={styles.selectSeta}>
                {menuAberto === 'URGENCIA' ? '▴' : '▾'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {menuAberto === 'CATEGORIA' ? (
          <View style={styles.dropdownFlutuante}>
            {categorias.map((cat, index) => {
              const selecionada = categoriaSelecionada === cat.id;
              const ehUltima = index === categorias.length - 1;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.opcaoDropdown,
                    selecionada && styles.opcaoDropdownAtiva,
                    !ehUltima && styles.opcaoSeparador,
                  ]}
                  activeOpacity={0.75}
                  onPress={() => {
                    setCategoriaSelecionada(cat.id);
                    setMenuAberto(null);
                  }}
                >
                  <Text
                    style={[
                      styles.textoOpcaoDropdown,
                      selecionada && styles.textoOpcaoDropdownAtiva,
                    ]}
                  >
                    {cat.id === 0 ? 'Todas as categorias' : cat.nome}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : null}

        {menuAberto === 'LOCALIZACAO' ? (
          <View style={styles.dropdownFlutuante}>
            {opcoesLocalizacao.map((op, index) => {
              const selecionada = localizacaoSelecionada === op.id;
              const ehUltima = index === opcoesLocalizacao.length - 1;
              return (
                <TouchableOpacity
                  key={op.id}
                  style={[
                    styles.opcaoDropdown,
                    selecionada && styles.opcaoDropdownAtiva,
                    !ehUltima && styles.opcaoSeparador,
                  ]}
                  activeOpacity={0.75}
                  onPress={() => {
                    setLocalizacaoSelecionada(op.id);
                    setMenuAberto(null);
                  }}
                >
                  <Text
                    style={[
                      styles.textoOpcaoDropdown,
                      selecionada && styles.textoOpcaoDropdownAtiva,
                    ]}
                  >
                    {op.id === 'TODAS' ? 'Todas as distâncias' : op.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : null}

        {menuAberto === 'URGENCIA' ? (
          <View style={styles.dropdownFlutuante}>
            {opcoesUrgencia.map((op, index) => {
              const selecionada = urgenciaSelecionada === op.id;
              const ehUltima = index === opcoesUrgencia.length - 1;
              return (
                <TouchableOpacity
                  key={op.id}
                  style={[
                    styles.opcaoDropdown,
                    selecionada && styles.opcaoDropdownAtiva,
                    !ehUltima && styles.opcaoSeparador,
                  ]}
                  activeOpacity={0.75}
                  onPress={() => {
                    setUrgenciaSelecionada(op.id);
                    setMenuAberto(null);
                  }}
                >
                  <Text
                    style={[
                      styles.textoOpcaoDropdown,
                      selecionada && styles.textoOpcaoDropdownAtiva,
                    ]}
                  >
                    {op.id === 'TODAS' ? 'Todos' : op.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : null}
      </View>

      {buscando && itens.length === 0 ? (
        <View style={styles.estadoVazio}>
          <ActivityIndicator size="large" color="#69445D" />
        </View>
      ) : erro && itens.length === 0 ? (
        <View style={styles.estadoVazio}>
          <Text style={styles.mensagem}>{erro}</Text>
          <Button mode="outlined" onPress={carregarItens}>
            Tentar novamente
          </Button>
        </View>
      ) : (
        <FlatList
          style={styles.flatList}
          data={itensFiltrados}
          keyExtractor={(item) => String(item.id_item)}
          contentContainerStyle={styles.listaConteudo}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={buscando}
              onRefresh={carregarItens}
              colors={['#69445D']}
            />
          }
          ListEmptyComponent={
            <View style={styles.estadoVazio}>
              <Text style={styles.mensagem}>
                Nenhuma doação disponível encontrada.
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const distanciaTexto = formatarDistancia(item);

            return (
              <View style={styles.card}>
                {item.foto ? (
                  <Image
                    source={{ uri: item.foto }}
                    style={styles.imagemCard}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.semImagem}>
                    <Text style={styles.textoSemImagem}>Sem foto</Text>
                  </View>
                )}

                <View style={styles.conteudoCard}>
                  <Text style={styles.tituloCard} numberOfLines={1}>
                    {item.titulo}
                  </Text>

                  <Text style={styles.categoriaCard} numberOfLines={1}>
                    {nomeCategoria(item)}
                  </Text>

                  {distanciaTexto ? (
                    <Text style={styles.distanciaCard} numberOfLines={1}>
                      {distanciaTexto}
                    </Text>
                  ) : null}

                  <Text style={styles.descricaoCard} numberOfLines={2}>
                    {item.descricao || 'Sem descrição informada.'}
                  </Text>

                  <TouchableOpacity
                    style={styles.botaoDetalhes}
                    onPress={() =>
                      navigation.navigate('DetalhesDoacao', { item })
                    }
                    activeOpacity={0.8}
                  >
                    <Text style={styles.textoBotaoDetalhes}>
                      Ver detalhes
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
        />
      )}

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => navigation.navigate('CadastrarDoacao')}
        label="Nova Doação"
        color="#FFFDFC"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFDFC',
  },
  barraFiltrosWrapper: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 14,
    backgroundColor: '#FFFDFC',
    zIndex: 50,
    elevation: 0,
    overflow: 'visible',
  },
  caixaPesquisa: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7F5F6',
    borderWidth: 1,
    borderColor: '#E8E2E5',
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  lupaContainer: {
    width: 18,
    height: 18,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lupaCirculo: {
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#69445D',
    position: 'absolute',
    top: 1,
    left: 1,
  },
  lupaHaste: {
    width: 6,
    height: 2,
    backgroundColor: '#69445D',
    borderRadius: 1,
    position: 'absolute',
    bottom: 2,
    right: 1,
    transform: [{ rotate: '45deg' }],
  },
  inputPesquisa: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: '#352B31',
  },
  linhaSelects: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
    zIndex: 55,
    elevation: 0,
  },
  selectColuna: {
    flex: 1,
  },
  selectBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F7F5F6',
    borderWidth: 1,
    borderColor: '#E8E2E5',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    gap: 4,
  },
  selectBoxDestaque: {
    backgroundColor: '#F0E9ED',
    borderColor: '#69445D',
  },
  selectBoxAberto: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderColor: '#69445D',
  },
  selectTexto: {
    flex: 1,
    fontSize: 12,
    color: '#352B31',
    fontWeight: '600',
  },
  selectTextoAtivo: {
    color: '#69445D',
    fontWeight: '700',
  },
  selectSeta: {
    fontSize: 12,
    color: '#69445D',
    fontWeight: 'bold',
  },
  dropdownFlutuante: {
    position: 'absolute',
    top: '100%',
    left: 18,
    right: 18,
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#69445D',
    borderRadius: 12,
    zIndex: 60,
    elevation: 0,
    overflow: 'hidden',
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
  },
  opcaoDropdown: {
    paddingVertical: 11,
    paddingHorizontal: 16,
    backgroundColor: '#FFFDFC',
  },
  opcaoSeparador: {
    borderBottomWidth: 1,
    borderBottomColor: '#F0E9ED',
  },
  opcaoDropdownAtiva: {
    backgroundColor: '#F0E9ED',
  },
  textoOpcaoDropdown: {
    fontSize: 14,
    color: '#352B31',
  },
  textoOpcaoDropdownAtiva: {
    color: '#69445D',
    fontWeight: 'bold',
  },
  flatList: {
    flex: 1,
    zIndex: 1,
    elevation: 0,
  },
  listaConteudo: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 92,
  },
  card: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EEE5EB',
    padding: 10,
    marginBottom: 12,
    overflow: 'hidden',
    elevation: 2,
  },
  imagemCard: {
    width: 92,
    height: 92,
    borderRadius: 9,
    backgroundColor: '#F0E9ED',
  },
  semImagem: {
    width: 92,
    height: 92,
    borderRadius: 9,
    backgroundColor: '#F0E9ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoSemImagem: {
    color: '#888888',
    fontSize: 11,
    textAlign: 'center',
  },
  conteudoCard: {
    flex: 1,
    marginLeft: 12,
  },
  tituloCard: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#69445D',
  },
  categoriaCard: {
    color: '#FF6B5A',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 4,
  },
  distanciaCard: {
    fontSize: 11,
    color: '#8E7DBE',
    marginTop: 3,
  },
  descricaoCard: {
    fontSize: 12,
    lineHeight: 16,
    color: '#666666',
    marginTop: 4,
  },
  botaoDetalhes: {
    backgroundColor: '#69445D',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  textoBotaoDetalhes: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#FF6B5A',
    borderRadius: 28,
    zIndex: 80,
    elevation: 80,
  },
  mensagem: {
    textAlign: 'center',
    color: '#777777',
    fontSize: 14,
  },
  estadoVazio: {
    paddingVertical: 35,
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 18,
  },
});