// Smoke tests (tests/smoke): correr con `node tests/smoke/run.mjs` tras `bun run build`.
// Smoke test: arranca el bundle de producción dentro de jsdom y verifica
// que la app renderiza sin errores, tanto con biblioteca vacía como con datos.
import { JSDOM } from 'jsdom';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const DIST = path.join(import.meta.dirname, 'dist-test');
const html = readFileSync(path.join(DIST, 'index.html'), 'utf8');
const bundleName = readdirSync(path.join(DIST, 'assets')).find(
  (f) => f.startsWith('index-') && f.endsWith('.js')
);
if (!bundleName) throw new Error('No se encontró el bundle index-*.js');
const bundleUrl = `file://${path.join(DIST, 'assets', bundleName)}`;

function setupDom(seedStorage) {
  const dom = new JSDOM(html.replace(/<script[^>]*><\/script>/g, '').replace(/<link[^>]*>/g, ''), {
    url: 'http://localhost/',
    pretendToBeVisual: true,
    runScripts: 'outside-only',
  });
  const { window } = dom;

  window.matchMedia = () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  });
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  if (seedStorage) seedStorage(window.localStorage);

  globalThis.window = window;
  globalThis.document = window.document;
  Object.defineProperty(globalThis, 'navigator', { value: window.navigator, configurable: true });
  globalThis.localStorage = window.localStorage;
  globalThis.matchMedia = window.matchMedia;
  globalThis.ResizeObserver = window.ResizeObserver;
  globalThis.requestAnimationFrame = window.requestAnimationFrame?.bind(window) ?? ((cb) => setTimeout(cb, 16));
  globalThis.cancelAnimationFrame = window.cancelAnimationFrame?.bind(window) ?? clearTimeout;
  globalThis.HTMLIFrameElement = window.HTMLIFrameElement;
  globalThis.HTMLElement = window.HTMLElement;
  globalThis.HTMLInputElement = window.HTMLInputElement;
  globalThis.HTMLTextAreaElement = window.HTMLTextAreaElement;
  globalThis.HTMLSelectElement = window.HTMLSelectElement;
  globalThis.HTMLButtonElement = window.HTMLButtonElement;
  globalThis.HTMLAnchorElement = window.HTMLAnchorElement;
  globalThis.Element = window.Element;
  globalThis.Node = window.Node;
  globalThis.Text = window.Text;
  globalThis.Comment = window.Comment;
  globalThis.DocumentFragment = window.DocumentFragment;
  globalThis.MutationObserver = window.MutationObserver;
  globalThis.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  globalThis.DOMParser = window.DOMParser;
  globalThis.Image = window.Image;
  globalThis.FileReader = window.FileReader;
  globalThis.File = window.File;
  globalThis.Blob = window.Blob;
  globalThis.Event = window.Event;
  globalThis.EventTarget = window.EventTarget;
  globalThis.CustomEvent = window.CustomEvent;
  globalThis.MouseEvent = window.MouseEvent;
  globalThis.KeyboardEvent = window.KeyboardEvent;
  globalThis.InputEvent = window.InputEvent ?? window.Event;
  globalThis.FocusEvent = window.FocusEvent ?? window.Event;
  globalThis.PointerEvent = window.PointerEvent ?? window.MouseEvent;
  globalThis.WheelEvent = window.WheelEvent ?? window.MouseEvent;
  globalThis.TouchEvent = window.TouchEvent ?? window.Event;
  globalThis.getComputedStyle = window.getComputedStyle?.bind(window);
  globalThis.location = window.location;

  // Node fetch no soporta file:// (el polyfill de modulepreload lo usa): servir desde disco.
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url, opts) => {
    const u = String(url);
    if (u.startsWith('file://')) {
      try {
        const { readFile } = await import('node:fs/promises');
        const buf = await readFile(new URL(u).pathname);
        return new Response(buf, { status: 200 });
      } catch {
        return new Response('', { status: 404 });
      }
    }
    return origFetch ? origFetch(url, opts) : new Response('', { status: 404 });
  };

  return dom;
}

const errors = [];
process.on('uncaughtException', (e) => errors.push(`uncaught: ${e.message}`));
process.on('unhandledRejection', (e) => errors.push(`unhandled: ${e}`));

async function scenario(name, seedStorage, expectText) {
  errors.length = 0;
  const dom = setupDom(seedStorage);
  const t0 = Date.now();
  try {
    await import(`${bundleUrl}?s=${encodeURIComponent(name)}&t=${t0}`);
  } catch (e) {
    errors.push(`import: ${e.message}`);
  }
  await new Promise((r) => setTimeout(r, 600)); // deja correr render + lazy chunks
  const root = dom.window.document.getElementById('root');
  const len = root ? root.innerHTML.length : 0;
  const text = root ? root.textContent : '';
  const ok = len > 500 && errors.length === 0 && (!expectText || text.includes(expectText));
  console.log(
    `${ok ? '✅' : '❌'} ${name}: root=${len} chars` +
      (expectText ? `, contiene "${expectText}": ${text.includes(expectText)}` : '') +
      (errors.length ? `, ERRORES: ${JSON.stringify(errors)}` : '')
  );
  return ok;
}

const which = process.argv[2];

const seedWithRecords = (ls) => {
  ls.setItem(
    'decklatam_saved_decks_v1',
    JSON.stringify([
      {
        id: 'demo-1',
        createdAt: '2026-12-01T12:00:00.000Z',
        updatedAt: '2026-12-01T12:00:00.000Z',
        brief: {
          productName: 'Producto X',
          description: 'Desc',
          targetAudience: 'Empresas',
          tone: 'formal',
          painPoints: ['a'],
          features: ['b'],
          pricing: '20',
          objections: ['c'],
          differentiators: ['d'],
          cta: 'Agenda',
          hasLiveDemo: false,
          hasRealScreenshots: false,
          screenshotsDescription: '',
          allowTechnicalJargon: false,
        },
        deck: {
          presentation: {
            title: 'Deck X',
            product: 'Producto X',
            audience: 'Empresas',
            tone: 'formal',
            total_slides: 12,
            estimated_duration_min: 15,
          },
          slides: Array.from({ length: 12 }, (_, i) => ({
            order: i + 1,
            type: 'portada',
            title: `Slide ${i + 1}`,
            subtitle: 'sub',
            bullets: ['uno', 'dos'],
            presenter_notes: 'notas',
            visual_hint: 'hint',
            ...(i === 0
              ? {
                  image:
                    'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==',
                }
              : {}),
          })),
        },
      },
    ])
  );
};

const scenarios = {
  'biblioteca-vacía': {
    seed: (ls) => {
      ls.setItem('decklatam_theme_v1', 'light');
      ls.setItem('decklatam_training_guide_v1', JSON.stringify({ deleted: true }));
    },
    expectText: 'No tienes presentaciones guardadas',
  },
  'con-datos-guardados': {
    seed: (ls) => {
      ls.setItem('decklatam_theme_v1', 'light');
      seedWithRecords(ls);
    },
    expectText: 'Producto X',
  },
  'flujo-creacion': {
    seed: (ls) => {
      ls.setItem('decklatam_theme_v1', 'light');
      ls.setItem('decklatam_training_guide_v1', JSON.stringify({ deleted: true }));
    },
    interactive: true,
    steps: async (dom) => {
      const { window } = dom;
      const doc = window.document;
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const clickByText = (text) => {
        const btn = [...doc.querySelectorAll('button')].find((b) =>
          b.textContent.includes(text)
        );
        if (!btn) throw new Error(`Botón no encontrado: "${text}"`);
        btn.click();
      };
      const assertText = (text, when) => {
        if (!doc.getElementById('root').textContent.includes(text)) {
          throw new Error(`Falta "${text}" ${when}`);
        }
      };

      clickByText('Nueva presentación comercial');
      await wait(500);
      assertText('¿Cómo quieres empezar?', 'tras clic en Nueva presentación');

      clickByText('Rellenar el formulario');
      await wait(700);
      assertText('Brief Comercial B2B', 'tras elegir formulario');

      const nameInput = doc.querySelector('input[placeholder="Ej. Mi Producto"]');
      if (!nameInput) throw new Error('No se encontró el campo de nombre');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(nameInput, 'Producto Demo');
      nameInput.dispatchEvent(new window.Event('input', { bubbles: true }));
      await wait(300);

      clickByText('Crear presentación');
      await wait(700);
      assertText('Notas del presentador', 'tras crear la presentación');
      if (!doc.getElementById('root').textContent.includes('Producto Demo')) {
        throw new Error('El deck creado no muestra el nombre del producto');
      }
    },
  },
  'imagen-slide': {
    seed: (ls) => {
      ls.setItem('decklatam_theme_v1', 'light');
      seedWithRecords(ls);
    },
    interactive: true,
    steps: async (dom) => {
      const { window } = dom;
      const doc = window.document;
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));

      const card = [...doc.querySelectorAll('button')].find((b) =>
        b.textContent.includes('Producto X')
      );
      if (!card) throw new Error('No se encontró la tarjeta de la presentación');
      card.click();
      await wait(700);

      const root = doc.getElementById('root');
      if (!root.textContent.includes('Notas del presentador')) {
        throw new Error('El editor de slides no se abrió');
      }
      if (!root.innerHTML.includes('<img')) {
        throw new Error('La imagen de la slide no se renderiza');
      }
    },
  },
  'pdf-export': {
    seed: (ls) => {
      ls.setItem('decklatam_theme_v1', 'light');
      seedWithRecords(ls);
    },
    interactive: true,
    steps: async (dom) => {
      const { window } = dom;
      const doc = window.document;
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const clickByText = (text) => {
        const btn = [...doc.querySelectorAll('button')].find((b) =>
          b.textContent.includes(text)
        );
        if (!btn) throw new Error(`Botón no encontrado: "${text}"`);
        btn.click();
      };
      const assertText = (text, when) => {
        if (!doc.getElementById('root').textContent.includes(text)) {
          throw new Error(`Falta "${text}" ${when}`);
        }
      };

      clickByText('Exportar PDF');
      await wait(700);
      assertText('Exportar PDF — Producto X', 'al abrir la exportación');
      assertText('Página 12 / 12', 'con modo solo slides');

      clickByText('Slides + notas');
      await wait(300);
      assertText('Página 24 / 24', 'con modo slides + notas');

      window.print = () => {};
      clickByText('Imprimir / Guardar PDF');
      await wait(200);

      clickByText('Cerrar');
      await wait(300);
      if (doc.getElementById('root').textContent.includes('Exportar PDF — Producto X')) {
        throw new Error('La vista de exportación no se cerró');
      }
    },
  },
  'importar-json': {
    seed: (ls) => {
      ls.setItem('decklatam_theme_v1', 'light');
      ls.setItem('decklatam_training_guide_v1', JSON.stringify({ deleted: true }));
    },
    interactive: true,
    steps: async (dom) => {
      const { window } = dom;
      const doc = window.document;
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const assertText = (text, when) => {
        if (!doc.getElementById('root').textContent.includes(text)) {
          throw new Error(`Falta "${text}" ${when}`);
        }
      };

      const importBtn = [...doc.querySelectorAll('button')].find((b) =>
        b.textContent.includes('Importar archivo')
      );
      if (!importBtn) throw new Error('No se encontró el botón de importar');
      importBtn.click();
      await wait(200);

      const input = doc.querySelector('input[aria-label="Importar archivo (.json o .md)"]');
      if (!input) throw new Error('No se encontró el input de importación');

      const payload = JSON.stringify({
        presentation: {
          title: 'Deck Importado QA',
          product: 'Producto Importado QA',
          audience: 'QA',
          tone: 'formal',
          total_slides: 1,
          estimated_duration_min: 15,
        },
        slides: [
          {
            order: 1,
            type: 'portada',
            title: 'Portada QA',
            subtitle: 'sub',
            bullets: ['uno'],
            presenter_notes: 'notas',
            visual_hint: 'hint',
          },
        ],
      });
      const file = new window.File([payload], 'deck.json', { type: 'application/json' });
      Object.defineProperty(input, 'files', { value: [file], configurable: true });
      input.dispatchEvent(new window.Event('change', { bubbles: true }));
      await wait(700);

      assertText('Producto Importado QA', 'tras importar el JSON');
      assertText('Notas del presentador', 'tras importar el JSON (editor)');
    },
  },
  'personalizar-prospecto': {
    seed: (ls) => {
      ls.setItem('decklatam_theme_v1', 'light');
      ls.setItem('decklatam_training_guide_v1', JSON.stringify({ deleted: true }));
      seedWithRecords(ls);
    },
    interactive: true,
    steps: async (dom) => {
      const { window } = dom;
      const doc = window.document;
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const clickByText = (text) => {
        const btn = [...doc.querySelectorAll('button')].find((b) =>
          b.textContent.includes(text)
        );
        if (!btn) throw new Error(`Botón no encontrado: "${text}"`);
        btn.click();
      };
      const assertText = (text, when) => {
        if (!doc.getElementById('root').textContent.includes(text)) {
          throw new Error(`Falta "${text}" ${when}`);
        }
      };
      const typeInto = (el, value) => {
        const setter = Object.getOwnPropertyDescriptor(
          window.HTMLInputElement.prototype,
          'value'
        ).set;
        setter.call(el, value);
        el.dispatchEvent(new window.Event('input', { bubbles: true }));
      };

      clickByText('Documentos guardados');
      await wait(400);
      assertText('Presentaciones guardadas', 'al abrir la biblioteca');

      const personalizar = [...doc.querySelectorAll('button')].find((b) =>
        (b.getAttribute('aria-label') || '').startsWith('Personalizar')
      );
      if (!personalizar) throw new Error('No se encontró el botón Personalizar');
      personalizar.click();
      await wait(300);
      assertText('Personalizar para prospecto', 'al abrir el modal');

      typeInto(doc.getElementById('prospecto-empresa'), 'Acme Corp');
      typeInto(doc.getElementById('prospecto-precio'), '1.200 USD');
      await wait(150);
      clickByText('Crear copia personalizada');
      await wait(500);
      assertText('Copia personalizada para Acme Corp creada.', 'tras personalizar (toast)');
      assertText('— Acme Corp', 'tras personalizar (título de la copia)');

      const input = doc.querySelector('input[aria-label="Importar archivo (.json o .md)"]');
      if (!input) throw new Error('No se encontró el input de importación');
      const md = [
        '# Guion Importado MD',
        'Producto: Producto MD QA | Audiencia: QA | Tono: formal | Duración estimada: 12 min',
        '',
        '## Slide 1: Portada MD',
        '**Subtítulo:** subt md',
        '',
        '- uno',
        '- dos',
        '',
        '**Notas del presentador:** notas md',
        '**Referencia visual:** hint md',
        '',
      ].join('\n');
      const file = new window.File([md], 'guion.md', { type: 'text/markdown' });
      Object.defineProperty(input, 'files', { value: [file], configurable: true });
      input.dispatchEvent(new window.Event('change', { bubbles: true }));
      await wait(700);
      assertText('Producto MD QA', 'tras importar el .md');
      assertText('Notas del presentador', 'tras importar el .md (editor)');
    },
  },
  'plantillas-brief': {
    seed: (ls) => {
      ls.setItem('decklatam_theme_v1', 'light');
      ls.setItem('decklatam_training_guide_v1', JSON.stringify({ deleted: true }));
      seedWithRecords(ls);
    },
    interactive: true,
    steps: async (dom) => {
      const { window } = dom;
      const doc = window.document;
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const clickByText = (text) => {
        const btn = [...doc.querySelectorAll('button')].find((b) =>
          b.textContent.includes(text)
        );
        if (!btn) throw new Error(`Botón no encontrado: "${text}"`);
        btn.click();
      };
      const assertText = (text, when) => {
        if (!doc.getElementById('root').textContent.includes(text)) {
          throw new Error(`Falta "${text}" ${when}`);
        }
      };

      clickByText('Documentos guardados');
      await wait(400);
      clickByText('Nueva presentación');
      await wait(500);
      assertText('¿Cómo quieres empezar?', 'al abrir el wizard');

      clickByText('Rellenar el formulario');
      await wait(500);
      assertText('Plantillas de industria:', 'en el brief');

      clickByText('Inmobiliaria / PropTech');
      await wait(200);
      assertText('¿Reemplazar el brief actual', 'al elegir la plantilla');
      clickByText('Aplicar plantilla');
      await wait(300);
      const values = [...doc.querySelectorAll('input, textarea')].map((el) => el.value).join(' | ');
      if (!values.includes('Interesados de portales sin seguimiento ordenado')) {
        throw new Error('Falta el contenido de la plantilla en el formulario tras aplicarla');
      }
      if (!values.includes('[NOMBRE DEL PRODUCTO]')) {
        throw new Error('Faltan los marcadores de la plantilla en el formulario');
      }
    },
  },
  'versiones': {
    seed: (ls) => {
      ls.setItem('decklatam_theme_v1', 'light');
      ls.setItem('decklatam_training_guide_v1', JSON.stringify({ deleted: true }));
      seedWithRecords(ls);
    },
    interactive: true,
    steps: async (dom) => {
      const { window } = dom;
      const doc = window.document;
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const clickByText = (text) => {
        const btn = [...doc.querySelectorAll('button')].find((b) =>
          b.textContent.includes(text)
        );
        if (!btn) throw new Error(`Botón no encontrado: "${text}"`);
        btn.click();
      };
      const assertText = (text, when) => {
        if (!doc.getElementById('root').textContent.includes(text)) {
          throw new Error(`Falta "${text}" ${when}`);
        }
      };
      const assertNoText = (text, when) => {
        if (doc.getElementById('root').textContent.includes(text)) {
          throw new Error(`No debía existir "${text}" ${when}`);
        }
      };
      const typeInto = (el, value) => {
        const proto =
          el.tagName === 'TEXTAREA'
            ? window.HTMLTextAreaElement.prototype
            : window.HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
        el.dispatchEvent(new window.Event('input', { bubbles: true }));
      };
      const openHistory = () => {
        const btn = [...doc.querySelectorAll('button')].find((b) =>
          (b.getAttribute('aria-label') || '').startsWith('Versiones')
        );
        if (!btn) throw new Error('No se encontró el botón Versiones');
        btn.click();
      };

      clickByText('Documentos guardados');
      await wait(400);

      openHistory();
      await wait(300);
      assertText('Historial de versiones', 'al abrir el historial');

      typeInto(doc.getElementById('checkpoint-label'), 'Base');
      clickByText('Guardar punto de control');
      await wait(300);
      assertText('Punto de control «Base» guardado.', 'tras guardar (toast)');
      assertText('Base', 'en la lista de puntos de control');

      typeInto(doc.getElementById('checkpoint-label'), 'Temporal');
      clickByText('Guardar punto de control');
      await wait(300);
      const deleteTemporal = [...doc.querySelectorAll('button')].find((b) =>
        (b.getAttribute('aria-label') || '') === 'Eliminar Temporal'
      );
      if (!deleteTemporal) throw new Error('No se encontró eliminar el punto "Temporal"');
      deleteTemporal.click();
      await wait(300);
      assertText('Punto de control eliminado.', 'tras eliminar (toast)');

      doc.querySelector('[role="dialog"] [aria-label="Cerrar"]').click();
      await wait(300);

      const card = [...doc.querySelectorAll('button')].find((b) =>
        b.textContent.includes('Producto X')
      );
      if (!card) throw new Error('No se encontró la tarjeta de la presentación');
      card.click();
      await wait(700);
      clickByText('Editar slide');
      await wait(400);
      const titleInput = [...doc.querySelectorAll('input, textarea')].find(
        (el) => el.value === 'Slide 1'
      );
      if (!titleInput) throw new Error('No se encontró el campo de título de la slide');
      typeInto(titleInput, 'Slide 1 EDITADO');
      clickByText('Guardar cambios');
      await wait(500);
      assertText('Slide 1 EDITADO', 'tras editar el título');

      clickByText('Documentos guardados');
      await wait(400);
      openHistory();
      await wait(300);
      const restoreBase = [...doc.querySelectorAll('button')].find(
        (b) => (b.getAttribute('aria-label') || '') === 'Restaurar Base'
      );
      if (!restoreBase) throw new Error('No se encontró el botón Restaurar del punto "Base"');
      restoreBase.click();
      await wait(500);
      assertText('Versión «Base» restaurada.', 'tras restaurar (toast)');
      assertText('Antes de restaurar', 'con el respaldo automático del estado previo');

      doc.querySelector('[role="dialog"] [aria-label="Cerrar"]').click();
      await wait(300);
      card.click();
      await wait(700);
      assertNoText('Slide 1 EDITADO', 'tras restaurar (el título volvió al original)');
      assertText('Notas del presentador', 'con el editor restaurado');
    },
  },
  'respaldo-compartir': {
    seed: (ls) => {
      ls.setItem('decklatam_theme_v1', 'light');
      ls.setItem('decklatam_training_guide_v1', JSON.stringify({ deleted: true }));
      seedWithRecords(ls);
    },
    interactive: true,
    steps: async (dom) => {
      const { window } = dom;
      const doc = window.document;
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const clickByText = (text) => {
        const btn = [...doc.querySelectorAll('button')].find((b) =>
          b.textContent.includes(text)
        );
        if (!btn) throw new Error(`Botón no encontrado: "${text}"`);
        btn.click();
      };
      const assertText = (text, when) => {
        if (!doc.getElementById('root').textContent.includes(text)) {
          throw new Error(`Falta "${text}" ${when}`);
        }
      };

      window.__blobs = [];
      const stubCreate = (blob) => {
        window.__blobs.push(blob);
        return `blob:fake-${window.__blobs.length}`;
      };
      for (const target of [window.URL, globalThis.URL]) {
        try {
          Object.defineProperty(target, 'createObjectURL', {
            configurable: true,
            writable: true,
            value: stubCreate,
          });
          Object.defineProperty(target, 'revokeObjectURL', {
            configurable: true,
            writable: true,
            value: () => {},
          });
        } catch {
          // el otro target quedará cubierto
        }
      }

      clickByText('Documentos guardados');
      await wait(400);

      clickByText('Respaldar todo');
      await wait(400);
      assertText('Respaldo descargado', 'tras respaldar (toast)');
      const backupText = await window.__blobs[window.__blobs.length - 1].text();
      if (!backupText.includes('"format": "zent-backup"')) {
        throw new Error('El respaldo no tiene la marca zent-backup');
      }
      if (!backupText.includes('Producto X') || !backupText.includes('"checkpoints"')) {
        throw new Error('El respaldo no contiene los decks o el historial');
      }

      clickByText('Compartir');
      await wait(400);
      assertText('HTML de solo lectura descargado', 'tras compartir (toast)');
      const htmlText = await window.__blobs[window.__blobs.length - 1].text();
      if (!htmlText.includes('<html lang="es">') || !htmlText.includes('Slide 1')) {
        throw new Error('El HTML compartido no tiene las slides');
      }
      if (htmlText.includes('presenter') || htmlText.includes('notas')) {
        throw new Error('El HTML compartido NO debe incluir notas del presentador');
      }

      const backupFile = JSON.stringify({
        format: 'zent-backup',
        version: 1,
        exportedAt: '2026-12-11T10:00:00.000Z',
        theme: 'light',
        decks: [
          {
            id: 'backup-qa-1',
            createdAt: '2026-12-10T10:00:00.000Z',
            updatedAt: '2026-12-10T10:00:00.000Z',
            brief: {
              productName: 'Producto Backup QA',
              description: 'd',
              targetAudience: 'a',
              tone: 'formal',
              painPoints: ['p'],
              features: ['f'],
              pricing: '1',
              objections: ['o'],
              differentiators: ['d'],
              cta: 'c',
              hasLiveDemo: false,
              hasRealScreenshots: false,
              screenshotsDescription: '',
              allowTechnicalJargon: false,
            },
            deck: {
              presentation: {
                title: 'Deck Backup QA',
                product: 'Producto Backup QA',
                audience: 'a',
                tone: 'formal',
                total_slides: 1,
                estimated_duration_min: 15,
              },
              slides: [
                {
                  order: 1,
                  type: 'portada',
                  title: 'Portada Backup',
                  subtitle: 's',
                  bullets: ['b'],
                  presenter_notes: 'n',
                  visual_hint: 'h',
                },
              ],
            },
          },
        ],
        checkpoints: {},
        guide: null,
      });
      const input = doc.querySelector('input[aria-label="Restaurar respaldo"]');
      if (!input) throw new Error('No se encontró el input de restaurar respaldo');
      const file = new window.File([backupFile], 'zent-respaldo.json', { type: 'application/json' });
      Object.defineProperty(input, 'files', { value: [file], configurable: true });
      input.dispatchEvent(new window.Event('change', { bubbles: true }));
      await wait(700);
      assertText('Respaldo restaurado', 'tras restaurar el respaldo (toast)');
      assertText('Producto Backup QA', 'con el deck del respaldo en la biblioteca');
    },
  },
};

const s = scenarios[which];
if (!s) {
  console.error(`Escenario desconocido: ${which}`);
  process.exit(2);
}

if (s.interactive) {
  errors.length = 0;
  const dom = setupDom(s.seed);
  try {
    await import(`${bundleUrl}?s=${encodeURIComponent(which)}&t=${Date.now()}`);
    await new Promise((r) => setTimeout(r, 600));
    await s.steps(dom);
  } catch (e) {
    errors.push(String(e.message || e));
  }
  const ok = errors.length === 0;
  console.log(
    `${ok ? '✅' : '❌'} ${which}: interacción completa` +
      (errors.length ? `, ERRORES: ${JSON.stringify(errors)}` : '')
  );
  console.log(ok ? `ESCENARIO ${which}: PASÓ` : `ESCENARIO ${which}: FALLÓ`);
  process.exit(ok ? 0 : 1);
}

const ok = await scenario(which, s.seed, s.expectText);
console.log(ok ? `ESCENARIO ${which}: PASÓ` : `ESCENARIO ${which}: FALLÓ`);
process.exit(ok ? 0 : 1);
