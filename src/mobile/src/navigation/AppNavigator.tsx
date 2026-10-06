import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import InicioScreen from '../screens/InicioScreen';
import SobreScreen from '../screens/SobreScreen';
import { cores } from '../theme/tema';

export type Rotas = {
  Inicio: undefined;
  Sobre: undefined;
};

const Stack = createNativeStackNavigator<Rotas>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Inicio"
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
        <Stack.Screen
          name="Inicio"
          component={InicioScreen}
          options={{ title: 'Não Joga Fora' }}
        />

        <Stack.Screen
          name="Sobre"
          component={SobreScreen}
          options={{ title: 'Sobre o projeto' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}