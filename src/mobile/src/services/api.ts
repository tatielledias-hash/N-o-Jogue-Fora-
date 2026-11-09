import { Platform } from 'react-native';

const API_URL = Platform.select({
  web: 'http://localhost:3000',
  default: 'http://10.0.2.2:3000',
});

export { API_URL };