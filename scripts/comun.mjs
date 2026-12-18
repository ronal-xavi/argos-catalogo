import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

export const RAIZ = new URL('..', import.meta.url).pathname;
export const ARCHIVO = new URL('../catalogo.json', import.meta.url).pathname;
export const FIRMA = new URL('../catalogo.json.sig', import.meta.url).pathname;
/** Copia de referencia. Core no la descarga: lleva la clave embebida en su binario. */
export const PUBLICA = readFileSync(new URL('../claves/editor.pub', import.meta.url), 'utf8').trim();

/** Fichas de modulos/*.json, editadas a mano. */
export function fichas() {
  const carpeta = new URL('../modulos/', import.meta.url);
  return readdirSync(carpeta)
    .filter((n) => n.endsWith('.json'))
    .sort()
    .map((n) => {
      const ficha = JSON.parse(readFileSync(new URL(n, carpeta), 'utf8'));
      if (n !== ficha.id + '.json') throw new Error(`${n} debe llamarse ${ficha.id}.json`);
      if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(ficha.repository))
        throw new Error(`${n}: repository debe tener la forma usuario/repositorio`);
      if (!['estable', 'pruebas'].includes(ficha.channel ?? 'estable'))
        throw new Error(`${n}: channel debe ser estable o pruebas`);
      return { channel: 'estable', ...ficha };
    });
}

/** Token de GitHub para la API: GITHUB_TOKEN, GH_TOKEN o la sesión de gh. Sin token también funciona, con menos cuota. */
export function token() {
  if (process.env.GITHUB_TOKEN || process.env.GH_TOKEN) return process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  try {
    return execFileSync('gh', ['auth', 'token'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return undefined;
  }
}

export async function descargar(url, opciones = {}) {
  const r = await fetch(url, opciones);
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}
