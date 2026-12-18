// Vuelve a firmar catalogo.json sin regenerarlo. Úsalo solo si lo editaste a mano.
import { readFileSync, writeFileSync } from 'node:fs';
import { clavePrivada, exigirEsquema, firmarCatalogo, publicaEnBase64, verificarCatalogo } from '@argos/sdk';
import { ARCHIVO, FIRMA, PUBLICA } from './comun.mjs';

const privada = clavePrivada();
if (publicaEnBase64(privada) !== PUBLICA)
  throw new Error('La clave privada no corresponde a claves/editor.pub');
const bytes = readFileSync(ARCHIVO);
exigirEsquema('catalogo', JSON.parse(bytes.toString('utf8')));
const firma = firmarCatalogo(bytes, privada);
verificarCatalogo(bytes, firma, PUBLICA);
writeFileSync(FIRMA, firma + '\n');
console.log('catalogo.json firmado');
