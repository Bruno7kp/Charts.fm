import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue2';
import { build, defineConfig } from 'vite';

const root = fileURLToPath(new URL('.', import.meta.url));

// Navegadores que já abriam o build anterior. O padrão do Vite 7 deixaria de fora, por exemplo, o Safari 15.
const target = ['es2018', 'chrome64', 'edge79', 'firefox67', 'safari11.1'];

// Fora do cache offline: mapas de código e ícones que só o sistema ou a aba usam.
const notPrecached = /\.map$|^img\/icons\/|^favicon\.ico$|^service-worker\.js$/;

function precacheManifest(outDir) {
  return readdirSync(outDir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name))
    .map((file) => ({ file, path: file.slice(outDir.length + 1).replaceAll('\\', '/') }))
    .filter(({ path }) => !notPrecached.test(path))
    .sort((a, b) => a.path.localeCompare(b.path))
    .map(({ file, path }) => ({
      url: `/${path}`,
      // Em assets/ o nome já traz o hash do conteúdo.
      revision: path.startsWith('assets/')
        ? null
        : createHash('md5').update(readFileSync(file)).digest('hex'),
    }));
}

// O nome /service-worker.js e o prefixo do cache (src/service-worker.js) são os mesmos do build com Vue CLI:
// é por eles que o navegador de quem já visitou o site encontra a versão nova e apaga a antiga.
function serviceWorker() {
  let outDir;
  return {
    name: 'service-worker',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    writeBundle: {
      order: 'post',
      sequential: true,
      async handler() {
        await build({
          configFile: false,
          envFile: false,
          publicDir: false,
          logLevel: 'warn',
          root,
          define: {
            'process.env.NODE_ENV': '"production"',
            'self.__WB_MANIFEST': JSON.stringify(precacheManifest(outDir)),
          },
          build: {
            target,
            outDir,
            emptyOutDir: false,
            sourcemap: true,
            modulePreload: false,
            rollupOptions: {
              input: resolve(root, 'src/service-worker.js'),
              output: { format: 'iife', entryFileNames: 'service-worker.js' },
            },
          },
        });
      },
    },
  };
}

export default defineConfig({
  root,
  plugins: [vue(), serviceWorker()],
  // Mantém o nome da variável do Vue CLI, para o .env e o painel da Netlify valerem sem mudança.
  envPrefix: 'VUE_APP_',
  resolve: {
    alias: [
      { find: /^@\//, replacement: `${resolve(root, 'src')}/` },
      // Uma cópia só do Vue: sem isto, as bibliotecas em CommonJS recebem outra.
      { find: /^vue$/, replacement: 'vue/dist/vue.runtime.esm.js' },
    ],
    // Sem o "jsnext:main" do padrão do Vite: ele separa o moment do moment-timezone em duas cópias.
    mainFields: ['browser', 'module'],
  },
  build: {
    target,
    sourcemap: true,
    chunkSizeWarningLimit: 2000,
    commonjsOptions: {
      // vue-class-component e vue-notification fazem require('vue') e esperam o próprio Vue, não o namespace.
      requireReturnsDefault: (id) => (id.includes('/vue/dist/vue.runtime.esm.js') ? 'preferred' : false),
    },
  },
  server: { port: 8080 },
});
