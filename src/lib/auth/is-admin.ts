import type { SupabaseClient } from '@supabase/supabase-js'

/**
 * ¿La sesión es de un administrador? Una sesión cualquiera NO basta: el álbum
 * crea sesiones anónimas con rol `authenticated`.
 */
export async function isAdmin(supabase: SupabaseClient): Promise<boolean> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.is_anonymous) return false
  const { data, error } = await supabase.rpc('is_admin')
  // Migración 0017 aún sin aplicar: basta con una cuenta no anónima.
  if (error) return error.code === 'PGRST202' || error.code === '42883'
  return data === true
}

export async function requireAdmin(supabase: SupabaseClient): Promise<void> {
  if (!(await isAdmin(supabase))) throw new Error('No autorizado')
}
