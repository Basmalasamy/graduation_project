const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  app.use(
    '/api',
    createProxyMiddleware({
      target: 'http://localhost:5000',
      changeOrigin: true,
      secure: false,
      logLevel: 'silent', // set to 'debug' if you need to see proxy logs
      onProxyReq: (proxyReq, req, res) => {
        // Optional: add custom headers or logging
        // console.log('[Proxy]', req.method, req.url);
      },
      onError: (err, req, res) => {
        console.error('[Proxy Error]', err);
        res.writeHead(502, { 'Content-Type': 'text/plain' });
        res.end('Bad gateway: could not connect to backend');
      }
    })
  );
};
