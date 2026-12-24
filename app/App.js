import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import Login from './pantallas/Login';

export default function App() {
  // Aquí guardo la sesión: null significa que nadie ha entrado
  const [sesion, setSesion] = useState(null);

  return (
    <View style={styles.pantalla}>
      {sesion === null ? (
        <Login alEntrar={setSesion} />
      ) : (
        <Text style={styles.saludo}>{sesion.mensaje}</Text>
      )}
      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: '#121212',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saludo: { color: '#ffffff', fontSize: 24, fontWeight: 'bold' },
});