// Traigo lo que necesito
const express = require('express');
const bcrypt = require('bcrypt');
const db = require('../db');

const router = express.Router();

// REGISTRO (CU-01): crea una cuenta nueva
router.post('/registro', async (req, res) => {
  // 1. Cojo los datos que manda la app
  const { nombre_usuario, correo, contrasena, ciudad = null, tipo = 'fan' } = req.body ?? {};

  // 2. Compruebo que están bien
  if (!nombre_usuario || !correo || !contrasena) {
    return res.status(400).json({ mensaje: 'Faltan datos' });
  }
  if (contrasena.length < 8) {
    return res.status(400).json({ mensaje: 'La contraseña debe tener al menos 8 caracteres' });
  }
  if (!['fan', 'grupo', 'sala'].includes(tipo)) {
    return res.status(400).json({ mensaje: 'Tipo de cuenta no válido' });
  }

  try {
    // 3. Cifro la contraseña
    const hash = await bcrypt.hash(contrasena, 10);

    // 4. Guardo el usuario
    const [resultado] = await db.execute(
      'INSERT INTO usuario (nombre_usuario, correo, contrasena_hash, ciudad, tipo) VALUES (?, ?, ?, ?, ?)',
      [nombre_usuario, correo, hash, ciudad, tipo]
    );

    // 5. Respondo que ha ido bien
    res.status(201).json({ mensaje: 'Cuenta creada', id_usuario: resultado.insertId });
  } catch (error) {
    // Ya hay una cuenta con ese correo o ese nombre (UNIQUE)
    if (error.code === 'ER_DUP_ENTRY') {
      const mensaje = error.message.includes('usuario.correo')
        ? 'Este correo ya tiene una cuenta'
        : 'Ese nombre de usuario ya existe, elige otro';
      return res.status(409).json({ mensaje });
    }
    console.error(error);
    res.status(500).json({ mensaje: 'Error en el servidor' });
  }
});

module.exports = router;