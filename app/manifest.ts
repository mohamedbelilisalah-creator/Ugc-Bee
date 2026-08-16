import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DZ XI — Onze de Ligue 1 Mobilis",
    short_name: "DZ XI",
    description:
      "Compose ton onze de départ avec les joueurs de la Ligue 1 Mobilis et partage-le.",
    start_url: "/",
    display: "standalone",
    background_color: "#0a0a0a",
    theme_color: "#0a0a0a",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
