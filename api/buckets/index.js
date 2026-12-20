import { REQUIRED_BUCKETS, REQUIRED_FOLDERS } from '../../src/bucket-model.js';
import { database } from '../_lib/db.js';
import { body, json, route, userId } from '../_lib/http.js';

export default route(async (req, res) => {
  const uid = userId(req);
  const sql = await database();
  if (req.method === 'POST') {
    const input = await body(req);
    const name = String(input.name || '').trim();
    const id = String(input.id || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
    if (!name || !id) return json(res, 400, { error: 'Bucket name is required' });
    const rows = await sql`INSERT INTO buckets (id, user_id, name, description) VALUES (${`${uid}:${id}`}, ${uid}, ${name}, ${String(input.description || '').trim()}) RETURNING id, id AS "bucketId", name, description`;
    return json(res, 201, rows[0]);
  }
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  for (const bucket of REQUIRED_BUCKETS) {
    await sql`INSERT INTO buckets (id, user_id, name, description) VALUES (${`${uid}:${bucket.id}`}, ${uid}, ${bucket.name}, ${bucket.description}) ON CONFLICT (id) DO NOTHING`;
    for (const name of REQUIRED_FOLDERS[bucket.id] || []) {
      await sql`INSERT INTO folders (id, user_id, bucket_id, name) VALUES (${`${uid}:${bucket.id}/${name}`}, ${uid}, ${`${uid}:${bucket.id}`}, ${name}) ON CONFLICT (id) DO NOTHING`;
    }
  }
  const buckets = await sql`SELECT id, split_part(id, ':', 2) AS "bucketId", name, description, created_at AS "createdAt" FROM buckets WHERE user_id = ${uid} ORDER BY created_at`;
  const folders = await sql`SELECT id, split_part(id, ':', 2) AS "folderId", split_part(bucket_id, ':', 2) AS "bucketId", name, parent_id AS "parentId", created_at AS "createdAt" FROM folders WHERE user_id = ${uid} ORDER BY created_at`;
  return json(res, 200, { buckets, folders });
});
