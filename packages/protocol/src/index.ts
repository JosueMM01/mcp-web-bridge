import { z } from 'zod';

export const HealthResponseSchema = z.object({
  status: z.literal('ok'),
  version: z.string(),
});
export type HealthResponse = z.infer<typeof HealthResponseSchema>;

export const PairingRequestSchema = z.object({
  code: z.string(),
});
export type PairingRequest = z.infer<typeof PairingRequestSchema>;

export const PairingResponseSchema = z.object({
  token: z.string(),
});
export type PairingResponse = z.infer<typeof PairingResponseSchema>;

// Extension -> Bridge tool call
export const ToolCallRequestSchema = z.object({
  serverName: z.string(),
  toolName: z.string(),
  arguments: z.record(z.unknown()).optional(),
});
export type ToolCallRequest = z.infer<typeof ToolCallRequestSchema>;

export const ToolCallResponseSchema = z.object({
  status: z.enum(['success', 'error']),
  result: z.unknown().optional(), // Normalized result later
  error: z.string().optional(),
});
export type ToolCallResponse = z.infer<typeof ToolCallResponseSchema>;

export const ServerStatusSchema = z.enum([
  'disconnected',
  'connecting',
  'connected',
  'error',
  'restarting',
]);
export type ServerStatus = z.infer<typeof ServerStatusSchema>;

export const ServerInfoSchema = z.object({
  name: z.string(),
  transport: z.enum(['stdio', 'streamable-http']),
  status: ServerStatusSchema,
  toolsCount: z.number(),
  lastError: z.string().optional(),
  connectionTime: z.number().optional(),
});
export type ServerInfo = z.infer<typeof ServerInfoSchema>;

export const ServersResponseSchema = z.object({
  servers: z.array(ServerInfoSchema),
});
export type ServersResponse = z.infer<typeof ServersResponseSchema>;
