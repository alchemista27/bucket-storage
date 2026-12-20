import { uploadSignature } from '../_lib/cloudinary.js';
import { body, json, route, userId } from '../_lib/http.js';

export default route(async (req, res) => {
  userId(req);
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  const input = await body(req);
  if (!input.bucketId || !input.fileName) return json(res, 400, { error: 'bucketId and fileName are required' });
  return json(res, 200, uploadSignature(input));
});
