import { supabase } from '../supabase';

export const getEventos = async () => {
  const { data: session } = await supabase.auth.getSession();
  if (!session?.session?.user) throw new Error("No user");

  const { data, error } = await supabase
    .from('eventos')
    .select('*')
    .order('fecha', { ascending: true });

  if (error) throw error;
  return data;
};

export const createEvento = async (evento) => {
  const { data: session } = await supabase.auth.getSession();
  if (!session?.session?.user) throw new Error("No user");

  const { data, error } = await supabase
    .from('eventos')
    .insert([{ ...evento, user_id: session.session.user.id }])
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const deleteEvento = async (id) => {
  const { error } = await supabase
    .from('eventos')
    .delete()
    .eq('id', id);

  if (error) throw error;
  return true;
};

export const updateEvento = async (id, evento) => {
  const { data, error } = await supabase
    .from('eventos')
    .update(evento)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
};
