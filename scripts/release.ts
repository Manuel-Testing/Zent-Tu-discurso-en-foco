/**
 * Release de Zent (v1.6.7): sincroniza la versión en todos los sitios que la
 * mencionan, con patrones ANCLADOS por archivo — jamás sustitución ciega,
 * porque el historial del README y las secciones del ROADMAP mencionan
 * versiones antiguas que deben conservarse.
 *
 * Uso:  tsx scripts/release.ts 1.6.7 [--dry-run]
 *
 * El service worker NO se toca: su CACHE_VERSION se estampa sola en cada
 * build (plugin `stamp-sw-version` de vite.config.ts).
 */

import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const newVersion = args.find((a) => /^\d+\.\d+\.\d+$/.test(a));

if (!newVersion) {
  console.error('Uso: tsx scripts/release.ts <X.Y.Z> [--dry-run]');
  process.exit(1);
}

const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
const oldVersion: string = pkg.version;
if (oldVersion === newVersion) {
  console.error(`La versión ya es ${newVersion}.`);
  process.exit(1);
}

const vOld = `v${oldVersion}`;
const vNew = `v${newVersion}`;

/** Sustituye `old` por `new` solo donde el patrón ancla lo exige. */
function patch(file: string, edits: Array<{ re: RegExp; to: string; label: string }>): void {
  const abs = path.join(root, file);
  let text = readFileSync(abs, 'utf8');
  for (const { re, to, label } of edits) {
    if (!re.test(text)) {
      console.error(`✗ ${file}: patrón no encontrado — ${label}`);
      process.exit(1);
    }
    text = text.replace(re, to);
  }
  if (!dryRun) writeFileSync(abs, text);
  console.log(`${dryRun ? '(dry-run) ' : ''}✓ ${file} — ${edits.length} cambio(s)`);
}

patch('package.json', [
  {
    re: new RegExp(`"version": "${oldVersion.replace(/\./g, '\\.')}"`),
    to: `"version": "${newVersion}"`,
    label: 'campo version',
  },
]);

patch('src/components/Sidebar.tsx', [
  {
    re: new RegExp(`const APP_VERSION = '${vOld}';`),
    to: `const APP_VERSION = '${vNew}';`,
    label: 'APP_VERSION',
  },
]);

patch('README.md', [
  {
    re: new RegExp(`(#[^\\n]*\\()\`${vOld}\`(\\))`),
    to: `$1\`${vNew}\`$2`,
    label: 'cabecera',
  },
  {
    re: new RegExp(`Versión ${vOld} y scripts`),
    to: `Versión ${vNew} y scripts`,
    label: 'árbol (package.json)',
  },
  {
    re: new RegExp(`v1\\.0\\.0 → ${vOld}`),
    to: `v1.0.0 → ${vNew}`,
    label: 'árbol (ROADMAP)',
  },
]);

patch('ROADMAP.md', [
  {
    re: new RegExp(`versión estable actual \\(\`${vOld}\`\\)`),
    to: `versión estable actual (\`${vNew}\`)`,
    label: 'intro',
  },
  {
    // La sección que era «la actual» deja de serlo.
    re: /\*\(Completado — versión actual\)\*/g,
    to: '*(Completado)*',
    label: 'marca de versión actual',
  },
]);

patch('AGENTS.md', [
  {
    re: new RegExp(`\\*\\*Versión actual:\\*\\* \`${vOld}\``),
    to: `**Versión actual:** \`${vNew}\``,
    label: 'cabecera',
  },
  {
    re: new RegExp(`Versión semántica \\(${oldVersion.replace(/\./g, '\\.')}\\)`),
    to: `Versión semántica (${newVersion})`,
    label: 'árbol',
  },
]);

if (!dryRun) {
  console.log('→ Sincronizando package-lock.json…');
  execSync('npm install --package-lock-only --legacy-peer-deps', { cwd: root, stdio: 'inherit' });
}

console.log(`
${dryRun ? '[DRY-RUN] ' : ''}Versión ${vOld} → ${vNew} sincronizada.

Checklist manual (contenido, no mecánico):
  1. Añade la fila del historial en README.md (tabla de versiones).
  2. Añade la sección de ${vNew} en ROADMAP.md con «*(Completado — versión actual)*».
  3. Verifica:  grep -rn "${vOld}" README.md ROADMAP.md AGENTS.md package.json src/
     (solo deben quedar menciones históricas).
`);
