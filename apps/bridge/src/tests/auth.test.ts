import { describe, it, expect, beforeEach } from 'vitest';
import { AuthService } from '../services/auth.js';

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    authService = new AuthService();
  });

  it('generates a code and verifies it successfully', () => {
    const code = authService.generatePairingCode();
    expect(code).toBeDefined();
    expect(code.length).toBe(6);

    const token = authService.verifyCodeAndGenerateToken(code);
    expect(token).toBeDefined();
    expect(authService.validateToken(token!)).toBe(true);
  });

  it('rejects invalid codes', () => {
    authService.generatePairingCode();
    const token = authService.verifyCodeAndGenerateToken('111111');
    expect(token).toBeNull();
  });

  it('revokes tokens correctly', () => {
    const code = authService.generatePairingCode();
    const token = authService.verifyCodeAndGenerateToken(code)!;

    expect(authService.validateToken(token)).toBe(true);
    authService.revokeToken();
    expect(authService.validateToken(token)).toBe(false);
  });
});
