import { supabase } from '../supabase';

export async function obtenerNotas(userId) {
  const { data, error } = await supabase
    .from('notas')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data;
}

export async function agregarNota(userId, curso, nota, peso) {
  const { data, error } = await supabase
    .from('notas')
    .insert([{ user_id: userId, curso, nota, peso }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function eliminarNota(notaId) {
  const { error } = await supabase
    .from('notas')
    .delete()
    .eq('id', notaId);

  if (error) throw error;
}
