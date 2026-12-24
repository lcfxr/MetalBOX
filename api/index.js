// Traigo Express, la librería para crear el servidor
const express = require('express');

// Creo el servidor
const app = express();
const PUERTO = 3000;

// Si alguien entra en "/", le respondo con un mensaje
app.get('/', (req, res) => {
  res.json({ mensaje: 'Servidor de MetalBox funcionando' });
});

// Enciendo el servidor y se queda esperando
app.listen(PUERTO, () => {
  console.log(`Servidor en http://localhost:${PUERTO}`);
});