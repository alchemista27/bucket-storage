import { database } from '../_lib/db.js';
import { destroyCloudinary } from '../_lib/cloudinary.js';
import { json, route, userId } from '../_lib/http.js';

export default route(async (req, res) => {
  const uid = userId(req);
  if (req.method !== 'DELETE') return json(res, 405, { error: 'Method not allowed' });
  const bucketId = String(req.query?.bucketId || req.url.split('/').at(-1));
  const sql = await database();
  const files = await sql`SELECT public_id, resource_type FROM files WHERE bucket_id = ${`${uid}:${bucketId}`} AND user_id = ${uid}`;
  for (const file of files) {
    await destroyCloudinary(file.public_id, file.resource_type === 'image' ? 'image' : 'raw');
  }
  const result = await sql`DELETE FROM buckets WHERE id = ${`${uid}:${bucketId}`} AND user_id = ${uid}`;
  if (!result?.count) return json(res, 404, { error: 'Bucket not found' });
  return json(res, 200, { ok: true });
});
