
import React, { useState } from 'react';

import { NavigationContainer } from '@react-navigation/native';
import type { NavigatorScreenParams } from '@react-navigation/native';

import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

// Telas principais
import InicioScreen from '../screens/InicioScreen';
import MuralDemandasScreen from '../screens/MuralDemandas';
import PerfilScreen from '../screens/Perfil';
import CadastrarDoacaoScreen from '../screens/CadastrarDoacaoScreen';

// Telas secundárias
import SobreScreen from '../screens/SobreScreen';
import DetalhesDoacaoScreen from '../screens/DetalhesDoacaoScreen';
import ConfirmarResgateScreen from '../screens/ConfirmarResgateScreen';
import EntregaConfirmadaScreen from '../screens/EntregaConfirmadaScreen';
import AvaliarUsuarioScreen from '../screens/AvaliarUsuarioScreen';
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
import EditarPerfilScreen from '../screens/EditarPerfil';
import EditarDoacaoScreen from '../screens/EditarDoacaoScreen';
import CatalogoScreen from '../screens/CatalogoScreen';

// Autenticação
import LoginScreen from '../screens/Login';
import type { SessaoAutenticada } from '../screens/Login';
import CadastroScreen from '../screens/Cadastro';

// Tipagens
import type { UsuarioPerfil } from '../screens/Perfil';
import { itemMock } from '../mocks/resgatesMock';

// Menu
import Menu from '../components/Menu';

// Tema
import { cores } from '../theme/tema';

// ROTAS DO APLICATIVO
export type Rotas = {
  EditarDoacao: { id_item: number };

  Inicio: undefined;
  CadastrarDoacao: undefined;
  MuralDemandas: undefined;
  Perfil: undefined;
};

// ROTAS DAS TELAS SECUNDÁRIAS
export type Rotas = {
  MainTabs: NavigatorScreenParams<AbasPrincipais> | undefined;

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

  MuralDemandas: undefined;
  CadastrarDoacao: undefined;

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
const Tab = createBottomTabNavigator<AbasPrincipais>();

type MainTabsProps = {
  token: string;
  onSair: () => void;
};

// NAVEGAÇÃO PRINCIPAL COM MENU FIXO
function MainTabsNavigator({
  token,
  onSair,
}: MainTabsProps) {
  return (
    <Tab.Navigator
      initialRouteName="Inicio"
      screenOptions={{
        headerShown: false,
      }}
      tabBar={({ state, navigation }) => (
        <Menu
          telaAtual={state.routes[state.index].name}
          aoNavegar={(tela) => {
            navigation.navigate(
              tela as keyof AbasPrincipais
            );
          }}
        />
      )}
    >
      {/* INÍCIO */}
      <Tab.Screen name="Inicio">
        {(props) => (
          <InicioScreen
            {...props}
            token={token}
          />
        )}
      </Tab.Screen>

      {/* DOAR */}
      <Tab.Screen
        name="CadastrarDoacao"
        options={{
          title: 'Cadastrar doação',
          headerShown: true,
        }}
      >
        {() => (
          <CadastrarDoacaoScreen
            token={token}
          />
        )}
      </Tab.Screen>

      {/* DEMANDAS */}
      <Tab.Screen
        name="MuralDemandas"
        component={MuralDemandasScreen}
      />

      {/* PERFIL */}
      <Tab.Screen
        name="Perfil"
        options={{
          title: 'Meu Perfil',
          headerShown: true,
        }}
      >
        {({ navigation }) => {
          const stackNavigation =
            navigation.getParent() as
            NativeStackNavigationProp<Rotas> | undefined;

          return (
            <PerfilScreen
              token={token}
              onSair={onSair}
              onEditar={(usuario) => {
                stackNavigation?.navigate(
                  'EditarPerfil',
                  { usuario }
                );
              }}
              onHistorico={() => {
                stackNavigation?.navigate('Historico');
              }}
            />
          );
        }}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

// NAVEGADOR PRINCIPAL
export default function AppNavigator() {
  const [sessao, setSessao] =
    useState<SessaoAutenticada | null>(null);

  const autenticado = sessao !== null;

  function sairDaConta(): void {
    setSessao(null);
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        key={autenticado ? 'autenticado' : 'visitante'}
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
              name="MainTabs"
              options={{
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
              {() => (
                <MainTabsNavigator
                  token={sessao.access_token}
                  onSair={sairDaConta}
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

            {/* MINHAS DOAÇÕES */}
            <Stack.Screen
              name="MinhasDoacoes"
              options={{
                title: 'Minhas Doações',
              }}
            >
              {({ navigation }) => (
                <MinhasDoacoesScreen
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

            {/* HISTÓRICO */}
            <Stack.Screen
              name="Historico"
              options={{
                title: 'Meu histórico',
              }}
            >
              {() => (
                <HistoricoScreen
                  token={sessao.access_token}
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

            {/* SOBRE */}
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

            {/* ENTREGA CONFIRMADA */}
            <Stack.Screen
              name="EntregaConfirmada"
              component={EntregaConfirmadaScreen}
              options={{
                headerShown: false,
              }}
            />

            {/* AVALIAR USUÁRIO */}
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

