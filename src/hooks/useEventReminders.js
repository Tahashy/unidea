import { useEffect, useRef } from 'react';
import { getEventos } from '../lib/api/eventos';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export function useEventReminders() {
  const { user } = useAuth();
  const notifiedEvents = useRef(new Set());

  useEffect(() => {
    if (!user) return;

    // Pedir permiso para notificaciones nativas del navegador
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }

    const checkEvents = async () => {
      try {
        const eventos = await getEventos();
        const ahora = new Date();
        
        eventos.forEach(evento => {
          const fechaEvento = new Date(evento.fecha);
          const difMinutos = (fechaEvento - ahora) / (1000 * 60);

          // Si el evento es en los próximos 5 minutos o acaba de empezar (y no se ha notificado)
          if (difMinutos > 0 && difMinutos <= 5 && !notifiedEvents.current.has(evento.id)) {
            
            // Mostrar notificación nativa si tiene permisos
            if (Notification.permission === 'granted') {
              new Notification(`¡Recordatorio de ${evento.tipo}!`, {
                body: `${evento.titulo} comienza en ${Math.ceil(difMinutos)} minutos.`,
                icon: '/favicon.ico' // Asume un icono por defecto
              });
            } else {
              // Fallback a una alerta visual si se prefiere (opcional)
              toast.error(`¡Recordatorio! ${evento.titulo} comienza pronto.`, { icon: '🔔', duration: 10000 });
            }

            notifiedEvents.current.add(evento.id);
          }
        });
      } catch (error) {
        console.error("Error al revisar eventos para notificaciones:", error);
      }
    };

    // Revisar inmediatamente al montar
    checkEvents();

    // Revisar cada 1 minuto (60000 ms)
    const intervalId = setInterval(checkEvents, 60000);

    return () => clearInterval(intervalId);
  }, [user]);
}
