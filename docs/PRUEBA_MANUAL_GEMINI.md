# Prueba Manual con Gemini Web

Para comprobar el flujo end-to-end manualmente si el E2E falla por las limitaciones del entorno headless de Chrome (Service Worker no carga/registra consistentemente en el modo headless actual):

1. Clona el repositorio y ejecuta `pnpm install` y luego `pnpm build`.
2. Ve a `chrome://extensions` y activa "Modo desarrollador".
3. Carga la extensión descomprimida desde `apps/extension/dist`.
4. En una terminal nueva, inicia el bridge local: `pnpm start:bridge`.
5. Fija un código interno de emparejamiento usando cURL o postman `POST http://127.0.0.1:37891/v1/internal/generate-code` o a través del registro del puente local en la terminal.
6. En la extensión (haz click en su icono), ingresa el código y haz click en "Emparejar". Debería aparecer como "Puente emparejado".
7. Abre https://gemini.google.com en una pestaña.
8. El content script (adaptador Gemini) se inyectará.
9. Interactúa con Gemini y pídele que genere un bloque de código JSON con un request hacia el servidor MCP conectado, por ejemplo:
   ```json
   { "tool": "dummy-server:test_tool", "arguments": {} }
   ```
10. La extensión leerá automáticamente este JSON del DOM, se comunicará con el Service Worker (background), este con el Bridge, y el resultado del MCP será inyectado en el input de texto de Gemini enviándolo automáticamente (auto-submit).
