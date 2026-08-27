# MCP Web Bridge

MCP Web Bridge es una extensión de Chromium y un servidor Node.js local que permite que interfaces web de modelos de IA (actualmente enfocado en Gemini Web) utilicen herramientas a través del Model Context Protocol (MCP).

## Arquitectura

La arquitectura se divide en dos partes principales:

1. **Extensión (Manifest V3)**: Funciona como un adaptador para la página web de Gemini. Extrae de forma robusta las llamadas a herramientas (en JSON) de los mensajes del asistente mediante un Content Script, las envía al Service Worker en background, y este al Bridge local. La extensión incluye un motor de confirmación UI aislado (Shadow DOM) para autorizar ejecuciones sensibles.
2. **Bridge (Node.js)**: Un servidor HTTP local ligero que actúa como Cliente MCP. Utiliza el SDK v2 de `@modelcontextprotocol`. Se conecta a servidores MCP (usando transporte `stdio` o `streamable-http`), evalúa reglas mediante el Policy Engine y requiere confirmación del usuario para herramientas potencialmente destructivas antes de ejecutar, devolviendo los resultados a la web.

## Instalación

### Requisitos

- Node.js 24 LTS
- pnpm 11

### Pasos

1. Clona el repositorio

```bash
git clone https://github.com/JosueMM01/mcp-web-bridge.git
cd mcp-web-bridge
```

2. Instala dependencias

```bash
pnpm install
```

3. Construye el proyecto

```bash
pnpm build
```

## Configuración y Ejecución

### Bridge Local

```bash
pnpm start:bridge
```

### Extensión en Chrome

1. Abre `chrome://extensions`
2. Habilita "Modo desarrollador"
3. Haz clic en "Cargar descomprimida"
4. Selecciona la carpeta `apps/extension/dist` de este repositorio.
5. Usa el código de emparejamiento desde los logs del Bridge para conectarlo mediante la ventana flotante de la extensión.

## Seguridad y Permisos (Policy Engine)

El bridge escucha únicamente en `127.0.0.1` y requiere autenticación mediante un emparejamiento manual (pairing) usando un código seguro que genera un token aleatorio criptográficamente fuerte.

**Flujo de Confirmación:**
Las herramientas se evalúan antes de su ejecución ("Fail closed"). Si una herramienta no está explícitamente marcada como segura, o es destructiva, el Bridge solicita confirmación devolviendo un desafío criptográfico. La extensión renderiza una ventana de autorización para que el usuario acepte (`Permitir una vez`) o rechace (`Cancelar`). Solo tras la confirmación atómica en el servidor se procederá con la llamada al MCP.
