import { copyFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const resolve = createRequire(import.meta.url).resolve;
copyFileSync(resolve('@jitl/quickjs-wasmfile-release-sync/wasm'), 'public/quickjs-0.32.0.wasm');
