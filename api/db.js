// Leo los datos del archivo .env
process.loadEnvFile();

// Traigo la librería que habla con MySQL
const mysql = require('mysql2/promise');

// Preparo las conexiones con los datos del .env
const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  // Acepta la clave pública que manda MySQL. Solo para mi ordenador
  allowPublicKeyRetrieval: true
});

// Lo comparto para usarlo en otros archivos
module.exports = db;