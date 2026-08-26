import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';

const App = () => {
  const [token, setToken] = useState<string | null>(null);
  const [pairingCode, setPairingCode] = useState('');
  const [error, setError] = useState('');
  const [servers, setServers] = useState<any[]>([]);

  useEffect(() => {
    chrome.storage.local.get('token', (res) => {
      if (res.token) {
        setToken(res.token);
        fetchServers(res.token);
      }
    });
  }, []);

  const fetchServers = async (authToken: string) => {
    try {
      const res = await fetch('http://127.0.0.1:37891/v1/secure/servers', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        setServers(data.servers);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handlePair = async () => {
    try {
      setError('');
      const res = await fetch('http://127.0.0.1:37891/v1/pair', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: pairingCode }),
      });
      const data = await res.json();
      if (res.ok && data.token) {
        await chrome.storage.local.set({ token: data.token });
        setToken(data.token);
        fetchServers(data.token);
      } else {
        setError('Código incorrecto');
      }
    } catch (e) {
      setError('Error de conexión con el puente');
    }
  };

  const unpair = async () => {
    await chrome.storage.local.remove('token');
    setToken(null);
  };

  if (token) {
    return (
      <div style={{ padding: '16px', width: '320px', fontFamily: 'sans-serif' }}>
        <h2>MCP Web Bridge</h2>
        <p>✓ Puente emparejado</p>
        <button onClick={unpair} style={{ marginBottom: '16px' }}>
          Desconectar
        </button>

        <h3>Servidores</h3>
        {servers.length === 0 ? <p>0 servidores conectados</p> : null}
        <ul style={{ paddingLeft: '20px' }}>
          {servers.map((s, i) => (
            <li key={i}>
              <strong>{s.name}</strong> ({s.status}) - {s.toolsCount} herramientas disponibles
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div style={{ padding: '16px', width: '320px', fontFamily: 'sans-serif' }}>
      <h2>MCP Web Bridge</h2>
      <p>Puente local no emparejado.</p>

      <div style={{ marginTop: '16px' }}>
        <input
          placeholder="Código de emparejamiento"
          value={pairingCode}
          onChange={(e) => setPairingCode(e.target.value)}
          style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
        />
        <button
          onClick={handlePair}
          style={{
            width: '100%',
            padding: '8px',
            marginTop: '8px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
          }}
        >
          Emparejar
        </button>
      </div>
      {error && <p style={{ color: 'red', marginTop: '8px' }}>{error}</p>}
    </div>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);
