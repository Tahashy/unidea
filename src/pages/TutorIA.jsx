import { useState } from 'react';
import { BrainCircuit, BookOpen, Calendar as CalendarIcon, FileText, CheckCircle2, ChevronRight, Loader2 } from 'lucide-react';

export function TutorIA() {
  const [activeTab, setActiveTab] = useState('quiz');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSimulate = () => {
    setLoading(true);
    setResult(null);
    
    // Simulate AI thinking time
    setTimeout(() => {
      setLoading(false);
      setResult(activeTab);
    }, 2500);
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl">
              <BrainCircuit size={24} className="text-white" />
            </div>
            Tutor de IA
          </h1>
          <p className="text-gray-400">Tu asistente personal potenciado por Inteligencia Artificial.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        
        {/* Sidebar Opciones IA */}
        <div className="glass-panel rounded-2xl border border-purple-500/30 flex flex-col overflow-hidden bg-purple-900/5 lg:col-span-1">
          <div className="p-4 border-b border-white/5">
            <h2 className="font-semibold text-white">¿En qué te ayudo hoy?</h2>
          </div>
          <div className="p-4 flex flex-col gap-3">
            <button 
              onClick={() => { setActiveTab('quiz'); setResult(null); }}
              className={`flex items-start gap-3 p-4 rounded-xl transition-all border text-left ${
                activeTab === 'quiz' ? 'bg-purple-500/20 border-purple-500/50 text-white' : 'border-white/5 text-gray-400 hover:bg-white/5'
              }`}
            >
              <BookOpen size={20} className={activeTab === 'quiz' ? 'text-purple-400' : ''} />
              <div>
                <h3 className="font-medium">Generador de Quizzes</h3>
                <p className="text-xs mt-1 opacity-80">Crea preguntas de práctica basadas en tus notas de clase.</p>
              </div>
            </button>
            
            <button 
              onClick={() => { setActiveTab('resumen'); setResult(null); }}
              className={`flex items-start gap-3 p-4 rounded-xl transition-all border text-left ${
                activeTab === 'resumen' ? 'bg-purple-500/20 border-purple-500/50 text-white' : 'border-white/5 text-gray-400 hover:bg-white/5'
              }`}
            >
              <FileText size={20} className={activeTab === 'resumen' ? 'text-pink-400' : ''} />
              <div>
                <h3 className="font-medium">Resumen de Apuntes</h3>
                <p className="text-xs mt-1 opacity-80">Pega un texto largo y te daré los puntos clave.</p>
              </div>
            </button>
            
            <button 
              onClick={() => { setActiveTab('horario'); setResult(null); }}
              className={`flex items-start gap-3 p-4 rounded-xl transition-all border text-left ${
                activeTab === 'horario' ? 'bg-purple-500/20 border-purple-500/50 text-white' : 'border-white/5 text-gray-400 hover:bg-white/5'
              }`}
            >
              <CalendarIcon size={20} className={activeTab === 'horario' ? 'text-purple-400' : ''} />
              <div>
                <h3 className="font-medium">Optimizador de Horario</h3>
                <p className="text-xs mt-1 opacity-80">Analizo tus exámenes y tareas para sugerirte cuándo estudiar.</p>
              </div>
            </button>
          </div>
        </div>

        {/* Panel Principal IA */}
        <div className="glass-panel rounded-2xl border border-white/5 flex flex-col overflow-hidden lg:col-span-2">
          {/* Header del Panel */}
          <div className="p-6 border-b border-white/5 flex justify-between items-center bg-[#0f0e13]">
            <h2 className="text-lg font-semibold text-white">
              {activeTab === 'quiz' && 'Generar Quiz Interactivo'}
              {activeTab === 'resumen' && 'Resumir Texto Largo'}
              {activeTab === 'horario' && 'Sugerencia de Estudio'}
            </h2>
            <button 
              onClick={handleSimulate}
              disabled={loading}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white px-5 py-2 rounded-xl font-medium transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Procesando...
                </>
              ) : (
                <>
                  <SparklesIcon size={18} />
                  Generar con IA
                </>
              )}
            </button>
          </div>
          
          {/* Contenido / Área de Trabajo */}
          <div className="flex-1 p-6 overflow-y-auto bg-[#16151a]/50">
            {!loading && !result && (
              <div className="h-full flex flex-col items-center justify-center text-center text-gray-500 space-y-4">
                <BrainCircuit size={48} className="text-gray-700 mb-2" />
                <p>Haz clic en "Generar con IA" en la esquina superior derecha<br/>para ver una simulación de esta funcionalidad.</p>
              </div>
            )}
            
            {loading && (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin"></div>
                <p className="text-purple-400 font-medium animate-pulse">Analizando tus datos académicos...</p>
              </div>
            )}
            
            {result === 'quiz' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="bg-purple-900/20 border border-purple-500/30 p-4 rounded-xl">
                  <h3 className="text-purple-300 font-semibold mb-2">Quiz Generado: Biología Celular</h3>
                  <p className="text-sm text-gray-300">Basado en tus eventos recientes y notas del curso.</p>
                </div>
                
                <div className="space-y-4">
                  <div className="bg-[#0f0e13] border border-[#2e2d36] p-5 rounded-xl">
                    <p className="text-white font-medium mb-4">1. ¿Cuál es la función principal de las mitocondrias?</p>
                    <div className="space-y-2">
                      <div className="p-3 border border-green-500/50 bg-green-500/10 rounded-lg text-gray-200 flex items-center gap-3">
                        <CheckCircle2 size={18} className="text-green-500" /> Producción de ATP (Energía)
                      </div>
                      <div className="p-3 border border-white/10 rounded-lg text-gray-400 flex items-center gap-3">
                        <div className="w-4 h-4 border border-gray-500 rounded-full"></div> Síntesis de proteínas
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-[#0f0e13] border border-[#2e2d36] p-5 rounded-xl">
                    <p className="text-white font-medium mb-4">2. ¿Qué estructura celular contiene la información genética?</p>
                    <div className="space-y-2">
                      <div className="p-3 border border-white/10 rounded-lg text-gray-400 flex items-center gap-3">
                        <div className="w-4 h-4 border border-gray-500 rounded-full"></div> Ribosomas
                      </div>
                      <div className="p-3 border border-purple-500/50 bg-purple-500/10 rounded-lg text-gray-200 flex items-center gap-3">
                        <div className="w-4 h-4 bg-purple-500 rounded-full border border-purple-500"></div> El Núcleo
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {result === 'resumen' && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="bg-[#0f0e13] border border-white/10 p-5 rounded-xl opacity-60">
                  <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Texto original simulado</p>
                  <p className="text-sm text-gray-400 line-clamp-3">El Renacimiento fue un amplio movimiento cultural que se produjo en Europa Occidental durante los siglos XV y XVI. Fue un período de transición entre la Edad Media y los inicios de la Edad Moderna. Sus principales exponentes se hallan en el campo de las artes, aunque también se produjo una renovación en las ciencias, tanto naturales como humanas. La ciudad de Florencia, en Italia, fue el lugar de nacimiento y desarrollo de este movimiento, que se extendió después por toda Europa...</p>
                </div>
                
                <div className="flex justify-center">
                  <ChevronRight className="text-purple-500 rotate-90" />
                </div>
                
                <div className="bg-purple-900/10 border border-purple-500/30 p-6 rounded-xl">
                  <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <SparklesIcon size={20} className="text-pink-400" />
                    Resumen Clave (3 Puntos)
                  </h3>
                  <ul className="space-y-3 text-gray-300">
                    <li className="flex items-start gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-2"></div>
                      <span><strong>Movimiento de transición:</strong> Ocurrió en Europa Occidental (siglos XV-XVI) entre la Edad Media y la Edad Moderna.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-2"></div>
                      <span><strong>Renovación interdisciplinaria:</strong> Destacó principalmente en las artes, pero también revolucionó las ciencias naturales y humanas.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-2"></div>
                      <span><strong>Origen:</strong> Nació en Florencia, Italia, y posteriormente se expandió por el resto de Europa.</span>
                    </li>
                  </ul>
                </div>
              </div>
            )}
            
            {result === 'horario' && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="bg-green-900/20 border border-green-500/30 p-4 rounded-xl flex items-center gap-3">
                  <CheckCircle2 size={24} className="text-green-500" />
                  <div>
                    <h3 className="text-green-400 font-medium">Horario Óptimo Generado</h3>
                    <p className="text-xs text-gray-400">He analizado que tienes un examen final de Matemáticas en 5 días.</p>
                  </div>
                </div>
                
                <div className="space-y-3 mt-6">
                  {[
                    { day: 'Lunes', time: '16:00 - 18:00', task: 'Revisar Álgebra Lineal' },
                    { day: 'Martes', time: '15:30 - 17:30', task: 'Resolver ejercicios prácticos (Cap. 4)' },
                    { day: 'Miércoles', time: '17:00 - 19:00', task: 'Repaso con grupo de estudio' },
                    { day: 'Jueves', time: '16:00 - 18:00', task: 'Simulacro de Examen' },
                  ].map((block, i) => (
                    <div key={i} className="flex bg-[#0f0e13] border border-[#2e2d36] rounded-xl overflow-hidden">
                      <div className="bg-purple-500/10 p-4 w-32 flex flex-col justify-center border-r border-white/5 text-center">
                        <span className="font-bold text-purple-300">{block.day}</span>
                        <span className="text-xs text-gray-500">{block.time}</span>
                      </div>
                      <div className="p-4 flex-1 flex items-center text-gray-200">
                        {block.task}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
          </div>
        </div>
      </div>
    </div>
  );
}

// Icono auxiliar
function SparklesIcon(props) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 24} height={props.size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props.className}>
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
      <path d="M5 3v4"/>
      <path d="M19 17v4"/>
      <path d="M3 5h4"/>
      <path d="M17 19h4"/>
    </svg>
  );
}
