import React from 'react';
import { TextInput, TextInputProps } from 'react-native-paper';
import { StyleSheet } from 'react-native';

const Input = (props: TextInputProps) => {
  return (
    <TextInput
      mode="outlined"
      activeOutlineColor="#69445D"
      outlineColor="#F3A883"
      style={styles.input}
      {...props}
    />
  );
};

const styles = StyleSheet.create({
  input: {
    marginBottom: 10,
    backgroundColor: '#FFFDFC',
  },
});

export default Input;