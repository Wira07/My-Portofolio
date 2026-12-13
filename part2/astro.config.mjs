import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://wirasukma.dev",
  integrations: [mdx()],
  vite: {
    plugins: [tailwindcss()],
    server: {
      watch: {
        ignored: ["**/dist/**", "**/.astro/**", "**/test-results/**"]
      }
    }
  },
  i18n: {
    defaultLocale: "id",
    locales: ["id", "en"],
    routing: {
      prefixDefaultLocale: false
    }
  },
  build: {
    inlineStylesheets: "auto"
  }
});

