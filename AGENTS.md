# Guía para Agentes de IA

Este archivo contiene reglas sobre el estilo y convenciones del código.

- El repositorio utiliza **pnpm workspaces**.
- El bridge usa **Hono** para API HTTP local.
- Las UI de la extensión utilizan **React**.
- El proyecto impone políticas estrictas de seguridad (ver `docs/SEGURIDAD.md`).
- Todas las pruebas deben pasar antes de un PR. No se permiten mockeos absolutos a menos que sea en E2E para recursos que no se pueden levantar localmente.

## Estrategia Git

La rama `main` es la única permanente. Todo el trabajo debe hacerse en una rama temporal semántica partiendo de `main`, siguiendo el formato: `<tipo>/<descripción>` (ej. `feat/nueva-funcion`, `fix/error-login`, `chore/actualizar-deps`).

**Nunca** utilices:

- Nombres de ramas generados automáticamente (`temp-submission-*`, `jules/*`, `jules-*`).
- Ramas permanentes alternativas como `develop`, `staging` o `release`.

Se deben utilizar **Conventional Commits** y no hacer _merge_ directamente; siempre debe haber un PR (Pull Request) listo para revisión humana.
