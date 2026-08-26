# Arquitectura MCP Web Bridge

```mermaid
sequenceDiagram
    participant Gemini as Gemini Web (Content Script)
    participant Worker as Service Worker
    participant Bridge as Bridge (Node.js)
    participant MCP as MCP Server

    Gemini->>Gemini: Detecta JSON de tool call
    Gemini->>Worker: Envia mensaje CALL_TOOL
    Worker->>Bridge: HTTP POST /v1/secure/tools/call (con Token)
    Bridge->>Bridge: Evalúa Política (Policy Engine)
    Bridge->>MCP: Llama Herramienta
    MCP-->>Bridge: Resultado
    Bridge->>Bridge: Normaliza Resultado
    Bridge-->>Worker: Resultado Normalizado HTTP 200
    Worker-->>Gemini: Respuesta asíncrona a mensaje
    Gemini->>Gemini: Inyecta Resultado en el DOM
```
