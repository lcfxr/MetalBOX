// Traigo lo que necesito
const express = require('express');
const db = require('../db');
const comprobarToken = require('../auth');

const router = express.Router();

// Todo lo de este archivo necesita haber iniciado sesión
router.use(comprobarToken);

// LISTA: los próximos conciertos, del más cercano al más lejano
router.get('/', async (req, res) => {
  try {
    const [conciertos] = await db.query(`
      SELECT c.id_concierto,
             DATE_FORMAT(c.fecha, '%Y-%m-%d') AS fecha,
             TIME_FORMAT(c.hora, '%H:%i') AS hora,
             s.nombre AS sala,
             s.ciudad,
             GROUP_CONCAT(g.nombre ORDER BY t.orden SEPARATOR ', ') AS grupos,
             c.enlace_entradas
      FROM concierto c
      JOIN sala s ON s.id_sala = c.id_sala
      LEFT JOIN toca t ON t.id_concierto = c.id_concierto
      LEFT JOIN grupo g ON g.id_grupo = t.id_grupo
      WHERE c.fecha >= CURDATE()
      GROUP BY c.id_concierto
      ORDER BY c.fecha, c.hora
    `);
    res.json(conciertos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error en el servidor' });
  }
});

// PUBLICAR (CU-03): crea un concierto nuevo
router.post('/', async (req, res) => {
  // 1. Cojo los datos que manda la app
  const { sala, ciudad, grupos, fecha, hora, enlace_entradas = null } = req.body ?? {};

  // 2. Compruebo que están bien
  if (!sala || !ciudad || !fecha || !hora || !Array.isArray(grupos) || grupos.length === 0) {
    return res.status(400).json({ mensaje: 'Faltan datos: sala, ciudad, grupos, fecha y hora' });
  }

  // Pido una conexión solo para esto, porque voy a hacer varios pasos seguidos
  const conexion = await db.getConnection();

  try {
    await conexion.beginTransaction();

    // 3. Busco la sala. Si no existe, la creo
    const [salas] = await conexion.execute(
      'SELECT id_sala, id_gestor FROM sala WHERE nombre = ? AND ciudad = ?',
      [sala, ciudad]
    );
    let idSala;
    if (salas.length > 0) {
      idSala = salas[0].id_sala;
      const gestor = salas[0].id_gestor;

      // Si la sala tiene gestor, solo publica él o un administrador
      if (gestor && gestor !== req.usuario.id_usuario && req.usuario.tipo !== 'admin') {
        await conexion.rollback();
        return res.status(403).json({ mensaje: 'Esta sala tiene gestor: solo ella publica sus conciertos' });
      }
    } else {
      const [nueva] = await conexion.execute(
        'INSERT INTO sala (nombre, ciudad) VALUES (?, ?)',
        [sala, ciudad]
      );
      idSala = nueva.insertId;
    }

    // 4. Guardo el concierto
    const [concierto] = await conexion.execute(
      'INSERT INTO concierto (fecha, hora, enlace_entradas, id_sala, id_usuario) VALUES (?, ?, ?, ?, ?)',
      [fecha, hora, enlace_entradas, idSala, req.usuario.id_usuario]
    );

    // 5. Guardo los grupos que tocan. El primero es el cabeza de cartel
    const sinRepetir = [...new Set(grupos)];
    for (let i = 0; i < sinRepetir.length; i++) {
      const [encontrados] = await conexion.execute(
        'SELECT id_grupo FROM grupo WHERE nombre = ?',
        [sinRepetir[i]]
      );
      let idGrupo = encontrados[0]?.id_grupo;
      if (!idGrupo) {
        const [nuevo] = await conexion.execute('INSERT INTO grupo (nombre) VALUES (?)', [sinRepetir[i]]);
        idGrupo = nuevo.insertId;
      }
      await conexion.execute(
        'INSERT INTO toca (id_concierto, id_grupo, orden) VALUES (?, ?, ?)',
        [concierto.insertId, idGrupo, i + 1]
      );
    }

    // 6. Todo ha ido bien: lo confirmo
    await conexion.commit();
    res.status(201).json({ mensaje: 'Concierto publicado', id_concierto: concierto.insertId });
  } catch (error) {
    // Algo ha fallado: lo deshago todo
    await conexion.rollback();

    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensaje: 'Ya hay un concierto en esa sala, ese día y a esa hora' });
    }
    if (error.code === 'ER_TRUNCATED_WRONG_VALUE') {
      return res.status(400).json({ mensaje: 'La fecha o la hora no son válidas' });
    }
    console.error(error);
    res.status(500).json({ mensaje: 'Error en el servidor' });
  } finally {
    // Devuelvo la conexión
    conexion.release();
  }
});

module.exports = router;