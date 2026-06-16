import type { ReactDoctorConfig } from "react-doctor";

/**
 * React Doctor config — https://react.doctor/docs/configuration/config-files
 *
 * TanStack build output (.output/) and StyleX side-effect modules (*.stylex.ts)
 * produce false positives in dead-code analysis; TSRX (.tsrx) imports are not
 * always followed by deslop.
 */
const config: ReactDoctorConfig = {
  ignore: {
    files: [".output/**", "dist/**", "out/**", "**/routeTree.gen.ts"],
    overrides: [
      {
        files: ["**/*.stylex.ts", "src/tsrx-preload.ts"],
        rules: ["deslop/unused-file"],
      },
    ],
  },
  rules: {
    // Static analysis misses @base-ui/react (used from .tsrx) and react-doctor (CLI).
    "deslop/unused-dependency": "off",
    "deslop/unused-dev-dependency": "off",
  },
};

export default config;
