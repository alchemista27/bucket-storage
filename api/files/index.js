import { database } from '../_lib/db.js';
import { body, json, route, userId } from '../_lib/http.js';

export default route(async (req, res) => {
  const uid = userId(req);
  const sql = await database();
  if (req.method === 'POST') {
    const input = await body(req);
    const required = ['id', 'bucketId', 'name', 'secureUrl', 'publicId'];
    if (required.some((key) => !input[key])) return json(res, 400, { error: 'Incomplete file metadata' });
    const bucketKey = `${uid}:${input.bucketId}`;
    const folderKey = input.folderId ? `${uid}:${String(input.folderId).replace(`${uid}:`, '')}` : null;
    const rows = await sql`INSERT INTO files (id, user_id, bucket_id, folder_id, name, type, size_bytes, checksum, public_id, secure_url, resource_type) VALUES (${`${uid}:${input.id}`}, ${uid}, ${bucketKey}, ${folderKey}, ${input.name}, ${input.type || 'document'}, ${Number(input.sizeBytes) || 0}, ${input.checksum || null}, ${input.publicId}, ${input.secureUrl}, ${input.resourceType || 'auto'}) RETURNING id, split_part(id, ':', 2) AS "id", ${input.bucketId} AS "bucketId", ${input.folderId || null} AS "folderId", name, type, size_bytes AS "sizeBytes", checksum, secure_url AS "secureUrl", modified, starred`;
    return json(res, 201, rows[0]);
  }
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  const query = String(req.query?.query || '');
  const bucketId = String(req.query?.bucketId || '');
  const rows = await sql`SELECT split_part(id, ':', 2) AS id, split_part(bucket_id, ':', 2) AS "bucketId", CASE WHEN folder_id IS NULL THEN NULL ELSE split_part(folder_id, ':', 2) END AS "folderId", name, type, size_bytes AS "sizeBytes", checksum, secure_url AS "secureUrl", public_id AS "publicId", modified, starred FROM files WHERE user_id = ${uid} AND (${bucketId} = '' OR bucket_id = ${`${uid}:${bucketId}`}) AND (lower(name) LIKE lower(${`%${query}%`})) ORDER BY modified DESC`;
  return json(res, 200, rows);
});
