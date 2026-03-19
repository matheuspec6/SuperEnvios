/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: "/_next/static/chunks/app/automacoes/%255Bid%255D/:path*",
        destination: "/_next/static/chunks/app/automacoes/%5Bid%5D/:path*",
      },
      {
        source: "/_next/static/css/app/automacoes/%255Bid%255D/:path*",
        destination: "/_next/static/css/app/automacoes/%5Bid%5D/:path*",
      },
    ]
  },
}

module.exports = nextConfig
