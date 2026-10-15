import React from 'react';
import { View, StyleSheet } from 'react-native';

const Body = ({ children }) => {
  return <View style={styles.body}>{children}</View>;
};

const styles = StyleSheet.create({
  body: {
    flex: 1,
    padding: 12,
  },
});

export default Body;