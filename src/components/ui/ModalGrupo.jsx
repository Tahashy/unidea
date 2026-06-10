import { useState } from 'react';
import { X } from 'lucide-react';

export function ModalGrupo({ isOpen, onClose, onSubmit, type }) {
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    try {
      setLoading(true);
      setError('');
      await onSubmit(inputValue.trim());
      setInputValue('');
      onClose();
    } catch (err) {
      setError(err.message || 'Ha ocurrido un error');
    } finally {
      setLoading(false);
    }
  };

  const title = type === 'crear' ? 'Crear Nuevo Grupo' : 'Unirse a un Grupo';
  const description = type === 'crear' 
    ? 'Ingresa un nombre para tu nuevo grupo de estudio.' 
    : 'Ingresa el código de 6 caracteres del grupo.';
  const placeholder = type === 'crear' ? 'Ej. Proyecto Final Física' : 'Ej. A1B2C3';
  const buttonText = type === 'crear' ? 'Crear Grupo' : 'Unirse';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="glass-panel relative w-full max-w-md rounded-2xl border border-white/10 bg-[#16151a]/95 p-6 shadow-2xl shadow-purple-900/20"
        onClick={e => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-white transition-colors"
        >
          <X size={20} />
        </button>

        <h2 className="text-xl font-bold text-white mb-2">{title}</h2>
        <p className="text-sm text-gray-400 mb-6">{description}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={placeholder}
              className="w-full bg-[#0f0e13] border border-[#2e2d36] rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
              autoFocus
            />
          </div>

          {error && (
            <p className="text-red-400 text-sm bg-red-400/10 p-3 rounded-lg border border-red-400/20">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!inputValue.trim() || loading}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
              ) : null}
              {buttonText}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
