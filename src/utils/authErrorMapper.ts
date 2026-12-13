/**
 * Maps Supabase Auth and KOPAR RPC error messages to clear Spanish UI messages.
 */
export function mapAuthErrorToSpanish(error: unknown): string {
  const rawMessage =
    typeof error === 'string'
      ? error
      : error instanceof Error
        ? error.message
        : typeof error === 'object' && error !== null && 'message' in error
          ? String((error as { message?: unknown }).message ?? '')
          : '';

  const normalized = rawMessage.toLowerCase();

  if (normalized.includes('invalid login credentials')) {
    return 'Correo o contraseña incorrectos. Verifica tus datos e inténtalo de nuevo.';
  }
  if (normalized.includes('email not confirmed')) {
    return 'Debes confirmar tu correo electrónico antes de iniciar sesión.';
  }
  if (normalized.includes('user already registered') || normalized.includes('already been registered')) {
    return 'Ya existe una cuenta registrada con este correo electrónico.';
  }
  if (normalized.includes('household code not found')) {
    return 'Código de hogar no encontrado. Verifica el código con el administrador.';
  }
  if (normalized.includes('password should be at least')) {
    return 'La contraseña debe tener al menos 6 caracteres.';
  }
  if (normalized.includes('rate limit') || normalized.includes('too many requests')) {
    return 'Demasiados intentos en poco tiempo. Espera un momento e inténtalo de nuevo.';
  }
  if (normalized.includes('network') || normalized.includes('failed to fetch')) {
    return 'No pudimos conectar con el servidor. Revisa tu conexión a internet.';
  }

  return rawMessage || 'Ocurrió un error inesperado. Inténtalo de nuevo.';
}
