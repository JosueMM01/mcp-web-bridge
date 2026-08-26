// Service Worker
console.log('[MCP Web Bridge] Service Worker inicializado');

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'CALL_TOOL') {
    (async () => {
      try {
        const { token } = await chrome.storage.local.get('token');
        if (!token) {
          throw new Error('No hay token de emparejamiento');
        }

        const res = await fetch('http://127.0.0.1:37891/v1/secure/tools/call', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(message.payload),
        });

        if (!res.ok) {
          throw new Error(`Bridge error: ${res.status}`);
        }
        const data = await res.json();
        sendResponse({ status: 'success', data });
      } catch (e: any) {
        console.error('[MCP Bridge] Error calling tool:', e);
        sendResponse({ status: 'error', error: e.message });
      }
    })();
    return true; // indicates async response
  }
});
