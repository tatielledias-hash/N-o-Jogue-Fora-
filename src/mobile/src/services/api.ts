import { Platform } from 'react-native';
import Constants from 'expo-constants';

const hostUri = Constants.expoConfig?.hostUri;
const ipHost = hostUri ? hostUri.split(':')[0] : '10.0.2.2';

const API_URL = Platform.select({
  web: 'http://localhost:3000',
  default: `http://${ipHost}:3000`,
});

export { API_URL };