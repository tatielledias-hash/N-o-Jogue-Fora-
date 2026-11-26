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
import CadastrarDemandaScreen from '../screens/CadastrarDemandaScreen';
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
import MinhasSolicitacoesScreen from '../screens/MinhasSolicitacoesScreen';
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
  CadastrarDemanda: {
    nomeUsuario?: string;
  } | undefined;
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
  MinhasSolicitacoes: undefined;
  Historico: {
    abaInicial?: 'Doações' | 'Resgates' | 'Fichas';
  } | undefined;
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
    nomeUsuario?: string;
    id_usuario_avaliado?: number;
  } | undefined;
};

const Stack = createNativeStackNavigator<Rotas>();
const Tab = createBottomTabNavigator<AbasPrincipais>();

type MainTabsProps = {
  token: string;
  usuarioLogado?: SessaoAutenticada['usuario'] | null;
  onSair: () => void;
};

function MainTabsNavigator({ token, usuarioLogado, onSair }: MainTabsProps) {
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
        options={({ route }: any) => ({
          title: route?.params?.apenasMinhas
            ? 'Minhas Solicitações'
            : 'Mural de Demandas',
          headerShown: true,
        })}
      >
        {(props) => (
          <MuralDemandasScreen
            {...props}
            token={token}
            usuarioLogado={usuarioLogado}
          />
        )}
      </Tab.Screen>

      <Tab.Screen
        name="Perfil"
        options={{
          title: 'Meu Perfil',
          headerShown: true,
        }}
      >
        {({ navigation }: { navigation: any }) => {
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
              onHistorico={(abaInicial) => {
                stackNavigation?.navigate(
                  'Historico',
                  abaInicial ? { abaInicial } : undefined,
                );
              }}
              onMinhasDoacoes={() => {
                stackNavigation?.navigate('MinhasDoacoes');
              }}
              onMinhasSolicitacoes={() => {
                stackNavigation?.navigate('MinhasSolicitacoes');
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
                  usuarioLogado={sessao.usuario}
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
              options={{
                headerShown: false,
              }}
            >
              {(props) => <GeradorQRCodeScreen {...props} token={sessao.access_token} />}
            </Stack.Screen>

            {/* MINHAS DOAÇÕES / SOLICITAÇÕES */}
            <Stack.Screen
              name="MinhasSolicitacoes"
              options={{
                title: 'Minhas Solicitações',
                headerShown: true,
              }}
            >
              {({ navigation, route }) => (
                <MinhasSolicitacoesScreen
                  token={sessao.access_token}
                  usuarioLogado={sessao.usuario}
                  nomeUsuario={sessao.usuario?.nome}
                  navigation={navigation}
                  route={route}
                />
              )}
            </Stack.Screen>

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
              {({ navigation, route }) => (
                <HistoricoScreen
                  token={sessao.access_token}
                  navigation={navigation}
                  route={route}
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
              name="CadastrarDemanda"
              options={{
                title: 'Cadastrar demanda',
                headerShown: true,
              }}
            >
              {({ navigation }) => (
                <CadastrarDemandaScreen
                  token={sessao.access_token}
                  usuarioLogado={sessao.usuario}
                  onDemandaCadastrada={() => {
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
              {(props) => (
                <EditarDoacaoScreen {...props} token={sessao.access_token} />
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