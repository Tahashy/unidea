import { AlertTriangle, X } from 'lucide-react';

export function ModalConfirm({ isOpen, onClose, onConfirm, titulo, mensaje, confirmText = "Confirmar", cancelText = "Cancelar", danger = false }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="glass-panel p-6 rounded-2xl w-full max-w-sm animate-in zoom-in-95 duration-200 shadow-2xl relative border border-white/10">
        <button 
          onClick={onClose} 
          className="absolute right-4 top-4 text-gray-400 hover:text-white transition-colors"
        >
          <X size={20} />
        </button>

        <div className="flex flex-col items-center text-center mt-2">
          <div className={`p-4 rounded-full mb-4 ${danger ? 'bg-red-500/20 text-red-500' : 'bg-purple-500/20 text-purple-500'}`}>
            <AlertTriangle size={32} />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">{titulo}</h2>
          <p className="text-gray-400 text-sm mb-6">{mensaje}</p>

          <div className="flex gap-3 w-full">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 px-4 rounded-xl border border-[#2e2d36] text-gray-300 hover:bg-white/5 transition-colors font-medium"
            >
              {cancelText}
            </button>
            <button
              onClick={() => {
                onConfirm();
                onClose();
              }}
              className={`flex-1 py-2.5 px-4 rounded-xl font-medium transition-colors ${
                danger 
                  ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20' 
                  : 'bg-purple-600 hover:bg-purple-700 text-white shadow-lg shadow-purple-500/20'
              }`}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
