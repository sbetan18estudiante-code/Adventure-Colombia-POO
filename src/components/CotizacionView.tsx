import { ArrowLeft, CheckCircle2, Clock, XCircle } from 'lucide-react';
import {
  NOMBRE_ASESOR,
  Reserva,
  formatearCOP,
  formatearFechaDDMMAAAA,
} from '../domain/models';

interface CotizacionViewProps {
  reserva: Reserva;
  onAceptarCotizacion: () => void;
  onRechazarYVolver: () => void;
}

/**
 * Pantalla 2: Cotización generada polimórficamente por cada destino de la reserva.
 */
export function CotizacionView({
  reserva,
  onAceptarCotizacion,
  onRechazarYVolver,
}: CotizacionViewProps) {
  const items = reserva.obtenerItemsCotizacion();
  const totalCotizado = reserva.obtenerTotalCotizado();

  return (
    <section
      aria-labelledby="titulo-cotizacion"
      className="bg-white border border-slate-200 rounded-2xl shadow-xs p-5 sm:p-8 space-y-6"
    >
      {/* Cabecera */}
      <div className="border-b border-slate-200 pb-5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#1F4E79]">
            Paso 2 de 3 · Revisión económica del itinerario
          </p>
          <h1
            id="titulo-cotizacion"
            className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#102338] tracking-tight"
          >
            Cotización de reserva #{reserva.numero}
          </h1>
        </div>

        <div
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm font-semibold self-start ${
            reserva.estado === 'Confirmada'
              ? 'bg-emerald-50 border-[#1B7F3B]/30 text-[#1B7F3B]'
              : reserva.estado === 'Rechazada'
                ? 'bg-red-50 border-[#B00020]/30 text-[#B00020]'
                : 'bg-amber-50 border-[#B26A00]/30 text-[#B26A00]'
          }`}
        >
          {reserva.estado === 'Confirmada' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : reserva.estado === 'Rechazada' ? (
            <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>Estado: {reserva.estado}</span>
        </div>
      </div>

      {/* Resumen de la solicitud */}
      <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4 sm:p-5 bg-[#F5F8FC] border border-slate-200/80 rounded-xl">
        <div>
          <dt className="text-xs font-medium text-slate-500">N.º de reserva</dt>
          <dd className="mt-0.5 text-sm font-semibold text-[#102338] tabular-nums">
            #{reserva.numero}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-slate-500">Cliente</dt>
          <dd className="mt-0.5 text-sm font-semibold text-[#102338]">
            {reserva.clienteNombre}
          </dd>
          <dd className="text-xs text-slate-600">{reserva.clienteContacto}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-slate-500">Temática</dt>
          <dd className="mt-0.5 text-sm font-semibold text-[#102338]">
            {reserva.tematica}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-slate-500">Fechas</dt>
          <dd className="mt-0.5 text-sm font-semibold text-[#102338] tabular-nums">
            {formatearFechaDDMMAAAA(reserva.fechaInicio)} –{' '}
            {formatearFechaDDMMAAAA(reserva.fechaFin)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-slate-500">Asesor</dt>
          <dd className="mt-0.5 text-sm font-semibold text-[#102338]">
            {NOMBRE_ASESOR}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-slate-500">Estado actual</dt>
          <dd className="mt-0.5 text-sm font-semibold text-[#B26A00]">
            {reserva.estado}
          </dd>
        </div>
      </dl>

      {/* Desglose de destinos: vista móvil sin desbordamiento y tabla en escritorio */}
      <div className="border border-slate-200 rounded-xl overflow-hidden">
        {/* Vista móvil (390 px) */}
        <ul className="sm:hidden divide-y divide-slate-100">
          {items.map((item) => (
            <li key={item.destinoId} className="p-4 space-y-1.5">
              <div className="flex items-start justify-between gap-3">
                <p className="font-semibold text-sm text-[#102338]">
                  {item.nombre}
                </p>
                <p className="font-semibold text-sm text-[#102338] tabular-nums whitespace-nowrap shrink-0">
                  {formatearCOP(item.costo)}
                </p>
              </div>
              <p className="text-xs text-slate-600">
                {item.tipo} · {item.dias} {item.dias === 1 ? 'día' : 'días'} ·{' '}
                {item.region}
              </p>
              <p className="text-xs text-slate-500">{item.reglaCalculo}</p>
            </li>
          ))}
        </ul>

        {/* Vista tablet/escritorio (1440 px) */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th scope="col" className="py-3 px-4">
                  Destino
                </th>
                <th scope="col" className="py-3 px-4">
                  Tipo
                </th>
                <th scope="col" className="py-3 px-4 text-right">
                  Días
                </th>
                <th scope="col" className="py-3 px-4 text-right">
                  Costo
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {items.map((item) => (
                <tr key={item.destinoId} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-[#102338]">
                      {item.nombre}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {item.region} · {item.reglaCalculo}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                    {item.tipo}
                  </td>
                  <td className="py-3.5 px-4 text-right text-slate-700 tabular-nums whitespace-nowrap">
                    {item.dias}
                  </td>
                  <td className="py-3.5 px-4 text-right font-semibold text-[#102338] tabular-nums whitespace-nowrap">
                    {formatearCOP(item.costo)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Total cotizado destacado */}
        <div className="bg-[#EEF3FA] border-t border-slate-200 px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-[#1F4E79]">
              Total cotizado
            </p>
            <p className="text-xs text-slate-600">
              Suma de {items.length}{' '}
              {items.length === 1
                ? 'destino seleccionado'
                : 'destinos seleccionados'}
            </p>
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-[#1F4E79] tabular-nums">
            {formatearCOP(totalCotizado)}
          </p>
        </div>
      </div>

      {/* Botones de acción */}
      <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
        <button
          type="button"
          onClick={onRechazarYVolver}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#B00020] bg-white border border-[#B00020]/35 hover:bg-red-50 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Rechazar y volver</span>
        </button>

        <button
          type="button"
          onClick={onAceptarCotizacion}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#1F4E79] hover:bg-[#173D60] rounded-lg shadow-xs cursor-pointer whitespace-nowrap shrink-0"
        >
          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          <span>Aceptar cotización</span>
        </button>
      </div>
    </section>
  );
}
