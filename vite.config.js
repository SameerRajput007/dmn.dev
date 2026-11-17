import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { host: true, proxy: { "/astronaut-source": { target: "https://assets.science.nasa.gov", changeOrigin: true, rewrite: () => "/content/dam/science/cds/3d/resources/model/extravehicular-mobility-unit/Extravehicular%20Mobility%20Unit.glb" } } },
  preview: { host: true },
});
