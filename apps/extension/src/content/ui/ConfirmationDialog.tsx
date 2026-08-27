import React from 'react';

interface ConfirmationDialogProps {
  serverName: string;
  toolName: string;
  args: any;
  isDestructive: boolean;
  onAllow: () => void;
  onCancel: () => void;
}

export const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  serverName,
  toolName,
  args,
  isDestructive,
  onAllow,
  onCancel,
}) => {
  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 999999,
        fontFamily: 'sans-serif',
      }}
    >
      <div
        style={{
          backgroundColor: '#fff',
          padding: '24px',
          borderRadius: '8px',
          maxWidth: '500px',
          width: '100%',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        }}
      >
        <h2 style={{ marginTop: 0, marginBottom: '16px', fontSize: '18px', color: '#202124' }}>
          Gemini solicita ejecutar una herramienta
        </h2>

        <div style={{ marginBottom: '12px' }}>
          <strong>Servidor:</strong>
          <div style={{ color: '#5f6368', marginBottom: '8px' }}>{serverName}</div>

          <strong>Herramienta:</strong>
          <div style={{ color: '#5f6368', marginBottom: '8px' }}>{toolName}</div>

          <strong>Acción:</strong>
          <div
            style={{
              color: isDestructive ? '#d93025' : '#e37400',
              marginBottom: '8px',
              fontWeight: isDestructive ? 'bold' : 'normal',
            }}
          >
            {isDestructive
              ? 'ATENCIÓN: Operación destructiva. Requiere confirmación explícita.'
              : 'Puede modificar información externa. Requiere confirmación.'}
          </div>

          <strong>Argumentos:</strong>
          <pre
            style={{
              backgroundColor: '#f1f3f4',
              padding: '12px',
              borderRadius: '4px',
              overflow: 'auto',
              maxHeight: '150px',
              fontSize: '13px',
            }}
          >
            {JSON.stringify(args, null, 2)}
          </pre>
        </div>

        <div
          style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}
        >
          <button
            onClick={onCancel}
            style={{
              padding: '8px 16px',
              border: '1px solid #dadce0',
              backgroundColor: '#fff',
              color: '#1a73e8',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            Cancelar
          </button>
          <button
            onClick={onAllow}
            style={{
              padding: '8px 16px',
              border: 'none',
              backgroundColor: isDestructive ? '#d93025' : '#1a73e8',
              color: '#fff',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            Permitir una vez
          </button>
        </div>
      </div>
    </div>
  );
};
