import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { vite as aitDevtools } from '@apps-in-toss/devtools/unplugin'

// 원스토어 웹게임용 빌드(VITE_PLATFORM=one): 첫 화면에서 원스토어 H5 SDK를 불러와요.
const ONE = process.env.VITE_PLATFORM === 'one'
const oneStoreSdk = (): Plugin => ({
  name: 'onestore-h5-sdk',
  transformIndexHtml(html) {
    if (!ONE) return html
    const tag = `<script type="module">
import { createSDK } from "https://h5sdk.onestore.net/lib/v1.2.0/onestore-h5-sdk.min.js";
const sdk = createSDK();
window.__oneSdk = sdk;
sdk.on("pause", () => window.dispatchEvent(new Event("one-pause")));
sdk.on("resume", () => window.dispatchEvent(new Event("one-resume")));
sdk.on("exit", () => window.dispatchEvent(new Event("one-exit")));
sdk.onBackPressed(() => {
  const v = history.state && history.state.v;
  if (v && v.name && v.name !== "home") { history.back(); return true; }
  return false;
});
sdk.initializeAsync().then((info) => {
  if (info && info.err) return;
  sdk.setLoadingProgress(100);
  sdk.startGameAsync().catch(() => {});
}).catch(() => {});
</script>`
    return html.replace('</head>', `${tag}\n</head>`)
  },
})

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react(), aitDevtools(), oneStoreSdk()],
  build: ONE ? { outDir: 'dist-one' } : undefined,
})
