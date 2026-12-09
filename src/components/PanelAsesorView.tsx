import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Plus,
  Users,
  XCircle,
} from 'lucide-react';
import {
  EstadoReserva,
  Guia,
  NOMBRE_ASESOR,
  Reserva,
  formatearCOP,
  formatearFechaDDMMAAAA,
} from '../domain/models';

interface PanelAsesorViewProps {
  reservas: Reserva[];
  guias: Guia[];
  onAbrirReserva: (reserva: Reserva) => void;
  onNuevaSolicitud: () => void;
}

type FiltroEstado = 'Todas' | EstadoReserva;

function EtiquetaEstado({ estado }: { estado: EstadoReserva }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border ${
        estado === 'Confirmada'
          ? 'bg-emerald-50 border-[#1B7F3B]/30 text-[#1B7F3B]'
          : estado === 'Rechazada'
            ? 'bg-red-50 border-[#B00020]/30 text-[#B00020]'
            : 'bg-amber-50 border-[#B26A00]/30 text-[#B26A00]'
      }`}
    >
      {estado === 'Confirmada' ? (
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
      ) : estado === 'Rechazada' ? (
        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
      ) : (
        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
      )}
      <span>{estado}</span>
    </span>
  );
}

/**
 * Pantalla E: Panel del asesor con listado de reservas y agenda de guías.
 */
export function PanelAsesorView({
  reservas,
  guias,
  onAbrirReserva,
  onNuevaSolicitud,
}: PanelAsesorViewProps) {
  const [filtro, setFiltro] = useState<FiltroEstado>('Todas');

  const reservasFiltradas = reservas.filter((r) =>
    filtro === 'Todas' ? true : r.estado === filtro
  );

  const totalConfirmadas = reservas.filter(
    (r) => r.estado === 'Confirmada'
  ).length;
  const totalPendientes = reservas.filter(
    (r) => r.estado === 'Pendiente'
  ).length;

  return (
    <div className="space-y-6">
      <section
        aria-labelledby="titulo-panel-asesor"
        className="bg-white border border-slate-200 rounded-2xl shadow-xs p-5 sm:p-8 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <p className="text-xs font-medium text-[#1F4E79]">
              Gestión operativa · {NOMBRE_ASESOR}
            </p>
            <h1
              id="titulo-panel-asesor"
              className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#102338] tracking-tight"
            >
              Panel del asesor
            </h1>
            <p className="mt-1 text-sm text-slate-600 tabular-nums">
              {reservas.length} registradas · {totalConfirmadas} confirmadas ·{' '}
              {totalPendientes} pendientes
            </p>
          </div>

          {reservas.length > 0 && (
            <button
              type="button"
              onClick={onNuevaSolicitud}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1F4E79] hover:bg-[#173D60] rounded-lg shadow-xs cursor-pointer whitespace-nowrap shrink-0 self-start"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Nueva solicitud</span>
            </button>
          )}
        </div>

        {/* Filtros de estado */}
        <div
          role="group"
          aria-label="Filtrar reservas por estado"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
        >
          {(
            ['Todas', 'Confirmada', 'Pendiente', 'Rechazada'] as FiltroEstado[]
          ).map((estado) => (
            <button
              key={estado}
              type="button"
              onClick={() => setFiltro(estado)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                filtro === estado
                  ? 'bg-white text-[#1F4E79] shadow-xs'
                  : 'text-slate-600 hover:text-[#102338]'
              }`}
            >
              {estado}
            </button>
          ))}
        </div>

        {/* Listado de reservas */}
        {reservasFiltradas.length === 0 ? (
          <div className="p-8 text-center bg-[#F5F8FC] border border-slate-200 rounded-xl space-y-3">
            <p className="text-sm font-semibold text-[#102338]">
              {reservas.length === 0
                ? 'Aún no hay reservas registradas en la sesión.'
                : `No hay reservas en estado "${filtro}".`}
            </p>
            <p className="text-xs text-slate-600 max-w-md mx-auto">
              Registre una solicitud de viaje para visualizar su cotización,
              asignación de guía y estado en este panel.
            </p>
            {reservas.length === 0 && (
              <button
                type="button"
                onClick={onNuevaSolicitud}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1F4E79] hover:bg-[#173D60] rounded-lg cursor-pointer"
              >
                <span>Registrar primera solicitud</span>
              </button>
            )}
          </div>
        ) : (
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            {/* Vista móvil sin desbordamiento */}
            <ul className="md:hidden divide-y divide-slate-100">
              {reservasFiltradas.map((reserva) => (
                <li key={reserva.numero} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-[#1F4E79] tabular-nums">
                        Reserva #{reserva.numero}
                      </p>
                      <p className="text-sm font-semibold text-[#102338]">
                        {reserva.clienteNombre}
                      </p>
                    </div>
                    <EtiquetaEstado estado={reserva.estado} />
                  </div>
                  <div className="text-xs text-slate-600 space-y-1 tabular-nums">
                    <p>
                      Fechas: {formatearFechaDDMMAAAA(reserva.fechaInicio)} –{' '}
                      {formatearFechaDDMMAAAA(reserva.fechaFin)}
                    </p>
                    <p>
                      Guía:{' '}
                      {reserva.guiaAsignado
                        ? `${reserva.guiaAsignado.nombre} (${reserva.idiomaSolicitado ?? ''})`
                        : 'Sin asignar'}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-sm font-semibold text-[#102338] tabular-nums">
                      {formatearCOP(reserva.obtenerTotalCotizado())}
                    </span>
                    {reserva.estado !== 'Rechazada' && (
                      <button
                        type="button"
                        onClick={() => onAbrirReserva(reserva)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1F4E79] hover:underline cursor-pointer"
                      >
                        <span>Abrir</span>
                        <ExternalLink
                          className="w-3.5 h-3.5"
                          aria-hidden="true"
                        />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            {/* Vista escritorio */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th scope="col" className="py-3 px-4">
                      N.º
                    </th>
                    <th scope="col" className="py-3 px-4">
                      Cliente
                    </th>
                    <th scope="col" className="py-3 px-4">
                      Fechas
                    </th>
                    <th scope="col" className="py-3 px-4 text-right">
                      Total
                    </th>
                    <th scope="col" className="py-3 px-4">
                      Guía
                    </th>
                    <th scope="col" className="py-3 px-4">
                      Estado
                    </th>
                    <th scope="col" className="py-3 px-4 text-right">
                      Gestión
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {reservasFiltradas.map((reserva) => (
                    <tr key={reserva.numero} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 font-semibold text-[#1F4E79] tabular-nums whitespace-nowrap">
                        #{reserva.numero}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#102338]">
                          {reserva.clienteNombre}
                        </p>
                        <p className="text-xs text-slate-500">
                          {reserva.tematica} · {reserva.clienteContacto}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 tabular-nums whitespace-nowrap">
                        {formatearFechaDDMMAAAA(reserva.fechaInicio)} –{' '}
                        {formatearFechaDDMMAAAA(reserva.fechaFin)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-[#102338] tabular-nums whitespace-nowrap">
                        {formatearCOP(reserva.obtenerTotalCotizado())}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                        {reserva.guiaAsignado ? (
                          <span>
                            {reserva.guiaAsignado.nombre}
                            {reserva.idiomaSolicitado
                              ? ` (${reserva.idiomaSolicitado})`
                              : ''}
                          </span>
                        ) : (
                          <span className="text-slate-400">Sin asignar</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <EtiquetaEstado estado={reserva.estado} />
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {reserva.estado !== 'Rechazada' ? (
                          <button
                            type="button"
                            onClick={() => onAbrirReserva(reserva)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1F4E79] hover:underline cursor-pointer"
                          >
                            <span>Abrir</span>
                            <ExternalLink
                              className="w-3.5 h-3.5"
                              aria-hidden="true"
                            />
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Disponibilidad de guías */}
      <section
        aria-labelledby="titulo-guias"
        className="bg-white border border-slate-200 rounded-2xl shadow-xs p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-[#1F4E79]" aria-hidden="true" />
          <h2
            id="titulo-guias"
            className="font-display text-lg font-semibold text-[#102338]"
          >
            Guías registrados y fechas bloqueadas
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {guias.map((guia) => {
            const bloqueos = guia.obtenerBloqueos();
            return (
              <div
                key={guia.id}
                className="p-4 rounded-xl bg-[#F5F8FC] border border-slate-200/80 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#102338]">
                    {guia.nombre}
                  </p>
                  <p className="text-xs text-slate-600">
                    Idiomas: {guia.idiomas.join(', ')}
                  </p>
                </div>
                {bloqueos.length === 0 ? (
                  <p className="text-xs text-[#1B7F3B] font-medium">
                    Sin reservas confirmadas; disponible en cualquier fecha.
                  </p>
                ) : (
                  <ul className="space-y-1 text-xs text-slate-700 tabular-nums">
                    {bloqueos.map((b) => (
                      <li key={b.numeroReserva}>
                        Reserva #{b.numeroReserva}:{' '}
                        {formatearFechaDDMMAAAA(b.fechaInicio)} –{' '}
                        {formatearFechaDDMMAAAA(b.fechaFin)}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
