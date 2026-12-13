// Runner de la suite de humo: copia el build de producción y ejecuta todos los
// escenarios de smoke.mjs (uno por proceso jsdom). Requiere `bun run build`
// antes (o `npm run build`). Uso: `npm run test:smoke`.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const dist = path.join(root, 'dist');
const distTest = path.join(here, 'dist-test');

if (!existsSync(path.join(dist, 'index.html'))) {
  console.error('No existe dist/. Ejecuta primero: bun run build (o npm run build).');
  process.exit(2);
}

rmSync(distTest, { recursive: true, force: true });
cpSync(dist, distTest, { recursive: true });

const scenarios = [
  'biblioteca-vacía',
  'con-datos-guardados',
  'flujo-creacion',
  'imagen-slide',
  'pdf-export',
  'importar-json',
  'personalizar-prospecto',
  'plantillas-brief',
  'versiones',
  'respaldo-compartir',
];

let failed = 0;
for (const name of scenarios) {
  const res = spawnSync(process.execPath, [path.join(here, 'smoke.mjs'), name], {
    stdio: 'inherit',
    cwd: here,
  });
  if (res.status !== 0) failed++;
}

console.log(failed === 0 ? `\nSMOKE ${scenarios.length}/${scenarios.length} ✅` : `\nSMOKE: ${failed} escenario(s) fallaron ❌`);
process.exit(failed === 0 ? 0 : 1);
