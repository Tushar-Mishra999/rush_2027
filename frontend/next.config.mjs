/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  ...(process.env.TIINY_EXPORT === 'true' && {
    output: 'export',
    distDir: '.next-tiiny',
  }),
};

export default nextConfig;
