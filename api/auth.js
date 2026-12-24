// Traigo la librería que lee los tokens
const jwt = require('jsonwebtoken');

// El portero: solo deja pasar a quien trae un token válido
function comprobarToken(req, res, next) {
  // 1. Cojo el token. Llega así: "Bearer eyJhbGci..."
  const [tipo, token] = (req.headers.authorization ?? '').split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ mensaje: 'Tienes que iniciar sesión' });
  }

  try {
    // 2. Compruebo la firma y apunto quién es
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({ mensaje: 'Tu sesión no es válida o ha caducado' });
  }

  // 3. Le dejo pasar
  next();
}

module.exports = comprobarToken;