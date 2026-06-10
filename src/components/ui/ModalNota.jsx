import { useState } from 'react';
import { X } from 'lucide-react';

export function ModalNota({ isOpen, onClose, onSubmit, cursosExistentes = [] }) {
  const [curso, setCurso] = useState('');
  const [nota, setNota] = useState('');
  const [peso, setPeso] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showDatalist, setShowDatalist] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!curso.trim() || !nota || !peso) {
      setError('Por favor completa todos los campos.');
      return;
    }

    const notaNum = parseFloat(nota);
    const pesoNum = parseFloat(peso);

    if (isNaN(notaNum) || isNaN(pesoNum) || pesoNum <= 0) {
      setError('Por favor ingresa números válidos.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await onSubmit(curso.trim(), notaNum, pesoNum);
      
      // Reset
      setCurso('');
      setNota('');
      setPeso('');
      onClose();
    } catch (err) {
      setError(err.message || 'Ha ocurrido un error');
    } finally {
      setLoading(false);
    }
  };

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

        <h2 className="text-xl font-bold text-white mb-2">Añadir Nota</h2>
        <p className="text-sm text-gray-400 mb-6">Registra tu calificación para calcular tu promedio.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <label className="block text-sm font-medium text-gray-300 mb-1">Curso</label>
            <input
              type="text"
              value={curso}
              onChange={(e) => {
                setCurso(e.target.value);
                setShowDatalist(true);
              }}
              onFocus={() => setShowDatalist(true)}
              onBlur={() => setTimeout(() => setShowDatalist(false), 200)}
              placeholder="Ej. Matemáticas"
              className="w-full bg-[#0f0e13] border border-[#2e2d36] rounded-xl px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-all"
              autoFocus
            />
            {showDatalist && cursosExistentes.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-[#16151a] border border-[#2e2d36] rounded-xl shadow-lg max-h-40 overflow-y-auto">
                {cursosExistentes
                  .filter(c => c.toLowerCase().includes(curso.toLowerCase()))
                  .map((c, i) => (
                    <div 
                      key={i} 
                      className="px-4 py-2 hover:bg-white/5 cursor-pointer text-gray-300"
                      onClick={() => {
                        setCurso(c);
                        setShowDatalist(false);
                      }}
                    >
                      {c}
                    </div>
                  ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Nota</label>
              <input
                type="number"
                step="0.1"
                value={nota}
                onChange={(e) => setNota(e.target.value)}
                placeholder="Ej. 15.5"
                className="w-full bg-[#0f0e13] border border-[#2e2d36] rounded-xl px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Peso (%)</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                max="100"
                value={peso}
                onChange={(e) => setPeso(e.target.value)}
                placeholder="Ej. 30"
                className="w-full bg-[#0f0e13] border border-[#2e2d36] rounded-xl px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-all"
              />
            </div>
          </div>

          {error && (
            <p className="text-red-400 text-sm bg-red-400/10 p-3 rounded-lg border border-red-400/20">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-4">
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
              disabled={loading}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {loading && (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
              )}
              Guardar Nota
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
