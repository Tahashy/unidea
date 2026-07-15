import { supabase } from '../supabase';

// Grupos
export async function crearGrupo(nombre, userId) {
  // Generar código aleatorio de 6 caracteres
  const codigo = Math.random().toString(36).substring(2, 8).toUpperCase();
  
  const { data: grupo, error: errorGrupo } = await supabase
    .from('grupos')
    .insert([{ nombre, codigo, creador_id: userId }])
    .select()
    .single();

  if (errorGrupo) throw errorGrupo;

  // Añadir creador como admin
  const { error: errorMiembro } = await supabase
    .from('grupo_miembros')
    .insert([{ grupo_id: grupo.id, user_id: userId, rol: 'admin' }]);

  if (errorMiembro) throw errorMiembro;

  return grupo;
}

export async function unirseGrupo(codigo, userId) {
  // Buscar grupo por código usando la función RPC
  const { data: grupo, error: errorBuscar } = await supabase
    .rpc('obtener_grupo_por_codigo', { codigo_ingresado: codigo })
    .single();

  if (errorBuscar || !grupo) throw new Error('Grupo no encontrado o código inválido');

  // Añadir miembro
  const { error: errorUnirse } = await supabase
    .from('grupo_miembros')
    .insert([{ grupo_id: grupo.id, user_id: userId, rol: 'miembro' }]);

  if (errorUnirse) throw errorUnirse;

  return grupo;
}

export async function misGrupos() {
  const { data, error } = await supabase
    .from('grupos')
    .select(`
      id,
      nombre,
      codigo,
      creador_id,
      created_at,
      grupo_miembros!inner(user_id, rol)
    `);
  
  if (error) throw error;
  return data;
}

// Tareas Kanban
export async function obtenerTareas(grupoId) {
  const { data, error } = await supabase
    .from('tareas')
    .select('*')
    .eq('grupo_id', grupoId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data;
}

export async function crearTarea(grupoId, titulo) {
  const { data, error } = await supabase
    .from('tareas')
    .insert([{ grupo_id: grupoId, titulo }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function actualizarEstadoTarea(tareaId, nuevoEstado) {
  const { data, error } = await supabase
    .from('tareas')
    .update({ estado: nuevoEstado })
    .eq('id', tareaId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function eliminarTarea(tareaId) {
  const { error } = await supabase
    .from('tareas')
    .delete()
    .eq('id', tareaId);
  if (error) throw error;
}

// Chat
export async function obtenerMensajes(grupoId) {
  const { data, error } = await supabase
    .from('mensajes')
    .select('*')
    .eq('grupo_id', grupoId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data;
}

export async function enviarMensaje(grupoId, contenido, userId, archivoUrl = null, archivoTipo = null) {
  const payload = { grupo_id: grupoId, contenido, user_id: userId };
  if (archivoUrl) payload.archivo_url = archivoUrl;
  if (archivoTipo) payload.archivo_tipo = archivoTipo;

  const { data, error } = await supabase
    .from('mensajes')
    .insert([payload])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function subirArchivoMensaje(archivo, grupoId) {
  const fileExt = archivo.name.split('.').pop();
  const fileName = `${grupoId}/${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from('adjuntos')
    .upload(fileName, archivo, {
      cacheControl: '3600',
      upsert: false
    });

  if (uploadError) throw uploadError;

  const { data: publicUrlData } = supabase.storage
    .from('adjuntos')
    .getPublicUrl(fileName);

  return {
    url: publicUrlData.publicUrl,
    tipo: archivo.type
  };
}
