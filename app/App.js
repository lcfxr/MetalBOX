// Piezas que uso de React Native y de Expo
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

// App es la pantalla principal: devuelve lo que se ve
export default function App() {
  return (
    <View style={styles.pantalla}>
      <Text style={styles.titulo}>MetalBox</Text>
      <Text style={styles.subtitulo}>Tu diario de conciertos</Text>
      <StatusBar style="light" />
    </View>
  );
}

// Estilos: los colores y tamaños
const styles = StyleSheet.create({
  pantalla: {
    flex: 1, // ocupa toda la pantalla
    backgroundColor: '#121212',
    alignItems: 'center', // centra en horizontal
    justifyContent: 'center', // centra en vertical
  },
  titulo: { color: '#ffffff', fontSize: 40, fontWeight: 'bold' },
  subtitulo: { color: '#bbbbbb', fontSize: 16, marginTop: 8 },
});