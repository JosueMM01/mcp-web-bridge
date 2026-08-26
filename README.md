# MCP Web Bridge

MCP Web Bridge es una extensión de Chromium y un servidor Node.js local que permite que interfaces web de modelos de IA (actualmente enfocado en Gemini Web) utilicen herramientas a través del Model Context Protocol (MCP).

## Arquitectura

La arquitectura se divide en dos partes principales:

1. **Extensión (Manifest V3)**: Funciona como un adaptador para la página web de Gemini. Extrae de forma robusta las llamadas a herramientas (en JSON) de los mensajes del asistente mediante un Content Script, las envía al Service Worker en background, y este al Bridge local.
2. **Bridge (Node.js)**: Un servidor HTTP local ligero que actúa como Cliente MCP. Se conecta a servidores MCP (usando transporte `stdio` o `streamable-http`) y ejecuta las herramientas solicitadas por la extensión, devolviendo los resultados a la web. No usa telemetría ni analytics de ningún tipo, funciona puramente offline.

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

## Seguridad

El bridge escucha únicamente en `127.0.0.1` y requiere autenticación mediante un emparejamiento manual (pairing) usando un token temporal de uso único. La configuración del modelo MCP es administrativa y las políticas previenen ejecuciones destructivas por defecto sin confirmación. Ver [SEGURIDAD.md](./docs/SEGURIDAD.md) para más detalles.
