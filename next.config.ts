import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-UA-Compatible",
            value: "IE=edge",
          },
        ],
      },
    ];
  },
  sassOptions: {
    additionalData: `@use "@/styles/variables.scss" as *;`,
    includePaths: ["./styles"],
  },
};

export default nextConfig;
