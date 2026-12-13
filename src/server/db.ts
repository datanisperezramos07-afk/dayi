import { Pool } from 'pg';

export interface UsuarioRow {
  id: string;
  nombre: string;
  correo: string;
  password_hash: string;
  creado_en: string;
}

export interface UsuarioPublico {
  id: number;
  nombre: string;
  correo: string;
  creadoEn: string;
}

export interface InicioSesionRegistro {
  id: number;
  fechaHora: string;
}

let pool: Pool | null = null;
let schemaReadyPromise: Promise<void> | null = null;

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super('La variable de entorno DATABASE_URL no está configurada.');
    this.name = 'DatabaseNotConfiguredError';
  }
}

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL?.trim();
  return Boolean(url && url.length > 0);
}

function getPool(): Pool {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new DatabaseNotConfiguredError();
  }

  if (!pool) {
    const isLocal =
      connectionString.includes('localhost') ||
      connectionString.includes('127.0.0.1');

    pool = new Pool({
      connectionString,
      ssl: isLocal ? false : { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });
  }

  return pool;
}

export async function ensureSchema(): Promise<void> {
  if (!isDatabaseConfigured()) {
    throw new DatabaseNotConfiguredError();
  }

  if (!schemaReadyPromise) {
    const db = getPool();
    schemaReadyPromise = (async () => {
      await db.query(`
        CREATE TABLE IF NOT EXISTS usuarios (
          id BIGSERIAL PRIMARY KEY,
          nombre VARCHAR(100) NOT NULL,
          correo VARCHAR(150) UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          creado_en TIMESTAMPTZ DEFAULT NOW()
        );
      `);
      await db.query(`
        CREATE TABLE IF NOT EXISTS inicios_sesion (
          id BIGSERIAL PRIMARY KEY,
          usuario_id BIGINT NOT NULL REFERENCES usuarios(id),
          fecha_hora TIMESTAMPTZ DEFAULT NOW()
        );
      `);
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }

  await schemaReadyPromise;
}

export async function checkDatabaseHealth(): Promise<{
  configured: boolean;
  connected: boolean;
}> {
  if (!isDatabaseConfigured()) {
    return { configured: false, connected: false };
  }

  try {
    await ensureSchema();
    const db = getPool();
    await db.query('SELECT 1');
    return { configured: true, connected: true };
  } catch {
    return { configured: true, connected: false };
  }
}

export async function findUserByEmail(correo: string): Promise<UsuarioRow | null> {
  await ensureSchema();
  const db = getPool();
  const result = await db.query<UsuarioRow>(
    'SELECT id, nombre, correo, password_hash, creado_en FROM usuarios WHERE correo = $1 LIMIT 1',
    [correo]
  );
  return result.rows[0] ?? null;
}

export async function findUserById(id: number): Promise<UsuarioPublico | null> {
  await ensureSchema();
  const db = getPool();
  const result = await db.query<{
    id: string;
    nombre: string;
    correo: string;
    creado_en: string;
  }>(
    'SELECT id, nombre, correo, creado_en FROM usuarios WHERE id = $1 LIMIT 1',
    [id]
  );
  const row = result.rows[0];
  if (!row) return null;

  return {
    id: Number(row.id),
    nombre: row.nombre,
    correo: row.correo,
    creadoEn: new Date(row.creado_en).toISOString(),
  };
}

export async function createUser(
  nombre: string,
  correo: string,
  passwordHash: string
): Promise<UsuarioPublico> {
  await ensureSchema();
  const db = getPool();
  const result = await db.query<{
    id: string;
    nombre: string;
    correo: string;
    creado_en: string;
  }>(
    `INSERT INTO usuarios (nombre, correo, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, nombre, correo, creado_en`,
    [nombre, correo, passwordHash]
  );
  const row = result.rows[0];
  return {
    id: Number(row.id),
    nombre: row.nombre,
    correo: row.correo,
    creadoEn: new Date(row.creado_en).toISOString(),
  };
}

export async function recordLogin(usuarioId: number): Promise<InicioSesionRegistro> {
  await ensureSchema();
  const db = getPool();
  const result = await db.query<{ id: string; fecha_hora: string }>(
    `INSERT INTO inicios_sesion (usuario_id)
     VALUES ($1)
     RETURNING id, fecha_hora`,
    [usuarioId]
  );
  const row = result.rows[0];
  return {
    id: Number(row.id),
    fechaHora: new Date(row.fecha_hora).toISOString(),
  };
}

export async function getLoginHistory(
  usuarioId: number,
  limit = 15
): Promise<{
  totalIngresos: number;
  ultimoIngreso: string | null;
  historial: InicioSesionRegistro[];
}> {
  await ensureSchema();
  const db = getPool();

  const [countRes, listRes] = await Promise.all([
    db.query<{ total: string }>(
      'SELECT COUNT(*)::text AS total FROM inicios_sesion WHERE usuario_id = $1',
      [usuarioId]
    ),
    db.query<{ id: string; fecha_hora: string }>(
      `SELECT id, fecha_hora
       FROM inicios_sesion
       WHERE usuario_id = $1
       ORDER BY fecha_hora DESC, id DESC
       LIMIT $2`,
      [usuarioId, limit]
    ),
  ]);

  const historial = listRes.rows.map((row) => ({
    id: Number(row.id),
    fechaHora: new Date(row.fecha_hora).toISOString(),
  }));

  return {
    totalIngresos: Number(countRes.rows[0]?.total ?? 0),
    ultimoIngreso: historial[0]?.fechaHora ?? null,
    historial,
  };
}
