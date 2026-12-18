// Genera y firma catalogo.json a partir de las fichas y de los releases de cada módulo.
// Uso: npm run generar
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import {
  clavePrivada,
  publicaEnBase64,
  entradaDePaquete,
  construirCatalogo,
  serializarCatalogo,
  firmarCatalogo,
  verificarCatalogo,
} from '@argos/sdk';
import { ARCHIVO, FIRMA, PUBLICA, descargar, fichas, token } from './comun.mjs';

const require = createRequire(import.meta.url);
const semver = require('semver');

const privada = clavePrivada();
if (publicaEnBase64(privada) !== PUBLICA)
  throw new Error('La clave privada no corresponde a claves/editor.pub');

const cabeceras = { accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28' };
const t = token();
if (t) cabeceras.authorization = `Bearer ${t}`;

const modulos = [];
for (const ficha of fichas()) {
  const releases = JSON.parse(
    (await descargar(`https://api.github.com/repos/${ficha.repository}/releases?per_page=100`, { headers: cabeceras })).toString(),
  );
  const versiones = [];
  let info;
  for (const release of releases) {
    if (release.draft || (release.prerelease && ficha.channel === 'estable')) continue;
    for (const asset of release.assets.filter((a) => a.name.endsWith('.argos'))) {
      const bytes = await descargar(asset.browser_download_url);
      const { modulo, version } = entradaDePaquete(bytes, asset.browser_download_url, PUBLICA);
      if (modulo.id !== ficha.id) throw new Error(`${asset.name} contiene ${modulo.id}, no ${ficha.id}`);
      if (release.tag_name !== 'v' + version.version)
        throw new Error(`${asset.name} es la versión ${version.version} pero está en el release ${release.tag_name}`);
      versiones.push(version);
      if (!info || semver.gt(version.version, info.version)) info = { ...modulo, version: version.version };
      console.log(`  ${ficha.id} ${version.version} ${version.arch}`);
    }
  }
  if (!versiones.length) {
    console.warn(`  ${ficha.id}: sin paquetes publicados, no entra en el catálogo`);
    continue;
  }
  versiones.sort((a, b) => semver.rcompare(a.version, b.version) || a.arch.localeCompare(b.arch));
  modulos.push({
    id: info.id,
    title: info.title,
    description: info.description,
    icon: info.icon,
    repository: `https://github.com/${ficha.repository}`,
    versions: versiones,
  });
}

const anterior = existsSync(ARCHIVO) ? JSON.parse(readFileSync(ARCHIVO, 'utf8')) : null;
const bytes = serializarCatalogo(construirCatalogo(modulos, anterior));
const firma = firmarCatalogo(bytes, privada);
verificarCatalogo(bytes, firma, PUBLICA);
writeFileSync(ARCHIVO, bytes);
writeFileSync(FIRMA, firma + '\n');
console.log(`catalogo.json seq ${JSON.parse(bytes).seq} con ${modulos.length} módulos, firmado`);
