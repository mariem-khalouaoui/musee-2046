// Construit dist/ : ESM, CommonJS et un fichier « script » (variable globale LithaLoader).
import { build } from "esbuild";
const common = { entryPoints: ["src/index.js"], bundle: true, minify: true, legalComments: "none", target: "es2020", sourcemap: false };
await build({ ...common, format: "esm", outfile: "dist/litha-loader.esm.js" });
await build({ ...common, format: "cjs", outfile: "dist/litha-loader.cjs" });
await build({ ...common, format: "iife", globalName: "LithaEspresso", outfile: "dist/litha-loader.min.js" });
console.log("dist/ construit");
