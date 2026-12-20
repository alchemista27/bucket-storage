const API_BASE = '/api';

function headers(username, extra = {}) {
  return { 'Content-Type': 'application/json', 'X-User-Id': username, ...extra };
}

async function request(path, username, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: headers(username, options.headers || {})
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || `API request failed (${response.status})`);
  return payload;
}

export function cloudApi(username) {
  return {
    getBuckets: () => request('/buckets', username),
    createBucket: (bucket) => request('/buckets', username, { method: 'POST', body: JSON.stringify(bucket) }),
    deleteBucket: (bucketId) => request(`/buckets/${encodeURIComponent(bucketId)}`, username, { method: 'DELETE' }),
    getFolders: (bucketId) => request(`/buckets/${encodeURIComponent(bucketId)}/folders`, username),
    createFolder: (bucketId, folder) => request(`/buckets/${encodeURIComponent(bucketId)}/folders`, username, { method: 'POST', body: JSON.stringify(folder) }),
    getFiles: (bucketId, query = '') => request(`/files?bucketId=${encodeURIComponent(bucketId || '')}&query=${encodeURIComponent(query)}`, username),
    signUpload: (input) => request('/files/sign-upload', username, { method: 'POST', body: JSON.stringify(input) }),
    saveFile: (metadata) => request('/files', username, { method: 'POST', body: JSON.stringify(metadata) }),
    deleteFile: (fileId) => request(`/files/${encodeURIComponent(fileId)}`, username, { method: 'DELETE' })
  };
}

export async function uploadToCloudinary(file, signature) {
  const resourceType = file.type.startsWith('image/') ? 'image' : 'raw';
  const form = new FormData();
  form.append('file', file);
  form.append('api_key', signature.apiKey);
  form.append('timestamp', String(signature.timestamp));
  form.append('folder', signature.folder);
  form.append('public_id', signature.publicId);
  form.append('signature', signature.signature);
  const response = await fetch(`https://api.cloudinary.com/v1_1/${signature.cloudName}/auto/upload`, { method: 'POST', body: form });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error?.message || `Cloudinary upload failed (${response.status})`);
  return { ...payload, resource_type: resourceType };
}
