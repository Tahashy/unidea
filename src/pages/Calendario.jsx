import { useState, useEffect } from 'react';
import { format, startOfWeek, addDays, startOfMonth, endOfMonth, endOfWeek, isSameMonth, isSameDay, addMonths, subMonths, isToday } from 'date-fns';
import { es } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Plus, Loader2, Calendar as CalendarIcon, List } from 'lucide-react';
import { getEventos, createEvento } from '../lib/api/eventos';
import { ModalEvento } from '../components/ui/ModalEvento';

export function Calendario() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [eventos, setEventos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [eventoAEditar, setEventoAEditar] = useState(null);

  const fetchEventos = async () => {
    try {
      const data = await getEventos();
      setEventos(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEventos();
  }, []);

  const handleSaveEvento = async (eventoData) => {
    if (eventoAEditar) {
      // Import the updateEvento function locally if it's not imported at the top
      // Wait, we need to make sure updateEvento and deleteEvento are imported at the top.
      const { updateEvento } = await import('../lib/api/eventos');
      await updateEvento(eventoData.id, { titulo: eventoData.titulo, tipo: eventoData.tipo, fecha: eventoData.fecha });
    } else {
      await createEvento(eventoData);
    }
    await fetchEventos();
  };

  const handleDeleteEvento = async (id) => {
    const { deleteEvento } = await import('../lib/api/eventos');
    await deleteEvento(id);
    await fetchEventos();
  };

  const openNewEventModal = () => {
    setEventoAEditar(null);
    setIsModalOpen(true);
  };

  const openEditEventModal = (evento) => {
    setEventoAEditar(evento);
    setIsModalOpen(true);
  };

  // Lógica de generación de la cuadrícula del calendario
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const dateFormat = "d";
  const rows = [];
  let days = [];
  let day = startDate;
  let formattedDate = "";

  while (day <= endDate) {
    for (let i = 0; i < 7; i++) {
      formattedDate = format(day, dateFormat);
      const cloneDay = day;
      
      const dayEvents = eventos.filter(e => isSameDay(new Date(e.fecha), cloneDay));

      days.push(
        <div
          key={day}
          className={`min-h-[120px] p-2 border border-[#2e2d36]/50 transition-colors ${
            !isSameMonth(day, monthStart)
              ? "text-gray-600 bg-black/20"
              : isToday(day)
              ? "bg-purple-900/20 text-white"
              : "text-gray-300 hover:bg-white/5"
          }`}
        >
          <div className="flex justify-end">
            <span className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full ${isToday(day) ? 'bg-purple-500 text-white' : ''}`}>
              {formattedDate}
            </span>
          </div>
          <div className="mt-1 flex flex-col gap-1 overflow-y-auto max-h-[70px] hide-scrollbar">
            {dayEvents.map(ev => (
              <div 
                key={ev.id} 
                onClick={() => openEditEventModal(ev)}
                className={`text-xs px-2 py-1 rounded-md truncate font-medium border cursor-pointer hover:opacity-80 transition-opacity
                  ${ev.tipo === 'examen' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 
                    ev.tipo === 'tarea' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 
                    'bg-purple-500/10 text-purple-400 border-purple-500/20'}`}
                title={ev.titulo}
              >
                {format(new Date(ev.fecha), 'HH:mm')} - {ev.titulo}
              </div>
            ))}
          </div>
        </div>
      );
      day = addDays(day, 1);
    }
    rows.push(
      <div className="grid grid-cols-7" key={day}>
        {days}
      </div>
    );
    days = [];
  }

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  return (
    <div className="space-y-6 h-full flex flex-col pb-10">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Calendario</h1>
          <p className="text-gray-400">Gestiona tus clases, tareas y exámenes.</p>
        </div>
        <button 
          onClick={openNewEventModal}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20"
        >
          <Plus size={20} />
          Nuevo Evento
        </button>
      </header>

      <div className="glass-panel rounded-2xl overflow-hidden flex-1 flex flex-col shadow-xl">
        {/* Encabezado del mes */}
        <div className="p-4 sm:p-6 border-b border-[#2e2d36] flex items-center justify-between bg-black/20">
          <h2 className="text-xl sm:text-2xl font-bold text-white capitalize flex items-center gap-2">
            <CalendarIcon className="text-purple-500 lg:hidden" />
            {format(currentDate, 'MMMM yyyy', { locale: es })}
          </h2>
          <div className="flex gap-2">
            <button onClick={prevMonth} className="p-2 rounded-lg hover:bg-white/10 text-gray-300 transition-colors">
              <ChevronLeft size={24} />
            </button>
            <button onClick={nextMonth} className="p-2 rounded-lg hover:bg-white/10 text-gray-300 transition-colors">
              <ChevronRight size={24} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex-1 flex items-center justify-center min-h-[400px]">
            <Loader2 className="animate-spin text-purple-500" size={32} />
          </div>
        ) : (
          <div className="flex-1 flex flex-col">
            
            {/* VISTA ESCRITORIO (CUADRÍCULA) */}
            <div className="hidden lg:flex flex-col flex-1">
              {/* Días de la semana */}
              <div className="grid grid-cols-7 bg-[#1f1e24]/50 border-b border-[#2e2d36]">
                {['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'].map((d) => (
                  <div key={d} className="p-3 text-center text-sm font-semibold text-gray-400">
                    {d}
                  </div>
                ))}
              </div>
              <div className="flex-1 bg-[#1f1e24]/30">
                {rows}
              </div>
            </div>

            {/* VISTA MÓVIL (AGENDA) */}
            <div className="lg:hidden flex-1 flex flex-col bg-[#0f0e13]/50">
              <div className="p-4 flex items-center gap-2 text-gray-400 border-b border-[#2e2d36] bg-[#1f1e24]/50">
                <List size={18} />
                <span className="font-medium text-sm uppercase tracking-wider">Agenda del mes</span>
              </div>
              <div className="p-4 space-y-4 overflow-y-auto flex-1 max-h-[500px]">
                {eventos.filter(ev => isSameMonth(new Date(ev.fecha), currentDate)).length === 0 ? (
                  <div className="text-center py-10">
                    <p className="text-gray-500">No hay eventos programados este mes.</p>
                  </div>
                ) : (
                  eventos
                    .filter(ev => isSameMonth(new Date(ev.fecha), currentDate))
                    .sort((a, b) => new Date(a.fecha) - new Date(b.fecha))
                    .map(ev => (
                      <div 
                        key={ev.id} 
                        onClick={() => openEditEventModal(ev)}
                        className="bg-[#1f1e24] border border-[#2e2d36] rounded-xl p-4 flex items-center justify-between shadow-sm cursor-pointer hover:border-purple-500/50 transition-colors"
                      >
                        <div>
                          <p className="font-bold text-white text-lg">{ev.titulo}</p>
                          <p className="text-sm text-gray-400 capitalize mt-1">
                            {format(new Date(ev.fecha), 'EEEE d • HH:mm', { locale: es })}
                          </p>
                        </div>
                        <span className={`text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider border
                          ${ev.tipo === 'examen' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 
                            ev.tipo === 'tarea' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 
                            'bg-purple-500/10 text-purple-400 border-purple-500/20'}`}
                        >
                          {ev.tipo}
                        </span>
                      </div>
                    ))
                )}
              </div>
            </div>

          </div>
        )}
      </div>

      <ModalEvento 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSaveEvento} 
        onDelete={handleDeleteEvento}
        eventoAEditar={eventoAEditar}
      />
    </div>
  );
}
