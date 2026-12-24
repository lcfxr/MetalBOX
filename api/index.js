// Traigo Express, CORS y la conexión con la base de datos
const express = require('express');
const cors = require('cors');
const db = require('./db');

// Creo el servidor
const app = express();
const PUERTO = 3000;

// Permito que la app web llame al servidor
app.use(cors());

// Entiendo los datos que llegan en JSON
app.use(express.json());

// Todo lo de usuarios está en rutas/usuarios.js
app.use('/usuarios', require('./rutas/usuarios'));

// Todo lo de conciertos está en rutas/conciertos.js
app.use('/conciertos', require('./rutas/conciertos'));

// Página principal
app.get('/', (req, res) => {
  res.json({ mensaje: 'Servidor de MetalBox funcionando' });
});

// Prueba: cuento las tablas de la base de datos
app.get('/prueba-bd', async (req, res) => {
  try {
    const [tablas] = await db.query('SHOW TABLES');
    res.json({ mensaje: 'Conectado a MySQL', tablas: tablas.length });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'No puedo conectar con la base de datos' });
  }
});

// Enciendo el servidor y se queda esperando
app.listen(PUERTO, () => {
  console.log(`Servidor en http://localhost:${PUERTO}`);
});