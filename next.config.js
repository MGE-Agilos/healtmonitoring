/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: '/healtmonitoring',
  assetPrefix: '/healtmonitoring',
  trailingSlash: true,
  images: { unoptimized: true },
}
module.exports = nextConfig
