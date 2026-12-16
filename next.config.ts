import type { NextConfig } from 'next';

/**
 * In the Base44 sandbox the preview is served from a proxy host
 * (`3000-<BASE44_PUBLIC_HOST_SUFFIX>`). Next.js gates dev assets / HMR by
 * Origin, so that exact origin must be allowed. Only active when the platform
 * sets BASE44_PREVIEW_MODE to "1"; unset or any other value keeps the
 * framework defaults untouched.
 */
const allowedDevOrigins: string[] = [];
if (process.env.BASE44_PREVIEW_MODE === '1' && process.env.BASE44_PUBLIC_HOST_SUFFIX) {
  allowedDevOrigins.push(`3000-${process.env.BASE44_PUBLIC_HOST_SUFFIX}`);
}

const nextConfig: NextConfig = {
  allowedDevOrigins,
  images: { unoptimized: true },
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: false },
};

export default nextConfig;
