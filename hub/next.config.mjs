/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { remotePatterns: [{ protocol: 'https', hostname: 'sleepercdn.com' }] },
  outputFileTracingIncludes: { '/rules': ['./content/**'] },
};
export default nextConfig;
