import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "react-runtime", test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 20 },
            { name: "three-engine", test: /node_modules[\\/]three[\\/]/, priority: 10 },
          ],
        },
      },
    },
  },
  server: { host: true, proxy: { "/astronaut-source": { target: "https://assets.science.nasa.gov", changeOrigin: true, rewrite: () => "/content/dam/science/cds/3d/resources/model/extravehicular-mobility-unit/Extravehicular%20Mobility%20Unit.glb" } } },
  preview: { host: true },
});
