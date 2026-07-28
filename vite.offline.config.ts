import tailwindcss from "@tailwindcss/postcss";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { defineConfig } from "vite";

const indexHtml = `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="正面对决 S1 离线卡牌查询与组牌工具">
    <link rel="icon" href="./favicon.svg">
    <link rel="stylesheet" href="./assets/app.css">
    <title>正面对决 S1 卡查与组牌</title>
  </head>
  <body>
    <div id="root"></div>
    <script src="./assets/app.js"></script>
  </body>
</html>
`;

export default defineConfig({
  base: "./",
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
  plugins: [
    react(),
    {
      name: "offline-index",
      generateBundle() {
        this.emitFile({
          type: "asset",
          fileName: "index.html",
          source: indexHtml,
        });
      },
    },
  ],
  css: {
    postcss: {
      plugins: [tailwindcss()],
    },
  },
  build: {
    outDir: "dist-offline",
    emptyOutDir: true,
    lib: {
      entry: resolve(__dirname, "static/main.tsx"),
      name: "ZmdjS1Offline",
      formats: ["iife"],
      fileName: () => "assets/app.js",
      cssFileName: "app",
    },
    rollupOptions: {
      output: {
        assetFileNames: "assets/[name][extname]",
      },
    },
  },
});
