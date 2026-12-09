import { FormEvent } from 'react';
import { AlertCircle, ArrowRight, RotateCcw } from 'lucide-react';
import {
  CATALOGO_DESTINOS,
  DatosSolicitud,
  ErroresSolicitud,
  NOMBRE_ASESOR,
  TEMATICAS_CATALOGO,
  Tematica,
  TipoContacto,
  formatearCOP,
  formatearFechaDDMMAAAA,
  obtenerFechaHoyISO,
} from '../domain/models';

interface SolicitudViewProps {
  datos: DatosSolicitud;
  errores: ErroresSolicitud;
  onCambiarDatos: (nuevosDatos: DatosSolicitud) => void;
  onLimpiarErrores: (campo?: keyof ErroresSolicitud) => void;
  onValidarCampo: (campo: keyof ErroresSolicitud, datosActualizados: DatosSolicitud) => void;
  onRegistrarSolicitud: () => void;
  onRestablecerFormulario: () => void;
}

/**
 * Pantalla 1: Solicitud de viaje personalizado.
 * Captura datos con validación estricta por tipo de campo (solo letras, email, solo numérico, fechas).
 */
export function SolicitudView({
  datos,
  errores,
  onCambiarDatos,
  onLimpiarErrores,
  onValidarCampo,
  onRegistrarSolicitud,
  onRestablecerFormulario,
}: SolicitudViewProps) {
  const hayErrores = Object.keys(errores).length > 0;
  const hoyISO = obtenerFechaHoyISO();

  const toggleDestino = (destinoId: string) => {
    const existe = datos.destinoIds.includes(destinoId);
    const destinoIds = existe
      ? datos.destinoIds.filter((id) => id !== destinoId)
      : [...datos.destinoIds, destinoId];
    const nuevosDatos = { ...datos, destinoIds };
    onCambiarDatos(nuevosDatos);
    onLimpiarErrores('destinoIds');
  };

  const cambiarTipoContacto = (tipoContacto: TipoContacto) => {
    if (tipoContacto === datos.tipoContacto) return;
    const contactoActual = datos.clienteContacto;
    const contactoAdaptado =
      tipoContacto === 'whatsapp' ? contactoActual.replace(/\D/g, '') : '';
    onCambiarDatos({
      ...datos,
      tipoContacto,
      clienteContacto: contactoAdaptado,
    });
    onLimpiarErrores('clienteContacto');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onRegistrarSolicitud();
  };

  return (
    <section
      aria-labelledby="titulo-solicitud"
      className="bg-white border border-slate-200 rounded-2xl shadow-xs p-5 sm:p-8"
    >
      <div className="border-b border-slate-200 pb-5 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-[#1F4E79]">
            Paso 1 de 3 · Registro de requerimiento
          </p>
          <h1
            id="titulo-solicitud"
            className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#102338] tracking-tight"
          >
            Solicitud de viaje personalizado
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-slate-600">
          Atiende: <span className="font-semibold text-[#102338]">{NOMBRE_ASESOR}</span>
        </p>
      </div>

      {hayErrores && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-xl bg-red-50 border border-[#B00020]/30 text-[#B00020] flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-sm">
            <p className="font-semibold">
              No se pudo registrar la solicitud. Revise los campos marcados:
            </p>
            <ul className="mt-1 list-disc list-inside space-y-0.5">
              {Object.values(errores).map((msg, idx) => (
                <li key={idx}>{msg}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Datos del cliente */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
          <div>
            <label
              htmlFor="clienteNombre"
              className="block text-sm font-semibold text-[#102338] mb-1.5"
            >
              Nombre del cliente <span className="text-[#B00020]">*</span>
            </label>
            <input
              id="clienteNombre"
              name="clienteNombre"
              type="text"
              autoComplete="name"
              maxLength={80}
              value={datos.clienteNombre}
              onChange={(e) => {
                const nuevos = { ...datos, clienteNombre: e.target.value };
                onCambiarDatos(nuevos);
                if (errores.clienteNombre) {
                  onValidarCampo('clienteNombre', nuevos);
                } else {
                  onLimpiarErrores('clienteNombre');
                }
              }}
              onBlur={() => onValidarCampo('clienteNombre', datos)}
              placeholder="Ej. Laura Valentina Gómez"
              aria-invalid={Boolean(errores.clienteNombre)}
              aria-describedby={
                errores.clienteNombre
                  ? 'error-clienteNombre'
                  : 'ayuda-clienteNombre'
              }
              className={`w-full px-3.5 py-2.5 rounded-lg border text-sm bg-white text-[#102338] placeholder:text-slate-400 ${
                errores.clienteNombre
                  ? 'border-[#B00020] bg-red-50/30'
                  : 'border-slate-300 hover:border-slate-400'
              }`}
            />
            {errores.clienteNombre ? (
              <p
                id="error-clienteNombre"
                className="mt-1.5 text-xs font-medium text-[#B00020]"
              >
                {errores.clienteNombre}
              </p>
            ) : (
              <p
                id="ayuda-clienteNombre"
                className="mt-1.5 text-xs text-slate-500"
              >
                Solo letras y espacios.
              </p>
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="clienteContacto"
                className="text-sm font-semibold text-[#102338]"
              >
                {datos.tipoContacto === 'email'
                  ? 'Correo electrónico'
                  : 'Número de WhatsApp'}{' '}
                <span className="text-[#B00020]">*</span>
              </label>

              <div
                role="group"
                aria-label="Tipo de contacto"
                className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200"
              >
                <button
                  type="button"
                  onClick={() => cambiarTipoContacto('email')}
                  aria-pressed={datos.tipoContacto === 'email'}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
                    datos.tipoContacto === 'email'
                      ? 'bg-white text-[#1F4E79] shadow-xs'
                      : 'text-slate-600 hover:text-[#102338]'
                  }`}
                >
                  Correo
                </button>
                <button
                  type="button"
                  onClick={() => cambiarTipoContacto('whatsapp')}
                  aria-pressed={datos.tipoContacto === 'whatsapp'}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
                    datos.tipoContacto === 'whatsapp'
                      ? 'bg-white text-[#1F4E79] shadow-xs'
                      : 'text-slate-600 hover:text-[#102338]'
                  }`}
                >
                  WhatsApp
                </button>
              </div>
            </div>

            {datos.tipoContacto === 'email' ? (
              <input
                id="clienteContacto"
                name="clienteContacto"
                type="email"
                inputMode="email"
                autoComplete="email"
                maxLength={120}
                value={datos.clienteContacto}
                onChange={(e) => {
                  const nuevos = { ...datos, clienteContacto: e.target.value };
                  onCambiarDatos(nuevos);
                  if (errores.clienteContacto) {
                    onValidarCampo('clienteContacto', nuevos);
                  } else {
                    onLimpiarErrores('clienteContacto');
                  }
                }}
                onBlur={() => onValidarCampo('clienteContacto', datos)}
                placeholder="Ej. laura.gomez@correo.com"
                aria-invalid={Boolean(errores.clienteContacto)}
                aria-describedby={
                  errores.clienteContacto
                    ? 'error-clienteContacto'
                    : 'ayuda-clienteContacto'
                }
                className={`w-full px-3.5 py-2.5 rounded-lg border text-sm bg-white text-[#102338] placeholder:text-slate-400 ${
                  errores.clienteContacto
                    ? 'border-[#B00020] bg-red-50/30'
                    : 'border-slate-300 hover:border-slate-400'
                }`}
              />
            ) : (
              <input
                id="clienteContacto"
                name="clienteContacto"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                pattern="[0-9]*"
                maxLength={15}
                value={datos.clienteContacto}
                onChange={(e) => {
                  // Restringe estrictamente a dígitos numéricos
                  const soloNumeros = e.target.value.replace(/\D/g, '');
                  const nuevos = { ...datos, clienteContacto: soloNumeros };
                  onCambiarDatos(nuevos);
                  if (errores.clienteContacto) {
                    onValidarCampo('clienteContacto', nuevos);
                  } else {
                    onLimpiarErrores('clienteContacto');
                  }
                }}
                onBlur={() => onValidarCampo('clienteContacto', datos)}
                placeholder="Ej. 3124567890"
                aria-invalid={Boolean(errores.clienteContacto)}
                aria-describedby={
                  errores.clienteContacto
                    ? 'error-clienteContacto'
                    : 'ayuda-clienteContacto'
                }
                className={`w-full px-3.5 py-2.5 rounded-lg border text-sm bg-white text-[#102338] placeholder:text-slate-400 tabular-nums ${
                  errores.clienteContacto
                    ? 'border-[#B00020] bg-red-50/30'
                    : 'border-slate-300 hover:border-slate-400'
                }`}
              />
            )}

            {errores.clienteContacto ? (
              <p
                id="error-clienteContacto"
                className="mt-1.5 text-xs font-medium text-[#B00020]"
              >
                {errores.clienteContacto}
              </p>
            ) : (
              <p
                id="ayuda-clienteContacto"
                className="mt-1.5 text-xs text-slate-500"
              >
                {datos.tipoContacto === 'email'
                  ? 'Formato esperado: usuario@dominio.com.'
                  : 'Solo números (entre 7 y 15 dígitos, sin espacios ni símbolos).'}
              </p>
            )}
          </div>
        </div>

        {/* Fechas y temática */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label
              htmlFor="fechaInicio"
              className="block text-sm font-semibold text-[#102338] mb-1.5"
            >
              Fecha de inicio <span className="text-[#B00020]">*</span>
            </label>
            <input
              id="fechaInicio"
              name="fechaInicio"
              type="date"
              min={hoyISO}
              value={datos.fechaInicio}
              onChange={(e) => {
                const nuevos = { ...datos, fechaInicio: e.target.value };
                onCambiarDatos(nuevos);
                onValidarCampo('fechaInicio', nuevos);
                if (errores.fechaFin) {
                  onValidarCampo('fechaFin', nuevos);
                }
              }}
              aria-invalid={Boolean(errores.fechaInicio)}
              aria-describedby={
                errores.fechaInicio ? 'error-fechaInicio' : 'ayuda-fechaInicio'
              }
              className={`w-full px-3.5 py-2.5 rounded-lg border text-sm bg-white text-[#102338] tabular-nums ${
                errores.fechaInicio
                  ? 'border-[#B00020] bg-red-50/30'
                  : 'border-slate-300 hover:border-slate-400'
              }`}
            />
            {errores.fechaInicio ? (
              <p
                id="error-fechaInicio"
                className="mt-1.5 text-xs font-medium text-[#B00020]"
              >
                {errores.fechaInicio}
              </p>
            ) : (
              <p
                id="ayuda-fechaInicio"
                className="mt-1.5 text-xs text-slate-500 tabular-nums"
              >
                Formato visualizado: {formatearFechaDDMMAAAA(datos.fechaInicio)}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="fechaFin"
              className="block text-sm font-semibold text-[#102338] mb-1.5"
            >
              Fecha de fin <span className="text-[#B00020]">*</span>
            </label>
            <input
              id="fechaFin"
              name="fechaFin"
              type="date"
              min={datos.fechaInicio || hoyISO}
              value={datos.fechaFin}
              onChange={(e) => {
                const nuevos = { ...datos, fechaFin: e.target.value };
                onCambiarDatos(nuevos);
                onValidarCampo('fechaFin', nuevos);
              }}
              aria-invalid={Boolean(errores.fechaFin)}
              aria-describedby={
                errores.fechaFin ? 'error-fechaFin' : 'ayuda-fechaFin'
              }
              className={`w-full px-3.5 py-2.5 rounded-lg border text-sm bg-white text-[#102338] tabular-nums ${
                errores.fechaFin
                  ? 'border-[#B00020] bg-red-50/30'
                  : 'border-slate-300 hover:border-slate-400'
              }`}
            />
            {errores.fechaFin ? (
              <p
                id="error-fechaFin"
                className="mt-1.5 text-xs font-medium text-[#B00020]"
              >
                {errores.fechaFin}
              </p>
            ) : (
              <p
                id="ayuda-fechaFin"
                className="mt-1.5 text-xs text-slate-500 tabular-nums"
              >
                Formato visualizado: {formatearFechaDDMMAAAA(datos.fechaFin)}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="tematica"
              className="block text-sm font-semibold text-[#102338] mb-1.5"
            >
              Temática
            </label>
            <select
              id="tematica"
              name="tematica"
              value={datos.tematica}
              onChange={(e) =>
                onCambiarDatos({
                  ...datos,
                  tematica: e.target.value as Tematica,
                })
              }
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 hover:border-slate-400 text-sm bg-white text-[#102338]"
            >
              {TEMATICAS_CATALOGO.map((t) => (
                <option key={t.nombre} value={t.nombre}>
                  {t.nombre}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-slate-500">
              {
                TEMATICAS_CATALOGO.find((t) => t.nombre === datos.tematica)
                  ?.enfoque
              }
            </p>
          </div>
        </div>

        {/* Selección múltiple de destinos */}
        <fieldset className="pt-2">
          <legend className="text-sm font-semibold text-[#102338] mb-2">
            Selección de destinos <span className="text-[#B00020]">*</span>
          </legend>
          <p className="text-xs text-slate-600 mb-3">
            Marque uno o varios destinos del catálogo para calcular la cotización
            del itinerario.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {CATALOGO_DESTINOS.map((destino) => {
              const seleccionado = datos.destinoIds.includes(destino.id);
              const inputId = `destino-${destino.id}`;
              return (
                <label
                  key={destino.id}
                  htmlFor={inputId}
                  className={`flex items-start justify-between gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    seleccionado
                      ? 'border-[#1F4E79] bg-[#F5F8FC]'
                      : errores.destinoIds
                        ? 'border-[#B00020]/40 bg-white hover:bg-slate-50'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <input
                      id={inputId}
                      type="checkbox"
                      checked={seleccionado}
                      onChange={() => toggleDestino(destino.id)}
                      className="mt-1 w-4 h-4 rounded border-slate-300 accent-[#1F4E79] cursor-pointer shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="block text-sm font-semibold text-[#102338]">
                        {destino.nombre} · {destino.tipo} · {destino.dias}{' '}
                        {destino.dias === 1 ? 'día' : 'días'}
                      </span>
                      <span className="block text-xs text-slate-500 mt-0.5">
                        Región {destino.region} · {destino.obtenerReglaCosto()}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-[#1F4E79] tabular-nums shrink-0">
                    {formatearCOP(destino.calcularCosto())}
                  </span>
                </label>
              );
            })}
          </div>

          {errores.destinoIds && (
            <p className="mt-2 text-xs font-medium text-[#B00020]">
              {errores.destinoIds}
            </p>
          )}
        </fieldset>

        {/* Acciones del formulario */}
        <div className="pt-4 border-t border-slate-200 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
          <button
            type="button"
            onClick={onRestablecerFormulario}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Limpiar formulario</span>
          </button>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#1F4E79] hover:bg-[#173D60] rounded-lg shadow-xs cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Registrar solicitud</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </form>
    </section>
  );
}
