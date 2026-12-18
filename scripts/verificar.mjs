// Comprueba la firma y el formato de catalogo.json. Con --paquetes descarga cada
// paquete y comprueba su huella, su tamaño y su firma.
import { readFileSync } from 'node:fs';
import { sha256, verificarCatalogo, verificarPaquete } from '@argos/sdk';
import { ARCHIVO, FIRMA, PUBLICA, descargar } from './comun.mjs';

const catalogo = verificarCatalogo(readFileSync(ARCHIVO), readFileSync(FIRMA, 'utf8').trim(), PUBLICA);
const vence = new Date(catalogo.expires);
const dias = Math.floor((vence - Date.now()) / 86_400_000);
console.log(`Firma correcta. seq ${catalogo.seq}, ${catalogo.modules.length} módulos, vence en ${dias} días`);
if (dias < 0) {
  console.error('El catálogo caducó: ejecuta npm run generar');
  process.exitCode = 1;
}

if (process.argv.includes('--paquetes')) {
  for (const m of catalogo.modules) {
    for (const v of m.versions) {
      const bytes = await descargar(v.url);
      if (bytes.length !== v.size || sha256(bytes) !== v.sha256)
        throw new Error(`${m.id} ${v.version}: el paquete no coincide con el catálogo`);
      verificarPaquete(bytes, PUBLICA);
      console.log(`  ${m.id} ${v.version} ${v.arch}: correcto`);
    }
  }
}
