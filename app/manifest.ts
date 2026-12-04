import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "QYRAQ AI — Күмәнді байқайды. Сені қорғайды.",
    short_name: "QYRAQ AI",
    description: "AI көмекші: алаяқтық SMS, WhatsApp және Telegram хабарламаларын анықтайды.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b1530",
    theme_color: "#0b1530",
    lang: "kk",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
