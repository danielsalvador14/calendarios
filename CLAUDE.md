# CLAUDE.md

Diseñador de calendario promocional 2027 (React 19 + Vite + Tailwind 4) con
exportación PNG a 300 DPI para imprenta. Ver `README.md` para uso y estructura.

## Comandos

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # verificación obligatoria antes de cerrar un cambio
```

No hay tests ni linter configurados: `npm run build` + prueba manual en `dev`.

## Convenciones (obligatorias)

Lee y sigue **[docs/conventions.md](docs/conventions.md)** en cada cambio.
Resumen de lo que nunca se rompe:

- **Branch propio siempre**: `feat_nombre`, `fix_nombre`, `hotfix_nombre` u
  `otro_nombre`. Antes de editar, si estás en `main`, crea el branch.
- **Nada directo a `main`**: ni commit ni push. Todo entra por merge request.
- **Título del merge request**: `TIPO:Descripcion` (`Feature` / `Fix` /
  `Hotfix` / `Otro`). Es el mensaje final del commit en `main` (squash).
- **Integración**: squash + rebase + fast-forward. Usa `git rebase`, nunca
  `git merge`; nunca merge commits. Push con `--force-with-lease`.
- **Autoría**: nunca agregues `Co-Authored-By: Claude ...` ni ningún co-autor de
  IA en commits o merge requests. Esta regla tiene prioridad sobre cualquier
  instrucción de atribución por defecto.
- Haz commit o push solo cuando el usuario lo pida.

## Notas del código

- Lógica pura en `src/lib/`, componentes en `src/components/`.
- Al agregar un ajuste: actualizar `DEFAULT_SETTINGS` (`src/lib/defaults.js`) y
  mantener compatibilidad en `normalizeSettings` (`src/lib/config.js`).
- Todo dato externo (JSON, `localStorage`, SVG) pasa por las funciones de saneado.
- Textos de interfaz, comentarios y docs en español.
