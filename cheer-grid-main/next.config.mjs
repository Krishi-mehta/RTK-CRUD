// next.config.mjs
/** @type {import('next').NextConfig} */
const nextConfig = {
    webpack: (config, { isServer, nextRuntime }) => {
      if (!isServer && typeof nextRuntime === "undefined") {
        config.resolve.fallback = {
          ...config.resolve.fallback,
          util: false,
          fs: false,
          path: false,
          os: false,
        };
      }
      return config;
    },
  };
  
  export default nextConfig;  // Use 'export default' instead of 'module.exports'
  