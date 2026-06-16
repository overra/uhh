import { createStylexBunPlugin } from "@stylexjs/unplugin/bun";

export default createStylexBunPlugin({
  dev: process.env.NODE_ENV !== "production",
  useCSSLayers: true,
  bunDevCssOutput: "./.stylex/stylex.css",
});
