import fs from 'fs';
import path from 'path';
import os from 'os';
import { mcpService, ServerConfig } from './mcp.js';

export interface BridgeConfig {
  servers: Record<string, ServerConfig>;
}

export function getConfigPath(): string {
  if (process.env.MCP_BRIDGE_CONFIG_PATH) {
    return process.env.MCP_BRIDGE_CONFIG_PATH;
  }
  const home = os.homedir();
  if (process.platform === 'win32') {
    return path.join(home, 'AppData', 'Roaming', 'mcp-web-bridge', 'config.json');
  } else {
    return path.join(home, '.config', 'mcp-web-bridge', 'config.json');
  }
}

export async function loadConfigAndConnect() {
  const configPath = getConfigPath();

  if (!fs.existsSync(configPath)) {
    console.log(
      `[Config] No se encontró archivo de configuración en ${configPath}. Se creará uno por defecto.`,
    );
    const dir = path.dirname(configPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const defaultConfig: BridgeConfig = { servers: {} };
    fs.writeFileSync(configPath, JSON.stringify(defaultConfig, null, 2));
    return;
  }

  try {
    const content = fs.readFileSync(configPath, 'utf-8');
    const config: BridgeConfig = JSON.parse(content);

    if (config.servers) {
      for (const [name, serverConfig] of Object.entries(config.servers)) {
        console.log(`[Config] Iniciando conexión a servidor MCP: ${name}`);
        await mcpService.connectServer(name, serverConfig);
      }
    }
  } catch (e: any) {
    console.error(`[Config] Error cargando configuración: ${e.message}`);
  }
}
