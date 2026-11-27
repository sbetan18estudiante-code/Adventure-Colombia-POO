import { Check, Lock } from 'lucide-react';
import { PantallaActiva } from '../domain/models';

interface StepIndicatorProps {
  pantallaActiva: PantallaActiva;
  paso1Completado: boolean;
  paso2Habilitado: boolean;
  paso2Completado: boolean;
  paso3Habilitado: boolean;
  paso3Confirmado: boolean;
  onSeleccionarPaso: (paso: 'solicitud' | 'cotizacion' | 'confirmacion') => void;
}

/**
 * Indicador de pasos siempre visible (1. Solicitud, 2. Cotización, 3. Confirmación).
 * Mantiene los pasos 2 y 3 deshabilitados hasta completar el paso anterior.
 */
export function StepIndicator({
  pantallaActiva,
  paso1Completado,
  paso2Habilitado,
  paso2Completado,
  paso3Habilitado,
  paso3Confirmado,
  onSeleccionarPaso,
}: StepIndicatorProps) {
  const pasos: Array<{
    id: 'solicitud' | 'cotizacion' | 'confirmacion';
    numero: number;
    titulo: string;
    habilitado: boolean;
    completado: boolean;
  }> = [
    {
      id: 'solicitud',
      numero: 1,
      titulo: '1. Solicitud',
      habilitado: true,
      completado: paso1Completado,
    },
    {
      id: 'cotizacion',
      numero: 2,
      titulo: '2. Cotización',
      habilitado: paso2Habilitado,
      completado: paso2Completado,
    },
    {
      id: 'confirmacion',
      numero: 3,
      titulo: '3. Confirmación',
      habilitado: paso3Habilitado,
      completado: paso3Confirmado,
    },
  ];

  return (
    <div className="bg-[#EEF3FA] border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <ol
          aria-label="Pasos del proceso de reserva"
          className="grid grid-cols-3 gap-2 sm:gap-4"
        >
          {pasos.map((paso) => {
            const esActivo = pantallaActiva === paso.id;
            return (
              <li key={paso.id}>
                <button
                  type="button"
                  disabled={!paso.habilitado}
                  aria-disabled={!paso.habilitado}
                  aria-current={esActivo ? 'step' : undefined}
                  onClick={() => {
                    if (paso.habilitado) {
                      onSeleccionarPaso(paso.id);
                    }
                  }}
                  className={`w-full flex items-center justify-center sm:justify-start gap-2 px-2.5 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors ${
                    esActivo
                      ? 'bg-white border-[#1F4E79] text-[#1F4E79] font-semibold shadow-xs cursor-pointer'
                      : paso.habilitado
                        ? 'bg-white/80 border-slate-200 text-slate-700 hover:bg-white hover:border-[#1F4E79]/50 cursor-pointer'
                        : 'bg-slate-100/70 border-slate-200/70 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-md flex items-center justify-center text-[11px] font-semibold shrink-0 tabular-nums ${
                      paso.completado
                        ? 'bg-[#1B7F3B] text-white'
                        : esActivo
                          ? 'bg-[#1F4E79] text-white'
                          : paso.habilitado
                            ? 'bg-slate-200 text-slate-700'
                            : 'bg-slate-200/70 text-slate-400'
                    }`}
                  >
                    {paso.completado ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : !paso.habilitado ? (
                      <Lock className="w-3 h-3" aria-hidden="true" />
                    ) : (
                      paso.numero
                    )}
                  </span>
                  <span className="truncate whitespace-nowrap">
                    {paso.titulo}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
