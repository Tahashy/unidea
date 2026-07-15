import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ModalGrupo } from '../components/ui/ModalGrupo';
import { 
  misGrupos, crearGrupo, unirseGrupo, 
  obtenerTareas, crearTarea, actualizarEstadoTarea,
  obtenerMensajes, enviarMensaje, subirArchivoMensaje 
} from '../lib/api/equipos';
import { supabase } from '../lib/supabase';
import { 
  Users, Plus, LogIn, ChevronLeft, Send, 
  CheckCircle2, Clock, Circle, Paperclip, File, X, Download
} from 'lucide-react';

export function Equipos() {
  const { user, isPremium } = useAuth();
  const [grupos, setGrupos] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [modalType, setModalType] = useState(null); // 'crear' | 'unirse' | null
  
  // Workspace state
  const [activeGroup, setActiveGroup] = useState(null);
  
  useEffect(() => {
    cargarGrupos();
  }, []);

  const cargarGrupos = async () => {
    try {
      setLoading(true);
      const data = await misGrupos();
      setGrupos(data);
    } catch (error) {
      console.error('Error al cargar grupos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCrearGrupo = async (nombre) => {
    await crearGrupo(nombre, user.id);
    await cargarGrupos();
  };

  const handleUnirseGrupo = async (codigo) => {
    await unirseGrupo(codigo, user.id);
    await cargarGrupos();
  };

  if (activeGroup) {
    return (
      <Workspace 
        grupo={activeGroup} 
        onBack={() => setActiveGroup(null)} 
        user={user} 
        isPremium={isPremium}
      />
    );
  }

  return (
    <div className="space-y-6 h-full flex flex-col">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Tus Equipos</h1>
          <p className="text-gray-400">Colabora con tus compañeros en tiempo real.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setModalType('unirse')}
            className="bg-white/5 border border-white/10 hover:bg-white/10 text-white px-4 py-2 rounded-xl font-medium transition-colors flex items-center gap-2"
          >
            <LogIn size={18} />
            Unirse
          </button>
          <button 
            onClick={() => setModalType('crear')}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl font-medium transition-colors flex items-center gap-2"
          >
            <Plus size={18} />
            Nuevo Grupo
          </button>
        </div>
      </header>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {grupos.map(grupo => (
            <div 
              key={grupo.id}
              onClick={() => setActiveGroup(grupo)}
              className="glass-panel rounded-2xl p-6 border border-white/5 hover:border-purple-500/50 hover:bg-white/5 cursor-pointer transition-all group"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-purple-500/20 text-purple-400 rounded-xl group-hover:bg-purple-500 group-hover:text-white transition-colors">
                  <Users size={24} />
                </div>
                <div className="text-xs font-mono bg-white/5 px-2 py-1 rounded text-gray-400">
                  {grupo.codigo}
                </div>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{grupo.nombre}</h3>
              <p className="text-sm text-gray-400 flex items-center gap-2">
                <Users size={14} />
                {grupo.grupo_miembros?.length || 1} miembros
              </p>
            </div>
          ))}

          {grupos.length === 0 && (
            <div 
              onClick={() => setModalType('crear')}
              className="glass-panel rounded-2xl p-6 border border-dashed border-[#2e2d36] flex flex-col items-center justify-center text-center text-gray-400 min-h-[200px] hover:border-purple-500/50 hover:bg-white/5 cursor-pointer transition-all"
            >
              <Plus size={32} className="mb-2 text-gray-500" />
              <p>No perteneces a ningún grupo aún.</p>
              <span className="text-purple-400 mt-2 text-sm">Crea uno o únete con un código</span>
            </div>
          )}
        </div>
      )}

      <ModalGrupo 
        isOpen={!!modalType}
        type={modalType}
        onClose={() => setModalType(null)}
        onSubmit={modalType === 'crear' ? handleCrearGrupo : handleUnirseGrupo}
      />
    </div>
  );
}

// Workspace Component (Kanban + Chat)
function Workspace({ grupo, onBack, user, isPremium }) {
  const [tareas, setTareas] = useState([]);
  const [mensajes, setMensajes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nuevaTarea, setNuevaTarea] = useState('');
  const [nuevoMensaje, setNuevoMensaje] = useState('');
  const [archivoSeleccionado, setArchivoSeleccionado] = useState(null);
  const [subiendoArchivo, setSubiendoArchivo] = useState(false);
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    cargarDatos();
    
    // Suscripción a mensajes
    const chatSubscription = supabase
      .channel(`chat_${grupo.id}`)
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'mensajes',
        filter: `grupo_id=eq.${grupo.id}`
      }, (payload) => {
        setMensajes(prev => [...prev, payload.new]);
        setTimeout(scrollToBottom, 50);
      })
      .subscribe();

    // Suscripción a tareas
    const taskSubscription = supabase
      .channel(`tareas_${grupo.id}`)
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'tareas',
        filter: `grupo_id=eq.${grupo.id}`
      }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setTareas(prev => [...prev, payload.new]);
        } else if (payload.eventType === 'UPDATE') {
          setTareas(prev => prev.map(t => t.id === payload.new.id ? payload.new : t));
        } else if (payload.eventType === 'DELETE') {
          setTareas(prev => prev.filter(t => t.id !== payload.old.id));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(chatSubscription);
      supabase.removeChannel(taskSubscription);
    };
  }, [grupo.id]);

  const cargarDatos = async () => {
    try {
      const [tareasData, mensajesData] = await Promise.all([
        obtenerTareas(grupo.id),
        obtenerMensajes(grupo.id)
      ]);
      setTareas(tareasData);
      setMensajes(mensajesData);
      setTimeout(scrollToBottom, 100);
    } catch (error) {
      console.error('Error al cargar workspace:', error);
    } finally {
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCrearTarea = async (e) => {
    e.preventDefault();
    if (!nuevaTarea.trim()) return;
    try {
      await crearTarea(grupo.id, nuevaTarea);
      setNuevaTarea('');
    } catch (error) {
      console.error('Error al crear tarea:', error);
    }
  };

  const handleMoverTarea = async (tarea, nuevoEstado) => {
    try {
      await actualizarEstadoTarea(tarea.id, nuevoEstado);
    } catch (error) {
      console.error('Error al mover tarea:', error);
    }
  };

  const handleEnviarMensaje = async (e) => {
    e.preventDefault();
    if (!nuevoMensaje.trim() && !archivoSeleccionado) return;
    try {
      setSubiendoArchivo(true);
      let archivoUrl = null;
      let archivoTipo = null;
      
      if (archivoSeleccionado) {
        const result = await subirArchivoMensaje(archivoSeleccionado, grupo.id);
        archivoUrl = result.url;
        archivoTipo = result.tipo;
      }
      
      await enviarMensaje(grupo.id, nuevoMensaje, user.id, archivoUrl, archivoTipo);
      setNuevoMensaje('');
      setArchivoSeleccionado(null);
    } catch (error) {
      console.error('Error al enviar mensaje:', error);
    } finally {
      setSubiendoArchivo(false);
    }
  };

  const columnas = [
    { id: 'por_hacer', titulo: 'Por Hacer', icon: Circle, color: 'text-gray-400' },
    { id: 'en_progreso', titulo: 'En Progreso', icon: Clock, color: 'text-blue-400' },
    { id: 'listo', titulo: 'Listo', icon: CheckCircle2, color: 'text-green-400' }
  ];

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in slide-in-from-right-4 duration-300">
      {/* Workspace Header */}
      <header className="flex items-center justify-between glass-panel p-4 rounded-2xl border border-white/5">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors"
          >
            <ChevronLeft size={24} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-3">
              {grupo.nombre}
              <span className="text-xs font-mono bg-white/10 px-2 py-1 rounded text-gray-300 font-normal">
                Código: {grupo.codigo}
              </span>
            </h1>
          </div>
        </div>
      </header>

      {/* Workspace Content */}
      <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
        
        {/* Kanban Board */}
        <div className="flex-1 flex flex-col min-h-0 bg-[#16151a]/50 rounded-2xl border border-white/5 p-4 overflow-hidden">
          <h2 className="text-lg font-semibold text-white mb-4">Tablero de Tareas</h2>
          
          <form onSubmit={handleCrearTarea} className="mb-6 flex gap-2">
            <input
              type="text"
              value={nuevaTarea}
              onChange={(e) => setNuevaTarea(e.target.value)}
              placeholder="Nueva tarea..."
              className="flex-1 bg-[#0f0e13] border border-[#2e2d36] rounded-xl px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
            />
            <button 
              type="submit"
              disabled={!nuevaTarea.trim()}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl font-medium transition-colors disabled:opacity-50"
            >
              Añadir
            </button>
          </form>

          <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 overflow-y-auto pr-2 pb-2">
            {columnas.map(col => (
              <div key={col.id} className="flex flex-col gap-3 min-h-[300px]">
                <div className="flex items-center gap-2 mb-2">
                  <col.icon size={18} className={col.color} />
                  <h3 className="font-medium text-gray-200">{col.titulo}</h3>
                  <span className="ml-auto bg-white/5 text-gray-400 text-xs py-1 px-2 rounded-full">
                    {tareas.filter(t => t.estado === col.id).length}
                  </span>
                </div>
                
                <div className="flex-1 glass-panel rounded-xl p-3 border border-white/5 flex flex-col gap-3 overflow-y-auto">
                  {tareas.filter(t => t.estado === col.id).map(tarea => (
                    <div key={tarea.id} className="bg-[#0f0e13] border border-[#2e2d36] p-3 rounded-lg group hover:border-purple-500/50 transition-colors">
                      <p className="text-sm text-gray-200 mb-3">{tarea.titulo}</p>
                      
                      {/* Botones de acción simplificados */}
                      <div className="flex gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity mt-auto pt-2 border-t border-[#2e2d36]">
                        {col.id !== 'por_hacer' && (
                          <button 
                            onClick={() => handleMoverTarea(tarea, 'por_hacer')}
                            className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 px-2 py-1 rounded"
                          >
                            Volver
                          </button>
                        )}
                        {col.id === 'por_hacer' && (
                          <button 
                            onClick={() => handleMoverTarea(tarea, 'en_progreso')}
                            className="text-xs bg-blue-900/30 hover:bg-blue-800/50 text-blue-300 px-2 py-1 rounded ml-auto"
                          >
                            Iniciar
                          </button>
                        )}
                        {col.id === 'en_progreso' && (
                          <button 
                            onClick={() => handleMoverTarea(tarea, 'listo')}
                            className="text-xs bg-green-900/30 hover:bg-green-800/50 text-green-300 px-2 py-1 rounded ml-auto"
                          >
                            Completar
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  {tareas.filter(t => t.estado === col.id).length === 0 && (
                    <div className="text-center text-xs text-gray-500 py-4 border-2 border-dashed border-[#2e2d36] rounded-lg">
                      Sin tareas
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat Sidebar */}
        <div className="w-full lg:w-80 lg:min-w-[320px] flex flex-col glass-panel rounded-2xl border border-white/5 h-[500px] lg:h-auto overflow-hidden">
          <div className="p-4 border-b border-white/5 bg-white/5">
            <h2 className="font-semibold text-white">Chat del Equipo</h2>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {mensajes.map((msg, idx) => {
              const isMine = msg.user_id === user.id;
              return (
                <div key={idx} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                  <span className="text-[10px] text-gray-500 mb-1 px-1">
                    {isMine ? 'Tú' : 'Compañero'}
                  </span>
                  <div className={`px-4 py-2 rounded-2xl max-w-[85%] text-sm flex flex-col gap-2 ${
                    isMine 
                      ? 'bg-purple-600 text-white rounded-tr-sm' 
                      : 'bg-[#2e2d36] text-gray-200 rounded-tl-sm'
                  }`}>
                    {isPremium && msg.archivo_url && (
                      msg.archivo_tipo?.startsWith('image/') ? (
                        <img src={msg.archivo_url} alt="Adjunto" className="max-w-full rounded-lg" />
                      ) : (
                        <a href={msg.archivo_url} target="_blank" rel="noreferrer" className="flex items-center gap-2 bg-black/20 p-2 rounded-lg hover:bg-black/30 transition-colors">
                          <File size={16} />
                          <span className="truncate max-w-[150px]">Archivo adjunto</span>
                          <Download size={16} className="ml-auto" />
                        </a>
                      )
                    )}
                    {msg.contenido && <span>{msg.contenido}</span>}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleEnviarMensaje} className="p-3 border-t border-white/5 bg-white/5 flex flex-col gap-2">
            {archivoSeleccionado && (
              <div className="flex items-center gap-2 bg-purple-500/20 text-purple-300 p-2 rounded-lg text-xs">
                <File size={14} />
                <span className="truncate max-w-[150px]">{archivoSeleccionado.name}</span>
                <button type="button" onClick={() => setArchivoSeleccionado(null)} className="ml-auto hover:text-white">
                  <X size={14} />
                </button>
              </div>
            )}
            <div className="flex gap-2 items-center">
              {isPremium && (
                <button 
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-gray-400 hover:text-purple-400 p-2 rounded-full transition-colors"
                  disabled={subiendoArchivo}
                >
                  <Paperclip size={18} />
                </button>
              )}
              {isPremium && (
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  onChange={(e) => {
                    if (e.target.files[0]) setArchivoSeleccionado(e.target.files[0]);
                    e.target.value = null;
                  }}
                />
              )}
              <input
                type="text"
                value={nuevoMensaje}
                onChange={(e) => setNuevoMensaje(e.target.value)}
                placeholder="Escribe un mensaje..."
                disabled={subiendoArchivo}
                className="flex-1 bg-[#0f0e13] border border-[#2e2d36] rounded-full px-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 disabled:opacity-50"
              />
              <button 
                type="submit"
                disabled={(!nuevoMensaje.trim() && !archivoSeleccionado) || subiendoArchivo}
                className="bg-purple-600 hover:bg-purple-700 text-white p-2 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
              >
                <Send size={18} className={(nuevoMensaje.trim() || archivoSeleccionado) ? "translate-x-px -translate-y-px" : ""} />
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
}
