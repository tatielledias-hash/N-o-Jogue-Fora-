import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import AppNavigator from './src/navigation/AppNavigator';
import { tema } from './src/theme/tema';

export default function App() {
    return (
        <SafeAreaProvider>
            <PaperProvider theme={tema}>
                <StatusBar style="light" />
                <AppNavigator />
            </PaperProvider>
        </SafeAreaProvider>
    );
}