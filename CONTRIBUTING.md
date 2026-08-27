# Guía de Contribución para MCP Web Bridge

## Flujo de Trabajo de Git

El proyecto utiliza un flujo de trabajo simplificado basado en `main`.

1. **`main` es la única rama permanente.** No utilizamos ramas permanentes como `develop`, `staging` o `release`.
2. Todo el trabajo se debe realizar en **ramas temporales y descriptivas**.
3. Las ramas temporales deben crearse a partir de `main`.
4. El nombre de la rama debe seguir la convención semántica que se indica a continuación.
5. Los cambios se deben proponer a través de **Pull Requests (PR)** hacia `main`. No se permite el push directo a `main`.

### Nombres de las Ramas

Los nombres de las ramas deben seguir el formato `<tipo>/<descripción>`:

- `feat/<descripcion>` - Para nuevas funcionalidades.
- `fix/<descripcion>` - Para solución de errores.
- `chore/<descripcion>` - Para mantenimiento general, actualización de dependencias.
- `test/<descripcion>` - Para adición o corrección de pruebas.
- `docs/<descripcion>` - Para cambios exclusivos en la documentación.
- `refactor/<descripcion>` - Para cambios en el código que no añaden funcionalidades ni arreglan bugs.
- `perf/<descripcion>` - Para mejoras de rendimiento.
- `ci/<descripcion>` - Para cambios en la configuración de Integración Continua (CI).

**Ejemplos:**

- `feat/chatgpt-adapter`
- `fix/service-worker-reconnect`
- `chore/update-dependencies`

**Prohibido:** Nombres autogenerados como `temp-submission-*`, `jules/*`, `jules-*`, `random/*` o identificadores puramente numéricos.

### Conventional Commits

Los mensajes de los commits deben seguir el estándar [Conventional Commits](https://www.conventionalcommits.org/).

**Estructura:**

```
<tipo>(<ámbito opcional>): <descripción corta>
```

**Ejemplos:**

- `feat(extension): añadir confirmación de herramientas`
- `fix(e2e): probar service worker real en manifest v3`
- `chore(deps): actualizar toolchain compatible con node 24`

### Proceso de Fusión (Merge Strategy)

Se recomienda utilizar **Squash and merge** para los Pull Requests cuando tengan un tamaño pequeño o coherente. El objetivo es mantener un historial de `main` limpio y fácil de leer. Sin embargo, no se debe reescribir historia existente sin necesidad real.

## Desarrollo

- Requerimos **Node.js 24 LTS** y **pnpm 11**.
- Antes de crear un PR, ejecuta las validaciones completas:
  ```bash
  pnpm install --frozen-lockfile
  pnpm lint
  pnpm format:check
  pnpm typecheck
  pnpm test:unit
  pnpm test:integration
  pnpm build
  pnpm check:csp
  pnpm test:e2e
  ```
