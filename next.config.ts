/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The home page is the self-contained Labs page in app/labs.
  async rewrites() {
    return { beforeFiles: [{ source: '/', destination: '/labs' }], afterFiles: [], fallback: [] }
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'bmdayiggigdhwgyeokbi.supabase.co',
      },
      {
        protocol: 'https',
        hostname: '*.supabase.co',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: '*.ct0.io',
      },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '500mb',
    },
  },
}

module.exports = nextConfig
