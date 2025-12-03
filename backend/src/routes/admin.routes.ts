// src/routes/admin.routes.ts
import { Router } from 'express';
import { generateToken, hashPassword, verifyPassword } from '../lib/auth.js';

const router = Router();

// Variable para almacenar el hash de la contraseña (en memoria)
let ADMIN_PASSWORD_HASH: string | null = null;


router.post('/login', async (req, res) => {
  const { password } = req.body;

  // Validar que se envió contraseña
  if (!password) {
    return res.status(400).json({ error: 'Contraseña requerida' });
  }

  // Generar el hash una vez (en memoria)
  if (!ADMIN_PASSWORD_HASH) {
    try {
      ADMIN_PASSWORD_HASH = await hashPassword('plakocha45KK');
    } catch (error) {
      console.error('Error al generar hash:', error);
      return res.status(500).json({ error: 'Error interno del servidor' });
    }
  }

  // Verificar la contraseña
  let isValid = false;
  try {
    isValid = await verifyPassword(password, ADMIN_PASSWORD_HASH);
  } catch (error) {
    console.error('Error al verificar contraseña:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }

  if (!isValid) {
    return res.status(401).json({ error: 'Contraseña incorrecta' });
  }

  const token = generateToken({
  sub: 'admin',      // el "subject" del token (puede ser un id)
  role: 'admin',     // rol del usuario
});

  res.json({
    token,
    message: 'Login exitoso',
  });
});

export default router;
