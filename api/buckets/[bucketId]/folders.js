import { database } from '../../_lib/db.js';
import { body, json, route, userId } from '../../_lib/http.js';

export default route(async (req, res) => {
  const uid = userId(req);
  const bucketId = String(req.query?.bucketId || req.url.split('/').at(-2));
  const sql = await database();
  const bucketKey = `${uid}:${bucketId}`;
  if (req.method === 'POST') {
    const input = await body(req);
    const name = String(input.name || '').trim();
    if (!name) return json(res, 400, { error: 'Folder name is required' });
    const parentId = input.parentId ? `${uid}:${String(input.parentId).replace(`${uid}:`, '')}` : null;
    const id = `${bucketKey}/${parentId ? `${parentId.split(':').slice(1).join(':')}/` : ''}${name}`;
    const rows = await sql`INSERT INTO folders (id, user_id, bucket_id, name, parent_id) VALUES (${id}, ${uid}, ${bucketKey}, ${name}, ${parentId}) RETURNING id, split_part(id, ':', 2) AS "folderId", ${bucketId} AS "bucketId", name, parent_id AS "parentId", created_at AS "createdAt"`;
    return json(res, 201, rows[0]);
  }
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  const folders = await sql`SELECT id, split_part(id, ':', 2) AS "folderId", ${bucketId} AS "bucketId", name, parent_id AS "parentId", created_at AS "createdAt" FROM folders WHERE user_id = ${uid} AND bucket_id = ${bucketKey} ORDER BY created_at`;
  return json(res, 200, folders);
});
