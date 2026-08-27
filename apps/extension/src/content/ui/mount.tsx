import React from 'react';
import { createRoot, Root } from 'react-dom/client';
import { ConfirmationDialog } from './ConfirmationDialog.js';

let hostElement: HTMLDivElement | null = null;
let shadowRoot: ShadowRoot | null = null;
let root: Root | null = null;
let shadowContainer: HTMLDivElement | null = null;

export function showConfirmationDialog(
  serverName: string,
  toolName: string,
  args: any,
  isDestructive: boolean,
  onAllow: () => void,
  onCancel: () => void,
) {
  if (!hostElement) {
    hostElement = document.createElement('div');
    hostElement.id = 'mcp-web-bridge-confirmation-host';
    document.body.appendChild(hostElement);

    shadowRoot = hostElement.attachShadow({ mode: 'closed' });
    shadowContainer = document.createElement('div');
    shadowRoot.appendChild(shadowContainer);
    root = createRoot(shadowContainer);
  }

  const handleAllow = () => {
    unmountConfirmationDialog();
    onAllow();
  };

  const handleCancel = () => {
    unmountConfirmationDialog();
    onCancel();
  };

  root?.render(
    <ConfirmationDialog
      serverName={serverName}
      toolName={toolName}
      args={args}
      isDestructive={isDestructive}
      onAllow={handleAllow}
      onCancel={handleCancel}
    />,
  );
}

function unmountConfirmationDialog() {
  if (root) {
    root.render(null);
  }
}
