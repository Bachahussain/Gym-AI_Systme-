import test from 'node:test';
import assert from 'node:assert/strict';
import { handler } from '../netlify/functions/api.js';

function request(path, method = 'GET', body) {
  return handler({
    httpMethod: method, path, headers: {'content-type':'application/json', host:'gym-ai.netlify.app'},
    requestContext: {identity:{sourceIp:'127.0.0.1'}},
    body: body ? JSON.stringify(body) : null, isBase64Encoded:false
  }, {});
}
test('Netlify adapter serves Express health and readiness endpoints', async () => {
  const health = await request('/api/health');
  assert.equal(health.statusCode, 200);
  assert.equal(JSON.parse(health.body).status, 'ok');
  const ready = await request('/api/ready');
  assert.equal(ready.statusCode, 503);
  assert.equal(JSON.parse(ready.body).checks.database, 'unavailable');
});
