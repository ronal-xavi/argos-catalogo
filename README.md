# Catálogo de módulos de Argos

Argos Core descarga [`catalogo.json`](catalogo.json) y [`catalogo.json.sig`](catalogo.json.sig) desde este repositorio para mostrar los módulos en **Extensiones**. Al instalar uno, descarga solo el `.argos` de esa versión desde el release del módulo y comprueba su huella y su firma.

```
https://raw.githubusercontent.com/ronal-xavi/argos-catalogo/main/catalogo.json
https://raw.githubusercontent.com/ronal-xavi/argos-catalogo/main/catalogo.json.sig
```

| Ruta | Contenido |
| --- | --- |
| `modulos/<id>.json` | Ficha de cada módulo: repositorio y canal. Se edita a mano |
| `catalogo.json` | Catálogo generado. No se edita a mano |
| `catalogo.json.sig` | Firma Ed25519 de `catalogo.json` |
| `claves/editor.pub` | Copia de referencia de la clave pública. Core usa la que lleva embebida |
| `scripts/` | `generar`, `firmar` y `verificar` |

## Añadir un módulo

1. Publica el módulo: un release `vX.Y.Z` con su `.argos` adjunto.
2. Crea `modulos/<id>.json`:

   ```json
   { "id": "argos.notas", "repository": "ronal-xavi/argos-modulo-notas", "channel": "estable" }
   ```

3. Regenera y publica:

   ```sh
   npm install
   npm run generar
   npm run verificar:paquetes
   git add -A && git commit -m "Catálogo: argos.notas 1.0.0" && git push
   ```

`npm run generar` consulta los releases de cada ficha, verifica cada paquete con la clave del editor, sube `seq` en uno y firma el resultado con `~/.config/argos-sdk/editor.pem`. El canal `estable` ignora los pre-releases; `pruebas` los incluye.

## Caducidad

Cada catálogo vence a los 180 días. Core sigue usando los módulos instalados con un catálogo caducado, pero no instala ni actualiza desde él. `npm run verificar` muestra los días que quedan. Para renovarlo basta con `npm run generar`.

Core rechaza un catálogo con un `seq` menor que el último que aceptó. No reviertas este repositorio a un catálogo anterior: genera uno nuevo.
