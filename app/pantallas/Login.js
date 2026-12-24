// Pantalla P-01: iniciar sesión (CU-02)
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { enviar } from '../api';

export default function Login({ alEntrar }) {
  // Lo que la pantalla recuerda mientras está abierta
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');

  // Se ejecuta al pulsar el botón
  async function iniciarSesion() {
    setError('');
    try {
      const respuesta = await enviar('/usuarios/login', {
        correo: correo.trim(),
        contrasena: contrasena,
      });
      alEntrar(respuesta); // aviso a App.js de que ha entrado
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <View style={styles.pantalla}>
      <Text style={styles.titulo}>MetalBox</Text>

      <TextInput
        style={styles.campo}
        placeholder="Correo electrónico"
        placeholderTextColor="#999999"
        value={correo}
        onChangeText={setCorreo}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        style={styles.campo}
        placeholder="Contraseña"
        placeholderTextColor="#999999"
        value={contrasena}
        onChangeText={setContrasena}
        autoCapitalize="none"
        secureTextEntry
      />

      {/* Solo se ve si hay un error */}
      {error !== '' && <Text style={styles.error}>{error}</Text>}

      <Pressable style={styles.boton} onPress={iniciarSesion}>
        <Text style={styles.textoBoton}>Iniciar sesión</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    width: '100%',
    maxWidth: 420, // para que en el navegador no se estire
    padding: 24,
  },
  titulo: {
    color: '#ffffff',
    fontSize: 40,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 40,
  },
  campo: {
    borderWidth: 1,
    borderColor: '#777777',
    borderRadius: 8,
    padding: 14,
    marginBottom: 14,
    color: '#ffffff',
    fontSize: 16,
  },
  error: { color: '#ff6b6b', marginBottom: 14, textAlign: 'center' },
  boton: { backgroundColor: '#ffffff', borderRadius: 8, padding: 16, marginTop: 8 },
  textoBoton: {
    color: '#121212',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});