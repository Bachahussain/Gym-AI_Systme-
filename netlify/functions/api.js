import serverless from 'serverless-http';

// Native Netlify Request/Response handler, not Lambda compatibility mode.
// Import the app only after the function runtime has initialized Netlify.env.
let expressHandler;
export default async function api(request, context = {}) {
  if (!expressHandler) {
    expressHandler = import('../../server/app.js')
      .then(({createApp}) => serverless(createApp({initializeDatabase: true})))
      .catch(error => { expressHandler = undefined; throw error; });
  }
  const url = new URL(request.url);
  const result = await (await expressHandler)({
    version: '2.0',
    rawPath: url.pathname,
    rawQueryString: url.search.slice(1),
    headers: Object.fromEntries(request.headers),
    requestContext: {http: {method: request.method, sourceIp: context.ip || '127.0.0.1'}, requestId: context.requestId},
    body: request.body ? Buffer.from(await request.arrayBuffer()).toString('base64') : '',
    isBase64Encoded: Boolean(request.body)
  }, {});
  const headers = new Headers(result.headers);
  for (const cookie of result.cookies || []) headers.append('set-cookie', cookie);
  return new Response([204, 205, 304].includes(result.statusCode) || request.method === 'HEAD' ? null :
    (result.isBase64Encoded ? Buffer.from(result.body, 'base64') : result.body),
    {status: result.statusCode, headers});
}

export const config = {path: '/api/*'};
