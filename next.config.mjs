/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: { ignoreDuringBuilds: true },
  images: { unoptimized: true },
  output: 'standalone', // bản deploy tự chứa cho Pterodactyl/VPS: node server.js
};

export default nextConfig;
