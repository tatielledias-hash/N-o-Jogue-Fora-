import { MD3LightTheme } from 'react-native-paper';

export const cores = {
    roxo: '#69445D',
    lilas: '#8E7DBE',
    pessego: '#F3A883',
    coral: '#FF6B5A',
    branco: '#FFFDFC',
};

export const tema = {
    ...MD3LightTheme,
    colors: {
        ...MD3LightTheme.colors,
        primary: cores.roxo,
        onPrimary: cores.branco,
        secondary: cores.lilas,
        onSecondary: cores.branco,
        secondaryContainer: cores.pessego,
        onSecondaryContainer: cores.roxo,
        tertiary: cores.coral,
        onTertiary: cores.roxo,
        background: cores.branco,
        onBackground: cores.roxo,
        surface: cores.branco,
        onSurface: cores.roxo,
    },
};