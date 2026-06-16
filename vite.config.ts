import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { nitro } from "nitro/vite";
import tsrxReact from "@tsrx/vite-plugin-react";
import stylex from "@stylexjs/unplugin";

export default defineConfig({
  server: {
    port: 3000,
  },
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    tsrxReact(),
    stylex.vite({ useCSSLayers: true }),
    tanstackStart(),
    nitro({ preset: "bun" }),
    viteReact(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
});
