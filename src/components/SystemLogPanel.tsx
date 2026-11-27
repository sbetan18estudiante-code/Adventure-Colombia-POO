import { useState } from 'react';
import { ChevronDown, ChevronUp, Terminal, Trash2 } from 'lucide-react';
import { MensajeSistemaUML } from '../domain/models';

interface SystemLogPanelProps {
  mensajes: MensajeSistemaUML[];
  onLimpiar: () => void;
}

/**
 * Panel plegable presente en las pantallas del flujo con la numeración
 * de mensajes del diagrama de secuencia UML.
 */
export function SystemLogPanel({ mensajes, onLimpiar }: SystemLogPanelProps) {
  const [abierto, setAbierto] = useState(false);

  return (
    <section
      aria-label="Registro de mensajes del sistema"
      className="mt-8 bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden"
    >
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-3.5 bg-slate-50/80 border-b border-slate-200/70">
        <button
          type="button"
          onClick={() => setAbierto((prev) => !prev)}
          aria-expanded={abierto}
          className="flex items-center gap-2.5 text-left text-sm font-semibold text-[#1F4E79] hover:text-[#163A5A] cursor-pointer"
        >
          <Terminal className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Registro de mensajes del sistema</span>
          <span className="text-xs font-mono font-normal text-slate-500 tabular-nums">
            ({mensajes.length} {mensajes.length === 1 ? 'evento' : 'eventos'})
          </span>
          {abierto ? (
            <ChevronUp className="w-4 h-4 text-slate-500" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" aria-hidden="true" />
          )}
        </button>

        {abierto && mensajes.length > 0 && (
          <button
            type="button"
            onClick={onLimpiar}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-[#B00020] hover:bg-red-50 rounded-md cursor-pointer whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Limpiar registro</span>
          </button>
        )}
      </div>

      {abierto && (
        <div className="p-4 sm:p-6 bg-white">
          {mensajes.length === 0 ? (
            <p className="text-sm text-slate-500">
              Aún no se han registrado mensajes del flujo UML. Registre una
              solicitud para iniciar la traza del sistema.
            </p>
          ) : (
            <ol className="divide-y divide-slate-100">
              {mensajes.map((item) => (
                <li
                  key={item.id}
                  className="py-2.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-xs sm:text-sm font-semibold text-[#1F4E79]">
                      {item.mensaje}
                    </span>
                    <p className="text-xs text-slate-600 mt-0.5 break-words">
                      {item.detalle}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                    {item.hora}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </section>
  );
}
