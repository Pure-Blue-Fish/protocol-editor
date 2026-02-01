// ABOUTME: Next.js configuration for static export
// ABOUTME: Enables static site generation for Vercel deployment

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
};

module.exports = nextConfig;
