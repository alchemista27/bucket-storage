import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);
let schemaReady;

export async function database() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not configured');
  if (!schemaReady) {
    schemaReady = (async () => {
      await sql`CREATE TABLE IF NOT EXISTS buckets (
        id text PRIMARY KEY, user_id text NOT NULL, name text NOT NULL,
        description text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE (user_id, name)
      )`;
      await sql`CREATE TABLE IF NOT EXISTS folders (
        id text PRIMARY KEY, user_id text NOT NULL, bucket_id text NOT NULL REFERENCES buckets(id) ON DELETE CASCADE,
        name text NOT NULL, parent_id text, created_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE (user_id, bucket_id, parent_id, name)
      )`;
      await sql`CREATE TABLE IF NOT EXISTS files (
        id text PRIMARY KEY, user_id text NOT NULL, bucket_id text NOT NULL REFERENCES buckets(id) ON DELETE CASCADE,
        folder_id text REFERENCES folders(id) ON DELETE SET NULL, name text NOT NULL, type text NOT NULL,
        size_bytes bigint NOT NULL DEFAULT 0, checksum text, public_id text NOT NULL,
        secure_url text NOT NULL, resource_type text NOT NULL DEFAULT 'auto', modified timestamptz NOT NULL DEFAULT now(),
        starred boolean NOT NULL DEFAULT false
      )`;
    })().catch((error) => {
      schemaReady = null;
      throw error;
    });
  }
  await schemaReady;
  return sql;
}
