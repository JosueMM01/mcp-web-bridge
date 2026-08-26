# Guía para Agentes de IA

Este archivo contiene reglas sobre el estilo y convenciones del código.

- El repositorio utiliza **pnpm workspaces**.
- El bridge usa **Hono** para API HTTP local.
- Las UI de la extensión utilizan **React**.
- El proyecto impone políticas estrictas de seguridad (ver `docs/SEGURIDAD.md`).
- Todas las pruebas deben pasar antes de un PR. No se permiten mockeos absolutos a menos que sea en E2E para recursos que no se pueden levantar localmente.
