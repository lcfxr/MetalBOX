// Dirección de mi servidor en la wifi (si cambia la IP, se cambia solo aquí)
const API = 'http://192.168.1.149:3000';

// Envía datos al servidor y devuelve su respuesta
export async function enviar(ruta, datos) {
  const respuesta = await fetch(API + ruta, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  });
  const cuerpo = await respuesta.json();

  // Si el servidor responde con un error (400, 401...), aviso con su mensaje
  if (!respuesta.ok) {
    throw new Error(cuerpo.mensaje);
  }
  return cuerpo;
}