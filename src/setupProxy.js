/**
 * setupProxy.js — Create React App HTTP proxy
 *
 * This proxies all /api requests from localhost:3000 → localhost:9005
 * This completely ELIMINATES CORS errors during development because
 * the browser thinks it's talking to the same origin (localhost:3000).
 *
 * Install the required package:
 *   npm install http-proxy-middleware
 *
 * Then in src/api/axios.js change baseURL to '/api'
 * OR keep baseURL as 'http://localhost:9005' and this file acts as backup.
 */

const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function (app) {
  app.use(
    '/auth',
    createProxyMiddleware({
      target: 'http://localhost:9005',
      changeOrigin: true,
    })
  );
  app.use(
    '/users',
    createProxyMiddleware({
      target: 'http://localhost:9005',
      changeOrigin: true,
    })
  );
  app.use(
    '/hotel',
    createProxyMiddleware({
      target: 'http://localhost:9005',
      changeOrigin: true,
    })
  );
  app.use(
    '/room',
    createProxyMiddleware({
      target: 'http://localhost:9005',
      changeOrigin: true,
    })
  );
  app.use(
    '/booking',
    createProxyMiddleware({
      target: 'http://localhost:9005',
      changeOrigin: true,
    })
  );
  app.use(
    '/payment',
    createProxyMiddleware({
      target: 'http://localhost:9005',
      changeOrigin: true,
    })
  );
  app.use(
    '/refund',
    createProxyMiddleware({
      target: 'http://localhost:9005',
      changeOrigin: true,
    })
  );
  app.use(
    '/review',
    createProxyMiddleware({
      target: 'http://localhost:9005',
      changeOrigin: true,
    })
  );
};