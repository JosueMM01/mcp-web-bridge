# Modelo de Amenazas y Seguridad

- **Sitio malicioso → localhost**: El servidor local incluye protección CORS restringiendo las peticiones a `https://gemini.google.com`. Además, se requiere un proceso de emparejamiento usando un token criptográfico generado localmente para llamar a herramientas.
- **XSS**: Los resultados del MCP se insertan en el DOM pero siempre se trata como contenido no confiable.
- **Permisos excesivos**: La política predeterminada del motor de evaluación (Policy Engine) requiere confirmación manual para cualquier operación de escritura (o que no contenga explícitamente `readOnlyHint`).
