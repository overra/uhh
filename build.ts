import tsrxReact from "@tsrx/bun-plugin-react";
import { createStylexBunPlugin } from "@stylexjs/unplugin/bun";

const result = await Bun.build({
  entrypoints: ["./src/index.html"],
  outdir: "./dist",
  target: "browser",
  minify: true,
  sourcemap: "external",
  plugins: [
    tsrxReact(),
    createStylexBunPlugin({
      dev: false,
      useCSSLayers: true,
      bunDevCssOutput: "./.stylex/stylex.css",
    }),
  ],
  define: {
    "process.env.NODE_ENV": '"production"',
  },
  env: "BUN_PUBLIC_*",
});

if (!result.success) {
  console.error(result.logs);
  process.exit(1);
}

console.log(`Built ${result.outputs.length} files to ./dist`);
