/** @type {import("prettier").Config} */
const config = {
  semi: true,
  singleQuote: false,
  trailingComma: "all",
  plugins: ["@tsrx/prettier-plugin"],
  overrides: [
    {
      files: "*.tsrx",
      options: {
        parser: "tsrx",
      },
    },
  ],
};

export default config;
