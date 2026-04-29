import { StyleSheet, Text } from 'react-native';

interface FormErrorProps {
  message?: string;
}

export function FormError({ message }: FormErrorProps) {
  if (!message) return null;
  return <Text style={styles.text}>{message}</Text>;
}

const styles = StyleSheet.create({
  text: {
    fontSize: 13,
    color: '#EF4444',
    marginTop: 4,
    marginBottom: 8,
  },
});
