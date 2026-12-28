import { fileURLToPath } from 'node:url';
export default {
  root: fileURLToPath(new URL('../..', import.meta.url)),
  server: { port: 5199, strictPort: true },
  logLevel: 'warn',
};
