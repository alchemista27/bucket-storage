import crypto from 'node:crypto';

function signature(params) {
  const value = Object.keys(params).sort().map((key) => `${key}=${params[key]}`).join('&');
  return crypto.createHash('sha1').update(value + process.env.CLOUDINARY_API_SECRET).digest('hex');
}

export function uploadSignature({ bucketId, folderId, fileName }) {
  for (const key of ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET']) {
    if (!process.env[key]) throw new Error(`${key} is not configured`);
  }
  const timestamp = Math.floor(Date.now() / 1000);
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
  const folder = `bucket-storage/${bucketId}${folderId ? `/${folderId}` : ''}`;
  const params = { folder, public_id: safeName, timestamp };
  return {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    timestamp,
    folder,
    publicId: safeName,
    signature: signature(params)
  };
}

export async function destroyCloudinary(publicId, resourceType = 'raw') {
  const timestamp = Math.floor(Date.now() / 1000);
  const sig = signature({ public_id: publicId, timestamp });
  const form = new URLSearchParams({
    public_id: publicId,
    timestamp: String(timestamp),
    api_key: process.env.CLOUDINARY_API_KEY,
    signature: sig
  });
  const response = await fetch(`https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/${resourceType}/destroy`, {
    method: 'POST', body: form, headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
  });
  if (!response.ok) throw new Error(`Cloudinary delete failed (${response.status})`);
}
