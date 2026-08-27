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

export const ToolCallRequestSchema = z.object({
  serverName: z.string(),
  toolName: z.string(),
  arguments: z.record(z.unknown()).optional(),
  callId: z.string().optional(),
  confirmationId: z.string().optional(),
});
export type ToolCallRequest = z.infer<typeof ToolCallRequestSchema>;

export const ToolCallResponseSchema = z.object({
  status: z.enum(['success', 'error', 'requires_confirmation']),
  result: z.unknown().optional(),
  error: z.string().optional(),
  confirmationRequest: z
    .object({
      confirmationId: z.string(),
      isDestructive: z.boolean(),
    })
    .optional(),
});
export type ToolCallResponse = z.infer<typeof ToolCallResponseSchema>;

export const ConfirmationActionRequestSchema = z.object({
  confirmationId: z.string(),
  action: z.enum(['approve', 'cancel']),
});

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
