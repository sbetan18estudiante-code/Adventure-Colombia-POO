import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Mail,
  Plus,
  UserCheck,
} from 'lucide-react';
import {
  Guia,
  IdiomaGuia,
  NotificacionEnviada,
  Reserva,
  ResultadoConfirmacion,
  formatearCOP,
  formatearFechaDDMMAAAA,
} from '../domain/models';

interface ConfirmacionViewProps {
  reserva: Reserva;
  idiomaSeleccionado: IdiomaGuia;
  guiasParaIdioma: Guia[];
  resultadoConfirmacion: ResultadoConfirmacion | null;
  onCambiarIdioma: (idioma: IdiomaGuia) => void;
  onConfirmarReserva: () => void;
  onNuevaSolicitud: () => void;
}

const IDIOMAS: IdiomaGuia[] = ['Español', 'Inglés', 'Francés'];

/**
 * Pantalla 3: Asignación de guía según idioma y confirmación con validación de fechas.
 */
export function ConfirmacionView({
  reserva,
  idiomaSeleccionado,
  guiasParaIdioma,
  resultadoConfirmacion,
  onCambiarIdioma,
  onConfirmarReserva,
  onNuevaSolicitud,
}: ConfirmacionViewProps) {
  const estaConfirmada = reserva.estado === 'Confirmada';
  const intentoConCruce =
    resultadoConfirmacion !== null && !resultadoConfirmacion.confirmada;

  const notificaciones: NotificacionEnviada[] =
    reserva.notificaciones.length > 0
      ? reserva.notificaciones
      : resultadoConfirmacion?.notificaciones ?? [];

  return (
    <section
      aria-labelledby="titulo-confirmacion"
      className="bg-white border border-slate-200 rounded-2xl shadow-xs p-5 sm:p-8 space-y-6"
    >
      {/* Cabecera */}
      <div className="border-b border-slate-200 pb-5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#1F4E79]">
            Paso 3 de 3 · Asignación de guía y notificación
          </p>
          <h1
            id="titulo-confirmacion"
            className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#102338] tracking-tight"
          >
            Confirmación de reserva #{reserva.numero}
          </h1>
          <p className="mt-1 text-sm text-slate-600 tabular-nums">
            {reserva.clienteNombre} ·{' '}
            {formatearFechaDDMMAAAA(reserva.fechaInicio)} –{' '}
            {formatearFechaDDMMAAAA(reserva.fechaFin)} ·{' '}
            <span className="font-semibold text-[#102338]">
              {formatearCOP(reserva.obtenerTotalCotizado())}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={onNuevaSolicitud}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-[#1F4E79] bg-[#F5F8FC] border border-[#1F4E79]/30 hover:bg-[#E7EFF9] rounded-lg cursor-pointer whitespace-nowrap shrink-0 self-start"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Nueva solicitud</span>
        </button>
      </div>

      {/* Selector de idioma del guía y botón de confirmación */}
      <div className="p-4 sm:p-5 rounded-xl bg-[#F5F8FC] border border-slate-200/90 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex-1 max-w-md">
          <label
            htmlFor="idiomaGuia"
            className="block text-sm font-semibold text-[#102338] mb-1.5"
          >
            Idioma preferido del guía
          </label>
          <select
            id="idiomaGuia"
            value={idiomaSeleccionado}
            disabled={estaConfirmada}
            onChange={(e) => onCambiarIdioma(e.target.value as IdiomaGuia)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-[#102338] disabled:bg-slate-100 disabled:text-slate-500"
          >
            {IDIOMAS.map((idioma) => (
              <option key={idioma} value={idioma}>
                {idioma}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-slate-600">
            Guías disponibles para {idiomaSeleccionado}:{' '}
            <span className="font-medium text-[#102338]">
              {guiasParaIdioma.map((g) => g.nombre).join(' / ')}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={onConfirmarReserva}
          disabled={estaConfirmada}
          className={`inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold rounded-lg shadow-xs whitespace-nowrap shrink-0 ${
            estaConfirmada
              ? 'bg-[#1B7F3B]/15 text-[#1B7F3B] border border-[#1B7F3B]/30 cursor-default'
              : 'bg-[#1F4E79] hover:bg-[#173D60] text-white cursor-pointer'
          }`}
        >
          <UserCheck className="w-4 h-4" aria-hidden="true" />
          <span>
            {estaConfirmada
              ? 'Reserva confirmada'
              : 'Asignar guía y confirmar reserva'}
          </span>
        </button>
      </div>

      {/* Estado de la reserva */}
      {estaConfirmada ? (
        <div
          role="status"
          className="p-5 rounded-xl bg-emerald-50/80 border border-[#1B7F3B]/35 text-[#145E2B] flex items-start gap-3.5"
        >
          <CheckCircle2
            className="w-6 h-6 text-[#1B7F3B] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-bold tracking-wide text-[#1B7F3B]">
              CONFIRMADA
            </p>
            <p className="mt-1 text-sm sm:text-base font-semibold text-[#102338]">
              Guía asignado: {reserva.guiaAsignado?.nombre}
            </p>
            <p className="mt-1 text-xs sm:text-sm text-slate-700">
              Las fechas del{' '}
              <span className="tabular-nums">
                {formatearFechaDDMMAAAA(reserva.fechaInicio)}
              </span>{' '}
              al{' '}
              <span className="tabular-nums">
                {formatearFechaDDMMAAAA(reserva.fechaFin)}
              </span>{' '}
              quedaron reservadas en el calendario del guía en idioma{' '}
              {reserva.idiomaSolicitado}.
            </p>
          </div>
        </div>
      ) : intentoConCruce ? (
        <div
          role="alert"
          className="p-5 rounded-xl bg-amber-50/90 border border-[#B26A00]/40 text-[#7A4900] flex items-start gap-3.5"
        >
          <AlertTriangle
            className="w-6 h-6 text-[#B26A00] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-bold tracking-wide text-[#B26A00]">
              PENDIENTE
            </p>
            <p className="mt-1 text-sm sm:text-base font-semibold text-[#102338]">
              El guía asignado no está disponible en esas fechas. Elija otro
              idioma o cambie las fechas.
            </p>
            <p className="mt-1 text-xs sm:text-sm text-slate-700">
              Puede seleccionar otro idioma en la lista superior y volver a
              presionar &ldquo;Asignar guía y confirmar reserva&rdquo;.
            </p>
          </div>
        </div>
      ) : (
        <div
          role="status"
          className="p-5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 flex items-start gap-3.5"
        >
          <Clock
            className="w-6 h-6 text-[#B26A00] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-bold tracking-wide text-[#B26A00]">
              PENDIENTE
            </p>
            <p className="mt-1 text-sm text-slate-700">
              Cotización aceptada. Seleccione el idioma preferido del guía y
              presione &ldquo;Asignar guía y confirmar reserva&rdquo; para
              validar disponibilidad.
            </p>
          </div>
        </div>
      )}

      {/* Cuadro de notificaciones enviadas */}
      <div className="border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
          <Mail className="w-4 h-4 text-[#1F4E79]" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-[#102338]">
            Notificaciones enviadas
          </h2>
        </div>

        <div className="p-4 sm:p-5">
          {notificaciones.length === 0 ? (
            <p className="text-sm text-slate-500">
              No se han enviado notificaciones aún. Las notificaciones al cliente
              y al guía se generan automáticamente al confirmar la reserva.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {notificaciones.map((notif, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-[#F5F8FC] border border-slate-200/80 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#1F4E79]">
                      Mensaje al {notif.destinatario.toLowerCase()}
                    </span>
                    <span className="text-xs font-mono text-slate-400 tabular-nums">
                      {notif.hora}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#102338]">
                    {notif.nombreDestinatario}{' '}
                    <span className="font-normal text-xs text-slate-500">
                      ({notif.canal})
                    </span>
                  </p>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {notif.contenido}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Botón inferior Nueva solicitud */}
      <div className="pt-2 border-t border-slate-200 flex justify-end">
        <button
          type="button"
          onClick={onNuevaSolicitud}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1F4E79] hover:bg-[#173D60] rounded-lg shadow-xs cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Nueva solicitud</span>
        </button>
      </div>
    </section>
  );
}
