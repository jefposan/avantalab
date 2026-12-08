/** @type {import('next').NextConfig} */
const config = {
  assetPrefix: '/saldao-assets',
  outputFileTracingRoot: new URL('../../', import.meta.url).pathname,
  async redirects() {
    return [{ source: '/', destination: '/ofertas/saldao-aline', permanent: true }];
  },
};

export default config;
