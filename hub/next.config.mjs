/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { remotePatterns: [{ protocol: 'https', hostname: 'sleepercdn.com' }] },
  outputFileTracingIncludes: { '/rules': ['./content/**'], '/nfif/rules': ['./content/**'], '/api/commissioner': ['./content/**'] },
  async redirects() {
    return [
      { source: '/tank-watch', destination: '/nfif/draft', permanent: false },
      { source: '/nfif/tank-watch', destination: '/nfif/draft', permanent: false },
      { source: '/nfif/transactions', destination: '/nfif/activity', permanent: false },
      { source: '/nfif/rosters', destination: '/nfif/teams', permanent: false },
      { source: '/nfif/drafts', destination: '/nfif/draft', permanent: false },
    ];
  },
};
export default nextConfig;
