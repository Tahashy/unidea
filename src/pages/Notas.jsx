import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ModalNota } from '../components/ui/ModalNota';
import { obtenerNotas, agregarNota, eliminarNota } from '../lib/api/notas';
import { GraduationCap, AlertTriangle, Plus, Trash2, TrendingUp, BookOpen, Target } from 'lucide-react';
import toast from 'react-hot-toast';

export function Notas() {
  const { user, isPremium } = useAuth();
  const [notas, setNotas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    cargarNotas();
  }, []);

  const cargarNotas = async () => {
    try {
      setLoading(true);
      const data = await obtenerNotas(user.id);
      setNotas(data);
    } catch (error) {
      console.error('Error al cargar notas:', error);
      toast.error('Error al cargar las notas');
    } finally {
      setLoading(false);
    }
  };

  const handleAgregarNota = async (curso, nota, peso) => {
    try {
      await agregarNota(user.id, curso, nota, peso);
      toast.success('Nota agregada correctamente');
      await cargarNotas();
    } catch (error) {
      toast.error('No se pudo agregar la nota');
      throw error;
    }
  };

  const handleEliminarNota = async (id) => {
    try {
      await eliminarNota(id);
      setNotas(prev => prev.filter(n => n.id !== id));
      toast.success('Nota eliminada');
    } catch (error) {
      console.error('Error al eliminar nota:', error);
      toast.error('Error al eliminar la nota');
    }
  };

  // Procesamiento de datos para agrupar por curso
  const cursosAgrupados = useMemo(() => {
    const grupos = {};
    notas.forEach(n => {
      if (!grupos[n.curso]) {
        grupos[n.curso] = {
          nombre: n.curso,
          notas: [],
          sumaPesos: 0,
          promedioPonderado: 0
        };
      }
      grupos[n.curso].notas.push(n);
      grupos[n.curso].sumaPesos += Number(n.peso);
    });

      // Calcular promedio ponderado para cada curso
    Object.values(grupos).forEach(curso => {
      let sumaPonderada = 0;
      curso.notas.forEach(n => {
        sumaPonderada += Number(n.nota) * (Number(n.peso) / 100);
      });
      
      curso.notaAcumulada = sumaPonderada;
      curso.pesoRestante = Math.max(0, 100 - curso.sumaPesos);
      
      // Si la suma de pesos es mayor a 0, proyectar el promedio actual
      // (asume que el peso restante se ponderará después, esto da el promedio actual basado en lo evaluado)
      const pesoTotalEvaluado = curso.sumaPesos / 100;
      curso.promedioPonderado = pesoTotalEvaluado > 0 ? (sumaPonderada / pesoTotalEvaluado) : 0;
    });

    return Object.values(grupos);
  }, [notas]);

  const cursosExistentes = useMemo(() => {
    return Array.from(new Set(notas.map(n => n.curso)));
  }, [notas]);

  // Promedio Global
  const promedioGlobal = useMemo(() => {
    if (cursosAgrupados.length === 0) return 0;
    const suma = cursosAgrupados.reduce((acc, c) => acc + c.promedioPonderado, 0);
    return suma / cursosAgrupados.length;
  }, [cursosAgrupados]);

  const cursosEnPeligro = cursosAgrupados.filter(c => c.promedioPonderado < 10.5).length;

  return (
    <div className="space-y-6 h-full flex flex-col">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Tus Notas</h1>
          <p className="text-gray-400">Controla tu rendimiento académico y promedios.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl font-medium transition-colors flex items-center gap-2"
        >
          <Plus size={18} />
          Añadir Nota
        </button>
      </header>

      {/* Tarjetas de Resumen */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-panel p-6 rounded-2xl border border-white/5 flex items-center gap-4">
          <div className="p-4 bg-purple-500/20 text-purple-400 rounded-xl">
            <GraduationCap size={32} />
          </div>
          <div>
            <p className="text-sm text-gray-400 font-medium">Promedio Global (Escala 20)</p>
            <h2 className="text-3xl font-bold text-white mt-1">
              {promedioGlobal > 0 ? promedioGlobal.toFixed(2) : '--'}
            </h2>
          </div>
        </div>
        
        <div className={`glass-panel p-6 rounded-2xl border flex items-center gap-4 ${cursosEnPeligro > 0 ? 'border-red-500/30 bg-red-500/5' : 'border-white/5'}`}>
          <div className={`p-4 rounded-xl ${cursosEnPeligro > 0 ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
            {cursosEnPeligro > 0 ? <AlertTriangle size={32} /> : <TrendingUp size={32} />}
          </div>
          <div>
            <p className="text-sm text-gray-400 font-medium">Estado Académico</p>
            <h2 className="text-xl font-bold text-white mt-1">
              {cursosEnPeligro > 0 
                ? `${cursosEnPeligro} curso(s) en peligro (< 10.5)` 
                : 'Todo en orden, ¡buen trabajo!'}
            </h2>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : cursosAgrupados.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center flex flex-col items-center border border-dashed border-[#2e2d36] min-h-[300px] justify-center">
          <BookOpen size={48} className="text-gray-600 mb-4" />
          <h3 className="text-xl font-semibold text-gray-300 mb-2">No hay notas registradas</h3>
          <p className="text-gray-500 max-w-md">Empieza a registrar tus calificaciones para llevar el control de tus promedios por curso y ver tus estadísticas.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {cursosAgrupados.map(curso => (
            <div key={curso.nombre} className="glass-panel rounded-2xl border border-white/5 overflow-hidden flex flex-col">
              <div className="p-5 border-b border-white/5 flex justify-between items-start bg-white/[0.02]">
                <div>
                  <h3 className="text-lg font-bold text-white">{curso.nombre}</h3>
                  <p className="text-sm text-gray-400">{curso.sumaPesos}% evaluado</p>
                </div>
                <div className={`px-3 py-1 rounded-lg font-bold text-lg border ${
                  curso.promedioPonderado >= 10.5 
                    ? 'bg-green-500/20 text-green-400 border-green-500/30' 
                    : 'bg-red-500/20 text-red-400 border-red-500/30'
                }`}>
                  {curso.promedioPonderado.toFixed(2)}
                </div>
              </div>
              
              <div className="p-5 flex-1 overflow-y-auto max-h-[300px]">
                <div className="space-y-3">
                  {curso.notas.map(nota => (
                    <div key={nota.id} className="flex items-center justify-between p-3 rounded-xl bg-[#0f0e13] border border-[#2e2d36] group hover:border-purple-500/30 transition-colors">
                      <div className="flex gap-4">
                        <div className="flex flex-col">
                          <span className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">Nota</span>
                          <span className={`font-bold ${nota.nota >= 10.5 ? 'text-gray-200' : 'text-red-400'}`}>{nota.nota}</span>
                        </div>
                        <div className="w-px bg-[#2e2d36]"></div>
                        <div className="flex flex-col">
                          <span className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">Peso</span>
                          <span className="text-gray-300">{nota.peso}%</span>
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => handleEliminarNota(nota.id)}
                        className="text-gray-500 hover:text-red-400 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all p-2 rounded-lg hover:bg-white/5"
                        title="Eliminar nota"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              
              {isPremium && curso.pesoRestante > 0 && (
                <div className="p-4 bg-purple-900/10 border-t border-purple-500/20 flex flex-col gap-3">
                  <div className="flex items-center gap-2 text-purple-300 mb-1">
                    <Target size={16} />
                    <span className="text-sm font-semibold">Simulador (Falta evaluar {curso.pesoRestante}%)</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Nota para aprobar (10.5)</span>
                    <NotaNecesaria target={10.5} acumulada={curso.notaAcumulada} restante={curso.pesoRestante} />
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Nota para un buen promedio (15.0)</span>
                    <NotaNecesaria target={15} acumulada={curso.notaAcumulada} restante={curso.pesoRestante} />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <ModalNota 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAgregarNota}
        cursosExistentes={cursosExistentes}
      />
    </div>
  );
}

// Componente auxiliar para el simulador
function NotaNecesaria({ target, acumulada, restante }) {
  const needed = (target - acumulada) / (restante / 100);
  
  if (needed > 20) {
    return <span className="font-bold text-red-400 bg-red-500/10 px-2 py-1 rounded">Imposible (&gt;20)</span>;
  }
  if (needed <= 0) {
    return <span className="font-bold text-green-400 bg-green-500/10 px-2 py-1 rounded">Logrado 🎉</span>;
  }
  
  return <span className="font-bold text-white bg-purple-500/20 px-2 py-1 rounded border border-purple-500/30">{needed.toFixed(2)}</span>;
}
