import { DomainError } from '@/domain/types';

const messages: Record<string, string> = {
  session_running: 'Ya hay una sesión en curso.',
  free_time_running: 'Primero termina el tiempo libre en curso.',
  no_open_session: 'No hay ninguna sesión en curso.',
  no_open_free_time: 'No hay tiempo libre en curso.',
  category_not_found: 'Esa categoría ya no existe.',
  category_in_use: 'No puedes archivar la categoría de la sesión en curso.',
  invalid_name: 'Escribe un nombre.',
  activity_not_found: 'Esa actividad ya no existe.',
  invalid_rule: 'Revisa los números de la regla: deben ser enteros y "cada" mayor que 0.',
  timer_ended: 'Ese timer ya terminó.',
  invalid_time: 'Usa el formato HH:MM, por ejemplo 22:15.',
  invalid_rating: 'La calificación va de 1 a 5.',
  check_in_closed: 'Ese día ya no se puede editar.',
};

export function errorMessage(e: unknown): string {
  if (e instanceof DomainError) return messages[e.code] ?? e.code;
  return e instanceof Error ? e.message : String(e);
}
