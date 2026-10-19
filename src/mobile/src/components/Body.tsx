import React from 'react';
import { View, StyleSheet } from 'react-native';
import type { ReactNode } from 'react';


const Body = ({ children }: { children: ReactNode }) => {
  return <View style={styles.body}>{children}</View>;
};

const styles = StyleSheet.create({
  body: {
    flex: 1,
    padding: 12,
  },
});

export default Body;