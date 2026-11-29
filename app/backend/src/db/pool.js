import 'dotenv/config';
import mysql from 'mysql2/promise';

let poolInstance = null;

export function getDbPool() {
  if (poolInstance) return poolInstance;
  const dbUrl = process.env.DB_DATA;
  if (!dbUrl) {
    throw new Error('DB_DATA environment variable is required (no fallback allowed).');
  }
  poolInstance = mysql.createPool({
    uri: dbUrl,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    namedPlaceholders: true,
  });
  return poolInstance;
}

export async function closeDbPool() {
  if (poolInstance) {
    await poolInstance.end();
    poolInstance = null;
  }
}
