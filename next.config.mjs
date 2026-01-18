/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: "/mp/api/:path*",
        destination: "https://api-eu.mixpanel.com/:path*",
      },
    ];
  },
};

export default nextConfig;
