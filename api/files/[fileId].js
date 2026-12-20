import { database } from '../_lib/db.js';
import { destroyCloudinary } from '../_lib/cloudinary.js';
import { json, route, userId } from '../_lib/http.js';

export default route(async (req, res) => {
  const uid = userId(req);
  if (req.method !== 'DELETE') return json(res, 405, { error: 'Method not allowed' });
  const fileId = String(req.query?.fileId || req.url.split('/').at(-1));
  const sql = await database();
  const rows = await sql`SELECT public_id, resource_type FROM files WHERE id = ${`${uid}:${fileId}`} AND user_id = ${uid}`;
  if (!rows[0]) return json(res, 404, { error: 'File not found' });
  await destroyCloudinary(rows[0].public_id, rows[0].resource_type === 'image' ? 'image' : 'raw');
  await sql`DELETE FROM files WHERE id = ${`${uid}:${fileId}`} AND user_id = ${uid}`;
  return json(res, 200, { ok: true });
});
