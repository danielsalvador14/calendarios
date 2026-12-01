# Convenciones del proyecto

Estas reglas aplican a **todo cambio**, sin excepción. Si una regla estorba,
se discute y se cambia aquí primero; no se ignora en silencio.

## 1. Branches

- Todo trabajo empieza en su propio branch, creado desde `main` actualizado.
- Nombre: `<prefijo>_<descripcion-corta>` en minúsculas y con guiones.

  | Prefijo   | Uso                                   | Ejemplo                    |
  |-----------|---------------------------------------|----------------------------|
  | `feat_`   | Funcionalidad nueva                   | `feat_exportar-pdf`        |
  | `fix_`    | Corrección de un error                | `fix_feriados-duplicados`  |
  | `hotfix_` | Corrección urgente de algo publicado  | `hotfix_export-dpi`        |
  | `otro_`   | Docs, configuración, refactor, chores | `otro_claude-md`           |

- Un branch = un tema. Si aparece trabajo no relacionado, va en otro branch.

## 2. `main` está protegido

- **Nunca** se hace commit ni push directo a `main`.
- Todo llega a `main` a través de un merge request (pull request) desde un branch.

## 3. Título del merge request

Formato: `TIPO:Descripcion` — sin espacio después de los dos puntos.

```
Feature:Enforce the branch and title conventions
Fix:Corrige feriados duplicados al cargar configuración
```

- `TIPO` es uno de: `Feature` · `Fix` · `Hotfix` · `Otro`
  (corresponde al prefijo del branch: `feat_` → `Feature`, etc.).
- La descripción va en imperativo, empieza con mayúscula y no termina en punto.
- Como el proyecto **siempre hace squash**, este título **es** el mensaje del
  commit en `main` y la línea que citan las notas de versión. Escríbelo pensando
  en eso.

## 4. Integración

- Estrategia única: **squash + rebase + fast-forward**. `main` queda lineal,
  un commit por merge request.
- **Nunca** un merge commit. El repositorio en GitHub solo permite *Squash and
  merge* (merge commit y rebase merge están desactivados).
- Para traer cambios de `main` a un branch se usa `git rebase`, **nunca** `git merge`:

  ```bash
  git fetch origin
  git rebase origin/main
  git push --force-with-lease   # nunca --force a secas
  ```

- **Al integrar a `main` se borra el branch**, en el remoto y en local. El
  repositorio tiene activado *Automatically delete head branches*, así que GitHub
  borra el remoto al integrar el merge request; si no ocurrió, se borra a mano:

  ```bash
  git push origin --delete <branch>
  git branch -D <branch>        # -D: tras un squash git no lo ve como integrado
  git fetch --prune
  ```

## 5. Commits y autoría

- Los commits los firma **únicamente el usuario**.
- **Nunca** se agrega el trailer `Co-Authored-By: Claude ...` ni ningún
  co-autor de IA, ni en commits ni en descripciones de merge request.
- Los commits dentro del branch pueden ser libres (se aplastan al integrar),
  pero deben ser descriptivos.
- No se commitean secretos, `.env`, `node_modules/` ni `dist/`.

## 6. Código

- Idioma: interfaz, comentarios y documentación en **español**.
- Stack: React 19 + Vite + Tailwind 4, TypeScript en modo estricto (`.ts` / `.tsx`).
  Los tipos del dominio viven en `src/lib/types.ts`. Prohibido `any`, `@ts-ignore`
  y `@ts-expect-error`: si el compilador se queja, se corrige el tipo o el código.
- Lógica pura (medidas, colores, fechas, saneado) en `src/lib/`; componentes en
  `src/components/`. Los controles reutilizables viven en `src/components/ui.tsx`.
- Todo dato que entra desde fuera (`.json` de configuración, `localStorage`,
  SVG subidos) se valida y sanea (`normalizeSettings`, `sanitizeSvg`, etc.)
  antes de usarse.
- Si se agrega o cambia un ajuste: actualizar `DEFAULT_SETTINGS` y asegurar que
  `normalizeSettings` siga cargando archivos de versiones anteriores. Si el
  formato cambia de forma incompatible, subir `CONFIG_VERSION`.
- Las medidas de impresión se razonan en cm/mm; la exportación debe mantenerse
  a 360 DPI o un múltiplo (720, 1440).

## 7. Antes de abrir el merge request

- [ ] El branch sigue el formato de nombre y está rebaseado sobre `main`.
- [ ] `npm run build` termina sin errores (incluye el chequeo de tipos `tsc`).
- [ ] El cambio se probó en `npm run dev` (incluida la exportación PNG si se tocó
      la hoja, el banner o el calendario).
- [ ] `README.md` actualizado si cambió el uso, las especificaciones o la estructura.
- [ ] "Mapa del código" de `CLAUDE.md` actualizado si cambió el flujo, las
      secciones del panel o dónde vive alguna lógica.
- [ ] Título con formato `TIPO:Descripcion`.
- [ ] Sin trailers de co-autoría de IA.
