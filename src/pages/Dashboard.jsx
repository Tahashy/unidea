import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getEventos } from '../lib/api/eventos';
import { obtenerNotas } from '../lib/api/notas';
import { supabase } from '../lib/supabase';
import { Link } from 'react-router-dom';
import { Calendar, CheckSquare, GraduationCap, ArrowRight } from 'lucide-react';

export function Dashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  
  const [eventosProximos, setEventosProximos] = useState(0);
  const [tareasPendientes, setTareasPendientes] = useState(0);
  const [promedioGeneral, setPromedioGeneral] = useState(null);

  useEffect(() => {
    cargarDatosDashboard();
  }, [user]);

  const cargarDatosDashboard = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      
      // 1. Obtener eventos próximos (fecha futura)
      const eventos = await getEventos();
      const ahora = new Date();
      const proximos = eventos.filter(e => new Date(e.fecha) >= ahora);
      setEventosProximos(proximos.length);

      // 2. Obtener tareas pendientes (por_hacer, en_progreso) de todos los grupos
      // El RLS ya asegura que solo vea las tareas de sus grupos
      const { data: tareas, error: errorTareas } = await supabase
        .from('tareas')
        .select('id')
        .in('estado', ['por_hacer', 'en_progreso']);
        
      if (!errorTareas && tareas) {
        setTareasPendientes(tareas.length);
      }

      // 3. Obtener notas y calcular promedio
      const notasData = await obtenerNotas(user.id);
      
      if (notasData && notasData.length > 0) {
        // Misma lógica de cálculo que en la página de Notas
        const grupos = {};
        notasData.forEach(n => {
          if (!grupos[n.curso]) {
            grupos[n.curso] = { notas: [], sumaPesos: 0, promedioPonderado: 0 };
          }
          grupos[n.curso].notas.push(n);
          grupos[n.curso].sumaPesos += Number(n.peso);
        });

        Object.values(grupos).forEach(curso => {
          let sumaPonderada = 0;
          curso.notas.forEach(n => {
            sumaPonderada += Number(n.nota) * (Number(n.peso) / 100);
          });
          const pesoTotalEvaluado = curso.sumaPesos / 100;
          curso.promedioPonderado = pesoTotalEvaluado > 0 ? (sumaPonderada / pesoTotalEvaluado) : 0;
        });

        const cursosTotales = Object.values(grupos);
        if (cursosTotales.length > 0) {
          const sumaTotal = cursosTotales.reduce((acc, c) => acc + c.promedioPonderado, 0);
          setPromedioGeneral(sumaTotal / cursosTotales.length);
        } else {
          setPromedioGeneral(null);
        }
      } else {
        setPromedioGeneral(null);
      }

    } catch (error) {
      console.error('Error al cargar datos del dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="glass-panel p-8 rounded-3xl border border-white/5 relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl opacity-50 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-64 h-64 bg-pink-500/10 rounded-full blur-3xl opacity-50 pointer-events-none"></div>
        
        <div className="relative z-10">
          <h1 className="text-4xl font-bold text-white mb-2">
            ¡Hola, {user?.user_metadata?.nombre?.split(' ')[0] || 'Estudiante'}! 👋
          </h1>
          <p className="text-gray-400 text-lg">Aquí tienes el resumen de tu actividad académica.</p>
        </div>
      </header>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <Link to="/calendario" className="glass-panel p-6 rounded-2xl border border-white/5 hover:border-purple-500/50 hover:bg-white/5 transition-all group flex flex-col justify-between min-h-[160px]">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-blue-500/20 text-blue-400 rounded-xl group-hover:scale-110 transition-transform">
                <Calendar size={24} />
              </div>
              <ArrowRight size={20} className="text-gray-500 group-hover:text-white transition-colors opacity-0 group-hover:opacity-100" />
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-300 mb-1">Próximos Eventos</h3>
              <p className="text-4xl font-bold text-white">{eventosProximos}</p>
            </div>
          </Link>

          <Link to="/equipos" className="glass-panel p-6 rounded-2xl border border-purple-500/30 hover:border-purple-500 hover:bg-purple-500/5 transition-all group flex flex-col justify-between min-h-[160px] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl -mr-10 -mt-10 group-hover:bg-purple-500/20 transition-colors"></div>
            <div className="flex justify-between items-start mb-4 relative z-10">
              <div className="p-3 bg-purple-500/20 text-purple-400 rounded-xl group-hover:scale-110 transition-transform">
                <CheckSquare size={24} />
              </div>
              <ArrowRight size={20} className="text-gray-500 group-hover:text-white transition-colors opacity-0 group-hover:opacity-100" />
            </div>
            <div className="relative z-10">
              <h3 className="text-lg font-medium text-gray-300 mb-1">Tareas Pendientes</h3>
              <p className="text-4xl font-bold text-purple-400">{tareasPendientes}</p>
            </div>
          </Link>

          <Link to="/notas" className="glass-panel p-6 rounded-2xl border border-white/5 hover:border-green-500/50 hover:bg-white/5 transition-all group flex flex-col justify-between min-h-[160px]">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-green-500/20 text-green-400 rounded-xl group-hover:scale-110 transition-transform">
                <GraduationCap size={24} />
              </div>
              <ArrowRight size={20} className="text-gray-500 group-hover:text-white transition-colors opacity-0 group-hover:opacity-100" />
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-300 mb-1">Promedio General</h3>
              <p className="text-4xl font-bold text-white">
                {promedioGeneral !== null ? promedioGeneral.toFixed(2) : '--'}
              </p>
            </div>
          </Link>

        </div>
      )}
    </div>
  );
}
