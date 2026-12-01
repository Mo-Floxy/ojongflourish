import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import app from '../src/app.js';

let server;
let baseUrl;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', resolve);
  });
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test('unknown API routes return a structured 404', async () => {
  const response = await fetch(`${baseUrl}/api/does-not-exist`);
  const body = await response.json();

  assert.equal(response.status, 404);
  assert.equal(body.error.code, 'ROUTE_NOT_FOUND');
});

test('responses include a restrictive content security policy', async () => {
  const response = await fetch(`${baseUrl}/api/does-not-exist`);
  const csp = response.headers.get('content-security-policy');

  assert.match(csp, /default-src 'self'/);
  assert.match(csp, /script-src 'self'/);
  assert.match(csp, /img-src 'self' data: blob:/);
});

test('register validates input before touching the database', async () => {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'bad', password: 'weak' }),
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.error.code, 'VALIDATION_ERROR');
  assert.ok(body.error.details.some((detail) => detail.field === 'email'));
});

test('authentication is required for protected routes', async () => {
  const response = await fetch(`${baseUrl}/api/settings`);
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.error.code, 'UNAUTHORIZED');
});

async function postJson(path, body) {
  const response = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return { response, body: await response.json() };
}

test('forgot password validates email before touching the database', async () => {
  const { response, body } = await postJson('/api/auth/forgot-password', { email: 'not-an-email' });

  assert.equal(response.status, 400);
  assert.equal(body.error.code, 'VALIDATION_ERROR');
  assert.ok(body.error.details.some((detail) => detail.field === 'email'));
});

test('reset password rejects weak passwords before touching the database', async () => {
  const { response, body } = await postJson('/api/auth/reset-password', { token: 'abc', password: 'weak' });

  assert.equal(response.status, 400);
  assert.equal(body.error.code, 'VALIDATION_ERROR');
  assert.ok(body.error.details.some((detail) => detail.field === 'password'));
});

test('refresh rejects a missing token without consulting the database', async () => {
  const { response, body } = await postJson('/api/auth/refresh', {});

  assert.equal(response.status, 400);
  assert.equal(body.error.code, 'VALIDATION_ERROR');
  assert.ok(body.error.details.some((detail) => detail.field === 'refreshToken'));
});

test('generated image files are not publicly readable', async () => {
  const response = await fetch(`${baseUrl}/api/images/1/file`);
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.error.code, 'UNAUTHORIZED');
});
