/** @type {import('next').NextConfig} */
const isExport = process.env.NEXT_OUTPUT === 'export';

const nextConfig = {
  reactStrictMode: true,
  ...(isExport ? { output: 'export', images: { unoptimized: true }, trailingSlash: true } : {}),
};

export default nextConfig;
