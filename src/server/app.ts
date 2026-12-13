import express from 'express';
import {
  clearSessionCookie,
  hashPassword,
  requireAuth,
  setSessionCookie,
  verifyDummyPassword,
  verifyPassword,
  verifySameOriginRequest,
  type AuthenticatedRequest,
} from './auth.ts';
import {
  checkDatabaseHealth,
  createUser,
  DatabaseNotConfiguredError,
  findUserByEmail,
  getLoginHistory,
  recordLogin,
} from './db.ts';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const app = express();

app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '64kb' }));

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.get('/api/health', async (_req, res) => {
  const dbHealth = await checkDatabaseHealth();
  res.json({
    ok: true,
    databaseConfigured: dbHealth.configured,
    databaseConnected: dbHealth.connected,
  });
});

app.post('/api/auth/register', verifySameOriginRequest, async (req, res) => {
  try {
    const rawNombre =
      typeof req.body?.nombre === 'string' ? req.body.nombre.trim() : '';
    const rawCorreo =
      typeof req.body?.correo === 'string'
        ? req.body.correo.trim().toLowerCase()
        : '';
    const rawPassword =
      typeof req.body?.password === 'string' ? req.body.password : '';
    const rawConfirmPassword =
      typeof req.body?.confirmPassword === 'string'
        ? req.body.confirmPassword
        : '';

    if (!rawNombre || !rawCorreo || !rawPassword || !rawConfirmPassword) {
      res.status(400).json({
        error: 'Todos los campos son obligatorios.',
      });
      return;
    }

    if (rawNombre.length < 2 || rawNombre.length > 100) {
      res.status(400).json({
        error: 'El nombre completo debe tener entre 2 y 100 caracteres.',
      });
      return;
    }

    if (rawCorreo.length > 150 || !EMAIL_REGEX.test(rawCorreo)) {
      res.status(400).json({
        error: 'Ingresa un correo electrónico con formato válido.',
      });
      return;
    }

    if (rawPassword.length < 8 || rawPassword.length > 128) {
      res.status(400).json({
        error: 'La contraseña debe tener al menos 8 caracteres.',
      });
      return;
    }

    if (rawPassword !== rawConfirmPassword) {
      res.status(400).json({
        error: 'Las contraseñas no coinciden.',
      });
      return;
    }

    const existing = await findUserByEmail(rawCorreo);
    if (existing) {
      res.status(409).json({
        error: 'Este correo electrónico ya se encuentra registrado.',
      });
      return;
    }

    const passwordHash = await hashPassword(rawPassword);
    const createdUser = await createUser(rawNombre, rawCorreo, passwordHash);

    res.status(201).json({
      message: 'Registro exitoso. Ya puedes iniciar sesión con tu cuenta.',
      user: createdUser,
    });
  } catch (err: unknown) {
    if (err instanceof DatabaseNotConfiguredError) {
      res.status(503).json({
        error:
          'La base de datos Neon (DATABASE_URL) aún no está configurada en el servidor.',
      });
      return;
    }

    const pgError = err as { code?: string };
    if (pgError?.code === '23505') {
      res.status(409).json({
        error: 'Este correo electrónico ya se encuentra registrado.',
      });
      return;
    }

    console.error('Error en registro:', err);
    res.status(500).json({
      error: 'No se pudo completar el registro. Verifica la conexión con Neon.',
    });
  }
});

app.post('/api/auth/login', verifySameOriginRequest, async (req, res) => {
  try {
    const rawCorreo =
      typeof req.body?.correo === 'string'
        ? req.body.correo.trim().toLowerCase()
        : '';
    const rawPassword =
      typeof req.body?.password === 'string' ? req.body.password : '';

    if (!rawCorreo || !rawPassword) {
      res.status(400).json({
        error: 'Ingresa tu correo electrónico y contraseña.',
      });
      return;
    }

    if (!EMAIL_REGEX.test(rawCorreo)) {
      res.status(400).json({
        error: 'El formato del correo electrónico no es válido.',
      });
      return;
    }

    const user = await findUserByEmail(rawCorreo);
    if (!user) {
      await verifyDummyPassword(rawPassword);
      res.status(401).json({
        error: 'Correo electrónico o contraseña incorrectos.',
      });
      return;
    }

    const isPasswordValid = await verifyPassword(rawPassword, user.password_hash);
    if (!isPasswordValid) {
      res.status(401).json({
        error: 'Correo electrónico o contraseña incorrectos.',
      });
      return;
    }

    const userId = Number(user.id);
    const loginEntry = await recordLogin(userId);
    setSessionCookie(req, res, userId);

    res.json({
      message: 'Inicio de sesión exitoso.',
      user: {
        id: userId,
        nombre: user.nombre,
        correo: user.correo,
        creadoEn: new Date(user.creado_en).toISOString(),
      },
      ultimoIngreso: loginEntry.fechaHora,
    });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      res.status(503).json({
        error:
          'La base de datos Neon (DATABASE_URL) aún no está configurada en el servidor.',
      });
      return;
    }
    console.error('Error en inicio de sesión:', err);
    res.status(500).json({
      error:
        'No se pudo iniciar sesión. Verifica la conexión con la base de datos.',
    });
  }
});

app.post('/api/auth/logout', verifySameOriginRequest, (req, res) => {
  clearSessionCookie(req, res);
  res.json({ message: 'Has cerrado sesión correctamente.' });
});

app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({
    authenticated: true,
    user: req.authUser,
  });
});

app.get(
  '/api/dashboard',
  requireAuth,
  async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.authUser!;
      const historyData = await getLoginHistory(user.id, 15);

      res.json({
        user,
        sesionActiva: true,
        ultimoIngreso: historyData.ultimoIngreso,
        totalIngresos: historyData.totalIngresos,
        historial: historyData.historial,
      });
    } catch (err) {
      if (err instanceof DatabaseNotConfiguredError) {
        res.status(503).json({
          error:
            'La base de datos Neon (DATABASE_URL) aún no está configurada en el servidor.',
        });
        return;
      }
      console.error('Error cargando panel privado:', err);
      res.status(500).json({
        error: 'No se pudo cargar la información del panel privado.',
      });
    }
  }
);
