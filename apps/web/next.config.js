/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      new URL("https://res.cloudinary.com/**"),
      new URL("https://i.pravatar.cc/**"),
      new URL("https://picsum.photos/**"),
    ],
  },
};

export default nextConfig;
