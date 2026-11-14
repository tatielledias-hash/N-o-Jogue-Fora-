
import { useState } from 'react';

import { itemMock } from '../mocks/resgatesMock';

import {
  NavigationContainer,
} from '@react-navigation/native';

import {
  createNativeStackNavigator,
} from '@react-navigation/native-stack';

// Telas do grupo
import InicioScreen from '../screens/InicioScreen';
import SobreScreen from '../screens/SobreScreen';
import DetalhesDoacaoScreen from '../screens/DetalhesDoacaoScreen';
import ConfirmarResgateScreen from '../screens/ConfirmarResgateScreen';
import EntregaConfirmadaScreen from '../screens/EntregaConfirmadaScreen';
import AvaliarUsuarioScreen from '../screens/AvaliarUsuarioScreen';
import MuralDemandasScreen from '../screens/MuralDemandas';
import LeitorQRCodeScreen from '../screens/LeitorQRCode';
import GeradorQRCodeScreen from '../screens/GeradorQRCode';
import DetalhesResgateScreen from '../screens/DetalhesResgateScreen';
import HistoricoScreen from '../screens/HistoricoScreen';

// Telas de Usuário e Autenticação
import LoginScreen from '../screens/Login';
import CadastroScreen from '../screens/Cadastro';
import PerfilScreen from '../screens/Perfil';
import EditarPerfilScreen from '../screens/EditarPerfil';
import MinhasDoacoesScreen from '../screens/MinhasDoacoesScreen';
import CadastrarDoacaoScreen from '../screens/CadastrarDoacaoScreen';
import EditarDoacaoScreen from '../screens/EditarDoacaoScreen';
import CatalogoScreen from '../screens/CatalogoScreen';

// Tipagens
import type {
  SessaoAutenticada,
} from '../screens/Login';

import type {
  UsuarioPerfil,
} from '../screens/Perfil';

// Paleta de cores
import { cores } from '../theme/tema';

// ROTAS DO APLICATIVO
export type Rotas = {
  EditarDoacao: { id_item: number };

  Inicio: undefined;
  Sobre: undefined;
  DetalhesDoacao: undefined;

  ConfirmarResgate: {
    ehGratuito?: boolean;
    item?: typeof itemMock;
  };

  EntregaConfirmada: {
    item?: typeof itemMock;
    id_reserva?: number;
    id_usuario_avaliado?: number;
    nomeUsuario?: string;
  };

  MinhasDoacoes: undefined;
  MuralDemandas: undefined;
  CadastrarDoacao: undefined;
  Catalogo: undefined;

  LeitorQRCode: {
    codigoEsperado?: string;
    id_reserva?: number;
  } | undefined;

  GeradorQRCode: {
    itemNome?: string;
    doador?: string;
    codigo?: string;
    reservaId?: string;
  } | undefined;

  Login: undefined;
  Cadastro: undefined;

  Perfil: undefined;
  Historico: undefined;

  EditarPerfil: {
    usuario: UsuarioPerfil;
  };

  AvaliarUsuario: {
    nomeUsuario?: string;
    id_reserva?: number;
    id_usuario_avaliado?: number;
    modoTeste?: boolean;
  };

  DetalhesResgate: {
    id_reserva?: string;
    status?: string;
    item?: {
      titulo?: string;
      categoria_nome?: string;
      categoria?: { nome: string };
      distancia?: string;
      foto?: string;
    };
    pontoRetirada?: string;
    dataHorario?: string;
  } | undefined;
};

const Stack = createNativeStackNavigator<Rotas>();

export default function AppNavigator() {
  // Sessão autenticada
  const [sessao, setSessao] =
    useState<SessaoAutenticada | null>(null);

  // Verificar autenticação
  const autenticado = sessao !== null;

  // SAIR DA CONTA
  function sairDaConta(): void {
    setSessao(null);
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        key={
          autenticado
            ? 'autenticado'
            : 'visitante'
        }
        initialRouteName={
          autenticado
            ? 'Inicio'
            : 'Login'
        }
        screenOptions={{
          headerStyle: {
            backgroundColor: cores.roxo,
          },
          headerTintColor: cores.branco,
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          contentStyle: {
            backgroundColor: cores.branco,
          },
        }}
      >
        {autenticado ? (
          <>
            {/* TELA INICIAL - HOME */}
            <Stack.Screen
              name="Inicio"
              component={InicioScreen}
              options={{
                title: 'Não Joga Fora',
              }}
            />

            {/* MURAL DE DEMANDAS */}
            <Stack.Screen
              name="MuralDemandas"
              component={MuralDemandasScreen}
              options={{
                title: 'Mural de Demandas',
                headerShown: false,
              }}
            />

            {/* LEITOR DE QR CODE */}
            <Stack.Screen
              name="LeitorQRCode"
              options={{
                headerShown: false,
              }}
            >
              {(props) => (
                <LeitorQRCodeScreen
                  {...props}
                  token={sessao.access_token}
                />
              )}
            </Stack.Screen>

            {/* QR CODE DA RETIRADA */}
            <Stack.Screen
              name="GeradorQRCode"
              component={GeradorQRCodeScreen}
              options={{
                headerShown: false,
              }}
            />

            {/* PERFIL DO USUÁRIO */}
            <Stack.Screen
              name="Perfil"
              options={{
                title: 'Meu Perfil',
                headerShown: true,
              }}
            >
              {({ navigation }) => (
                <PerfilScreen
                  token={sessao.access_token}
                  onSair={sairDaConta}
                  onEditar={(usuario) => {
                    navigation.navigate(
                      'EditarPerfil',
                      { usuario }
                    );
                  }}
                  onMinhasDoacoes={() => {
                    navigation.navigate(
                      'MinhasDoacoes'
                    );
                  }}
                  onHistorico={() => {
                    navigation.navigate(
                      'Historico'
                    );
                  }}
                />
              )}
            </Stack.Screen>

            {/* EDITAR PERFIL */}
            <Stack.Screen
              name="EditarPerfil"
              options={{
                title: 'Editar perfil',
                headerShown: true,
              }}
            >
              {({ navigation, route }) => (
                <EditarPerfilScreen
                  usuario={route.params.usuario}
                  token={sessao.access_token}
                  onSalvar={() => {
                    navigation.goBack();
                  }}
                  onCancelar={() => {
                    navigation.goBack();
                  }}
                />
              )}
            </Stack.Screen>

            {/* MINHAS DOAÇÕES */}
            <Stack.Screen
              name="MinhasDoacoes"
              options={{
                title: 'Minhas Doações',
                headerShown: true,
              }}
            >
              {({ navigation }) => (
                <MinhasDoacoesScreen
                  token={sessao.access_token}
                  navigation={navigation}
                />
              )}
            </Stack.Screen>

            {/* HISTÓRICO - DOAÇÕES, RESGATES E FICHAS */}
            <Stack.Screen
              name="Historico"
              options={{
                title: 'Meu histórico',
                headerShown: true,
              }}
            >
              {() => (
                <HistoricoScreen
                  token={sessao.access_token}
                />
              )}
            </Stack.Screen>

            {/* CADASTRAR DOAÇÃO */}
            <Stack.Screen
              name="CadastrarDoacao"
              options={{
                title: 'Cadastrar doação',
                headerShown: true,
              }}
            >
              {() => (
                <CadastrarDoacaoScreen
                  token={sessao.access_token}
                />
              )}
            </Stack.Screen>

            {/* CATÁLOGO DE DOAÇÕES */}
            <Stack.Screen
              name="Catalogo"
              options={{
                title: 'Catálogo de Doações',
                headerShown: true,
              }}
            >
              {(props) => (
                <CatalogoScreen
                  {...props}
                  token={sessao.access_token}
                />
              )}
            </Stack.Screen>

            {/* EDITAR DOAÇÃO */}
            <Stack.Screen
              name="EditarDoacao"
              options={{
                title: 'Editar doação',
                headerShown: true,
              }}
            >
              {({ navigation, route }) => (
                <EditarDoacaoScreen
                  token={sessao.access_token}
                  id_item={route.params.id_item}
                  onVoltar={() =>
                    navigation.goBack()
                  }
                />
              )}
            </Stack.Screen>

            {/* SOBRE O PROJETO */}
            <Stack.Screen
              name="Sobre"
              component={SobreScreen}
              options={{
                title: 'Sobre o projeto',
              }}
            />

            {/* DETALHES DA DOAÇÃO */}
            <Stack.Screen
              name="DetalhesDoacao"
              options={{
                headerShown: false,
              }}
            >
              {(props) => (
                <DetalhesDoacaoScreen
                  {...props}
                  token={sessao.access_token}
                />
              )}
            </Stack.Screen>

            {/* CONFIRMAR RESGATE */}
            <Stack.Screen
              name="ConfirmarResgate"
              options={{
                title: 'Confirmar resgate',
                headerShown: false,
              }}
            >
              {(props) => (
                <ConfirmarResgateScreen
                  {...props}
                  token={sessao.access_token}
                  usuarioLogado={sessao.usuario}
                />
              )}
            </Stack.Screen>

            {/* ENTREGA CONFIRMADA - TELA 20 */}
            <Stack.Screen
              name="EntregaConfirmada"
              component={EntregaConfirmadaScreen}
              options={{
                headerShown: false,
              }}
            />

            {/* AVALIAR USUÁRIO - TELA 21 */}
            <Stack.Screen
              name="AvaliarUsuario"
              options={{
                title: 'Avaliar usuário',
                headerShown: true,
              }}
            >
              {({ navigation, route }) => (
                <AvaliarUsuarioScreen
                  navigation={navigation}
                  route={route}
                  token={sessao.access_token}
                  usuarioLogado={sessao.usuario}
                />
              )}
            </Stack.Screen>

            {/* DETALHES RESGATE */}
            <Stack.Screen
              name="DetalhesResgate"
              options={{
                headerShown: false,
              }}
            >
              {(props) => (
                <DetalhesResgateScreen
                  {...props}
                  token={sessao.access_token}
                />
              )}
            </Stack.Screen>
          </>
        ) : (
          <>
            {/* LOGIN */}
            <Stack.Screen
              name="Login"
              options={{
                headerShown: false,
              }}
            >
              {({ navigation }) => (
                <LoginScreen
                  onEntrar={(dados) => {
                    setSessao(dados);
                  }}
                  onCadastrar={() => {
                    navigation.navigate(
                      'Cadastro'
                    );
                  }}
                />
              )}
            </Stack.Screen>

            {/* CADASTRO */}
            <Stack.Screen
              name="Cadastro"
              options={{
                title: 'Criar conta',
              }}
            >
              {({ navigation }) => (
                <CadastroScreen
                  onVoltarLogin={() => {
                    navigation.goBack();
                  }}
                />
              )}
            </Stack.Screen>
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
