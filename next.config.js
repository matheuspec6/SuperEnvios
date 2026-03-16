/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: "/_next/static/chunks/app/automacoes/%255Bid%255D/page.js",
        destination: "/_next/static/chunks/app/automacoes/%5Bid%5D/page.js",
      },
      {
        source: "/_next/static/css/app/automacoes/%255Bid%255D/page.css",
        destination: "/_next/static/css/app/automacoes/%5Bid%5D/page.css",
      },
    ]
  },
}

module.exports = nextConfig
