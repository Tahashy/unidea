import { useState, useEffect } from 'react';
import { X, Loader2, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { ModalConfirm } from './ModalConfirm';

export function ModalEvento({ isOpen, onClose, onSave, onDelete, eventoAEditar }) {
  const [titulo, setTitulo] = useState('');
  const [tipo, setTipo] = useState('clase');
  const [fecha, setFecha] = useState('');
  const [loading, setLoading] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (eventoAEditar) {
        setTitulo(eventoAEditar.titulo);
        setTipo(eventoAEditar.tipo);
        // Formatear la fecha para el input datetime-local (yyyy-MM-ddTHH:mm)
        setFecha(format(new Date(eventoAEditar.fecha), "yyyy-MM-dd'T'HH:mm"));
      } else {
        setTitulo('');
        setTipo('clase');
        setFecha('');
      }
      setShowConfirmDelete(false);
    }
  }, [isOpen, eventoAEditar]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const isoFecha = new Date(fecha).toISOString();
      
      if (eventoAEditar) {
        await onSave({ ...eventoAEditar, titulo, tipo, fecha: isoFecha });
        toast.success('Evento actualizado correctamente');
      } else {
        await onSave({ titulo, tipo, fecha: isoFecha });
        toast.success('Evento creado correctamente');
      }
      onClose();
    } catch (error) {
      console.error(error);
      toast.error('Error al guardar el evento');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      await onDelete(eventoAEditar.id);
      toast.success('Evento eliminado');
      onClose();
    } catch (error) {
      console.error(error);
      toast.error('Error al eliminar el evento');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="glass-panel p-6 rounded-2xl w-full max-w-md animate-in zoom-in-95 duration-200 shadow-2xl shadow-purple-900/20">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-white">
              {eventoAEditar ? 'Editar Evento' : 'Nuevo Evento'}
            </h2>
            <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
              <X size={24} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Título</label>
              <input
                type="text"
                required
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                className="w-full bg-[#0f0e13] border border-[#2e2d36] rounded-xl py-2 px-3 text-white focus:outline-none focus:border-purple-500 transition-colors"
                placeholder="Ej. Parcial de Matemáticas"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Tipo de Evento</label>
              <select
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                className="w-full bg-[#0f0e13] border border-[#2e2d36] rounded-xl py-2 px-3 text-white focus:outline-none focus:border-purple-500 transition-colors"
              >
                <option value="clase">Clase</option>
                <option value="tarea">Tarea</option>
                <option value="examen">Examen</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Fecha y Hora</label>
              <input
                type="datetime-local"
                required
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className="w-full bg-[#0f0e13] border border-[#2e2d36] rounded-xl py-2 px-3 text-white focus:outline-none focus:border-purple-500 transition-colors [color-scheme:dark]"
              />
            </div>

            <div className="pt-4 flex gap-3">
              {eventoAEditar && (
                <button
                  type="button"
                  onClick={() => setShowConfirmDelete(true)}
                  disabled={loading}
                  className="py-2 px-3 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-colors border border-red-500/20"
                  title="Eliminar evento"
                >
                  <Trash2 size={20} />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="flex-1 py-2 px-4 rounded-xl border border-[#2e2d36] text-gray-300 hover:bg-white/5 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-2 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-medium flex items-center justify-center gap-2 transition-colors"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : 'Guardar'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <ModalConfirm
        isOpen={showConfirmDelete}
        onClose={() => setShowConfirmDelete(false)}
        onConfirm={handleDelete}
        titulo="¿Eliminar Evento?"
        mensaje={`¿Estás seguro de que deseas eliminar "${eventoAEditar?.titulo}"? Esta acción no se puede deshacer.`}
        confirmText="Sí, eliminar"
        danger={true}
      />
    </>
  );
}
