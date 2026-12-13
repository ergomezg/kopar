import { describe, expect, it } from 'vitest';
import { mapAuthErrorToSpanish } from './authErrorMapper';

describe('mapAuthErrorToSpanish', () => {
  it('translates common Supabase auth errors', () => {
    expect(mapAuthErrorToSpanish(new Error('Invalid login credentials'))).toContain(
      'Correo o contraseña incorrectos'
    );
    expect(mapAuthErrorToSpanish({ message: 'Email not confirmed' })).toContain(
      'confirmar tu correo'
    );
    expect(mapAuthErrorToSpanish('User already registered')).toContain(
      'Ya existe una cuenta registrada'
    );
  });

  it('translates KOPAR RPC household code error', () => {
    expect(mapAuthErrorToSpanish(new Error('Household code not found'))).toContain(
      'Código de hogar no encontrado'
    );
  });

  it('translates network errors and falls back gracefully on unknown errors', () => {
    expect(mapAuthErrorToSpanish(new Error('Failed to fetch'))).toContain(
      'No pudimos conectar'
    );
    expect(mapAuthErrorToSpanish(null)).toContain('error inesperado');
  });
});
