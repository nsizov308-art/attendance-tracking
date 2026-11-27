import pg from 'pg';

pg.types.setTypeParser(pg.types.builtins.DATE, (value) => value);

export const pool = new pg.Pool({
  host: process.env.DB_HOST ?? process.env.PGHOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? process.env.PGPORT ?? 5432),
  database: process.env.DB_NAME ?? process.env.PGDATABASE ?? 'attendance',
  user: process.env.DB_USER ?? process.env.PGUSER ?? 'postgres',
  password: process.env.DB_PASSWORD ?? process.env.PGPASSWORD ?? 'postgres',
  connectionTimeoutMillis: 5000,
});

pool.on('error', (error) => console.error('Ошибка соединения PostgreSQL:', error.message));
