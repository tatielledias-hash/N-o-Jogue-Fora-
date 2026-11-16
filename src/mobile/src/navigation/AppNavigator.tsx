import React, { useState } from 'react';

import { NavigationContainer } from '@react-navigation/native';
import type { NavigatorScreenParams } from '@react-navigation/native';

import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import InicioScreen from '../screens/InicioScreen';
import MuralDemandasScreen from '../screens/MuralDemandas';
import PerfilScreen from '../screens/Perfil';
import CadastrarDoacaoScreen from '../screens/CadastrarDoacaoScreen';
import CatalogoScreen from '../screens/CatalogoScreen';

import SobreScreen from '../screens/SobreScreen';
import DetalhesDoacaoScreen from '../screens/DetalhesDoacaoScreen';
import ConfirmarResgateScreen from '../screens/ConfirmarResgateScreen';
import EntregaConfirmadaScreen from '../screens/EntregaConfirmadaScreen';
import AvaliarUsuarioScreen from '../screens/AvaliarUsuarioScreen';
import LeitorQRCodeScreen from '../screens/LeitorQRCode';
import GeradorQRCodeScreen from '../screens/GeradorQRCode';
import DetalhesResgateScreen from '../screens/DetalhesResgateScreen';
import HistoricoScreen from '../screens/HistoricoScreen';
import EditarDoacaoScreen from '../screens/EditarDoacaoScreen';
import MinhasDoacoesScreen from '../screens/MinhasDoacoesScreen';

import LoginScreen from '../screens/Login';
import type { SessaoAutenticada } from '../screens/Login';
import CadastroScreen from '../screens/Cadastro';
import EditarPerfilScreen from '../screens/EditarPerfil';

import type { UsuarioPerfil } from '../screens/Perfil';
import { itemMock } from '../mocks/resgatesMock';

import Menu from '../components/Menu';

import { cores } from '../theme/tema';

export type AbasPrincipais = {
  Inicio: undefined;
  Catalogo: {
    categoriaInicial?: number;
  } | undefined;
  MuralDemandas: {
    apenasMinhas?: boolean;
  } | undefined;
  Perfil: undefined;
};

export type Rotas = {
  MainTabs: NavigatorScreenParams<AbasPrincipais> | undefined;
  Inicio: undefined;
  MuralDemandas: {
    apenasMinhas?: boolean;
  } | undefined;
  CadastrarDoacao: undefined;
  Perfil: undefined;
  Sobre: undefined;
  DetalhesDoacao: {
    item: any;
  };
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
  Historico: undefined;
  Catalogo: {
    categoriaInicial?: number;
  } | undefined;
  EditarDoacao: {
    id_item: number;
  };
  EditarPerfil: {
    usuario: UsuarioPerfil;
  };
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
const Tab = createBottomTabNavigator<AbasPrincipais>();

type MainTabsProps = {
  token: string;
  onSair: () => void;
};

function MainTabsNavigator({ token, onSair }: MainTabsProps) {
  return (
    <Tab.Navigator
      initialRouteName="Inicio"
      screenOptions={{
        headerShown: false,
        headerStyle: {
          backgroundColor: cores.roxo,
        },
        headerTintColor: cores.branco,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
      tabBar={({ state, navigation }) => (
        <Menu
          telaAtual={state.routes[state.index].name}
          aoNavegar={(tela) => {
            navigation.navigate(tela as keyof AbasPrincipais);
          }}
        />
      )}
    >
      <Tab.Screen name="Inicio">
        {(props) => <InicioScreen {...props} token={token} />}
      </Tab.Screen>

      <Tab.Screen
        name="Catalogo"
        options={{
          title: 'Catálogo de Doações',
          headerShown: true,
        }}
      >
        {(props) => <CatalogoScreen {...props} token={token} />}
      </Tab.Screen>

      <Tab.Screen
        name="MuralDemandas"
        component={MuralDemandasScreen}
      />

      <Tab.Screen
        name="Perfil"
        options={{
          title: 'Meu Perfil',
          headerShown: true,
        }}
      >
        {({ navigation }) => {
          const stackNavigation = navigation.getParent() as
            | NativeStackNavigationProp<Rotas>
            | undefined;

          return (
            <PerfilScreen
              token={token}
              onSair={onSair}
              onEditar={(usuario: UsuarioPerfil) => {
                stackNavigation?.navigate('EditarPerfil', { usuario });
              }}
              onHistorico={() => {
                stackNavigation?.navigate('Historico');
              }}
              onMinhasDoacoes={() => {
                stackNavigation?.navigate('MinhasDoacoes');
              }}

              onMinhasSolicitacoes={() => {
                stackNavigation?.navigate('MainTabs', {
                  screen: 'MuralDemandas',
                  params: { apenasMinhas: true },
                });
              }}
            />
          );
        }}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const [sessao, setSessao] = useState<SessaoAutenticada | null>(null);
  const autenticado = sessao !== null;

  function sairDaConta(): void {
    setSessao(null);
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={autenticado ? 'MainTabs' : 'Login'}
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
            <Stack.Screen
              name="MainTabs"
              options={{
                headerShown: false,
              }}
            >
              {() => (
                <MainTabsNavigator
                  token={sessao.access_token}
                  onSair={sairDaConta}
                />
              )}
            </Stack.Screen>

            <Stack.Screen
              name="LeitorQRCode"
              options={{
                headerShown: false,
              }}
            >
              {(props) => <LeitorQRCodeScreen {...props} token={sessao.access_token} />}
            </Stack.Screen>

            <Stack.Screen
              name="GeradorQRCode"
              component={GeradorQRCodeScreen}
              options={{
                headerShown: false,
              }}
            />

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

            <Stack.Screen
              name="Historico"
              options={{
                title: 'Meu histórico',
                headerShown: true,
              }}
            >
              {({ navigation }) => (
                <HistoricoScreen
                  token={sessao.access_token}
                  navigation={navigation}
                />
              )}
            </Stack.Screen>

            <Stack.Screen
              name="CadastrarDoacao"
              options={{
                title: 'Cadastrar doação',
                headerShown: true,
              }}
            >
              {({ navigation }) => (
                <CadastrarDoacaoScreen
                  token={sessao.access_token}
                  onItemCadastrado={() => {
                    navigation.goBack();
                  }}
                />
              )}
            </Stack.Screen>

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
                  onVoltar={() => navigation.goBack()}
                />
              )}
            </Stack.Screen>

            <Stack.Screen
              name="EditarPerfil"
              options={{
                title: 'Editar Perfil',
                headerShown: true,
              }}
            >
              {({ route, navigation }) => (
                <EditarPerfilScreen
                  token={sessao.access_token}
                  usuario={route.params.usuario}
                  onSalvar={() => navigation.goBack()}
                  onCancelar={() => navigation.goBack()}
                />
              )}
            </Stack.Screen>

            <Stack.Screen
              name="Sobre"
              component={SobreScreen}
              options={{
                title: 'Sobre o projeto',
              }}
            />

            <Stack.Screen
              name="DetalhesDoacao"
              options={{
                headerShown: false,
              }}
            >
              {(props) => (
                <DetalhesDoacaoScreen {...props} token={sessao.access_token} />
              )}
            </Stack.Screen>

            <Stack.Screen
              name="ConfirmarResgate"
              options={{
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

            <Stack.Screen
              name="EntregaConfirmada"
              component={EntregaConfirmadaScreen}
              options={{
                headerShown: false,
              }}
            />

            <Stack.Screen
              name="AvaliarUsuario"
              options={{
                title: 'Avaliar usuário',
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

            <Stack.Screen
              name="DetalhesResgate"
              options={{
                headerShown: false,
              }}
            >
              {(props) => (
                <DetalhesResgateScreen {...props} token={sessao.access_token} />
              )}
            </Stack.Screen>
          </>
        ) : (
          <>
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
                    navigation.navigate('Cadastro');
                  }}
                />
              )}
            </Stack.Screen>

            <Stack.Screen
              name="Cadastro"
              options={{
                title: 'Criar conta',
              }}
            >
              {({ navigation }) => (
                <CadastroScreen
                  onVoltarLogin={() => navigation.goBack()}
                />
              )}
            </Stack.Screen>
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}