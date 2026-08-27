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

        // The bridge may return 403 with requires_confirmation structure
        const data = await res.json();

        if (!res.ok) {
          if (res.status === 403 && data.status === 'requires_confirmation') {
            sendResponse({ status: 'requires_confirmation', data });
            return;
          }
          throw new Error(data.error || `Bridge error: ${res.status}`);
        }

        sendResponse({ status: 'success', data });
      } catch (e: any) {
        console.error('[MCP Bridge] Error calling tool:', e);
        sendResponse({ status: 'error', error: e.message });
      }
    })();
    return true; // indicates async response
  }

  if (message.type === 'CONFIRM_ACTION') {
    (async () => {
      try {
        const { token } = await chrome.storage.local.get('token');
        if (!token) {
          throw new Error('No hay token de emparejamiento');
        }

        const res = await fetch('http://127.0.0.1:37891/v1/secure/tools/confirm', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(message.payload),
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || `Bridge error: ${res.status}`);
        }

        sendResponse({ status: 'success', data });
      } catch (e: any) {
        console.error('[MCP Bridge] Error confirming action:', e);
        sendResponse({ status: 'error', error: e.message });
      }
    })();
    return true; // indicates async response
  }
});
