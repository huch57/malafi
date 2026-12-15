/** @type {import('next').NextConfig} */
const path = require('path');
const nextConfig = {
  // نسخة المتصفح الجاهزة من pptxgenjs (لا تحتاج وحدات Node)
  webpack(config, { webpack, isServer }) {
    if (!isServer) {
      // الحزمة تذكر fs/https داخل فروع تعمل في Node فقط؛ نعطّلها في المتصفح.
      config.plugins.push(new webpack.NormalModuleReplacementPlugin(/^node:/, (r) => { r.request = r.request.replace(/^node:/, ''); }));
      config.resolve.fallback = { ...config.resolve.fallback, fs: false, https: false };
    }
    config.resolve.alias = { ...config.resolve.alias, pptxgenjs$: path.join(__dirname, 'node_modules/pptxgenjs/dist/pptxgen.bundle.js') };
    return config;
  },
  async headers() {
    return [{ source: '/(.*)', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
      { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
      { key: 'Cross-Origin-Embedder-Policy', value: 'credentialless' },
    ] }];
  },
};
module.exports = nextConfig;
