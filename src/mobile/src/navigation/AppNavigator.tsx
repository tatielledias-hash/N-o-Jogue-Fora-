
import { useState } from 'react';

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
import MuralDemandasScreen from '../screens/MuralDemandas';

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
    
  };
  MinhasDoacoes: undefined;
  MuralDemandas: undefined;
  CadastrarDoacao: undefined;
  Catalogo: undefined;

  Login: undefined;
  Cadastro: undefined;

  Perfil: undefined;

  EditarPerfil: {
    usuario: UsuarioPerfil;
  };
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
            ? 'MuralDemandas'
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
            {/* MURAL DE DEMANDAS */}
            <Stack.Screen
              name="MuralDemandas"
              component={MuralDemandasScreen}
              options={{
                title: 'Mural de Demandas',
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
                    // Voltar para o Perfil.
                    // O Perfil consultará os dados atualizados.
                    navigation.goBack();
                  }}
                  onCancelar={() => {
                    // Voltar sem salvar alterações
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
            component={CatalogoScreen}
            options={{
            title: 'Catálogo de Doações',
            headerShown: true,
           }} 
         />
           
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
             onVoltar={() => navigation.goBack()}
        />
            )} 
            </Stack.Screen>

            {/* TELA INICIAL */}
            <Stack.Screen
              name="Inicio"
              component={InicioScreen}
              options={{
                title: 'Não Joga Fora',
              }}
            />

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
              component={DetalhesDoacaoScreen}
              options={{
                headerShown: false,
              }}
            />

            {/* CONFIRMAR RESGATE */}
            <Stack.Screen
              name="ConfirmarResgate"
              component={ConfirmarResgateScreen}
              options={{
                headerShown: false,
              }}
            />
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
