/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // These run only on the server and should not be bundled.
  serverExternalPackages: ['pg', '@electric-sql/pglite'],
};

export default nextConfig;
