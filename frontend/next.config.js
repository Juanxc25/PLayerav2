/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {},
  images: {
    remotePatterns: [
      // Ajusta con tu dominio CDN/R2 si lo usas
      { protocol: 'https', hostname: '**' }
    ]
  }
}
module.exports = nextConfig
