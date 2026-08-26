import crypto from 'crypto';

export class AuthService {
  private currentCode: string | null = null;
  private currentToken: string | null = null;

  // Expose these for testing ONLY. In a real app we'd keep them private.
  _getCurrentCode() {
    return this.currentCode;
  }
  _getCurrentToken() {
    return this.currentToken;
  }

  generatePairingCode(): string {
    // 6 digit code
    this.currentCode = Math.floor(100000 + Math.random() * 900000).toString();
    console.log(`[AUTH] Nuevo código de emparejamiento generado: ${this.currentCode}`);
    return this.currentCode;
  }

  verifyCodeAndGenerateToken(code: string): string | null {
    if (this.currentCode && this.currentCode === code) {
      this.currentToken = crypto.randomBytes(32).toString('hex');
      this.currentCode = null; // Consume code
      console.log(`[AUTH] Emparejamiento exitoso, token generado.`);
      return this.currentToken;
    }
    return null;
  }

  validateToken(token: string): boolean {
    return this.currentToken !== null && this.currentToken === token;
  }

  revokeToken(): void {
    this.currentToken = null;
    console.log(`[AUTH] Token revocado.`);
  }
}

export const authService = new AuthService();
