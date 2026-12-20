export function userId(req) {
  const value = req.headers['x-user-id'];
  if (!value || !/^[a-zA-Z0-9_.-]{1,80}$/.test(value)) {
    const error = new Error('A valid user session is required');
    error.statusCode = 401;
    throw error;
  }
  return value;
}

export function json(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

export async function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  let raw = '';
  for await (const chunk of req) raw += chunk;
  return raw ? JSON.parse(raw) : {};
}

export function fail(res, error) {
  console.error(error);
  json(res, error.statusCode || 500, { error: error.message || 'Internal server error' });
}

export function route(handler) {
  return async (req, res) => {
    try { await handler(req, res); } catch (error) { fail(res, error); }
  };
}
