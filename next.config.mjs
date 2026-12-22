export default {
  poweredByHeader: false,
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
  async redirects() {
    return ["index", "about", "resume", "portfolio", "contact"].map((page) => ({
      source: "/" + page + ".html",
      destination: page === "index" ? "/" : "/" + page,
      permanent: true,
    }));
  },
  async headers() {
    return [
      {
        source: "/images/:path*",
        headers: [
          { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
        ],
      },
    ];
  },
};
