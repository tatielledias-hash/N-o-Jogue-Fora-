import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import AppNavigator from './src/navigation/AppNavigator';
import { tema } from './src/theme/tema';
import Constants from 'expo-constants';

const hostUri = Constants.expoConfig?.hostUri;
if (hostUri) {
    const localIp = hostUri.split(':')[0];
    const originalFetch = globalThis.fetch;

    globalThis.fetch = (input, init) => {
        if (typeof input === 'string' && input.includes('localhost:3000')) {
            input = input.replace('localhost:3000', `${localIp}:3000`);
        }
        return originalFetch(input, init);
    };
}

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