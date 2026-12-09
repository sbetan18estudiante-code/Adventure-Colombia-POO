import { useRef, useState } from 'react';
import { BrandLogo } from './components/BrandLogo';
import { ConfirmacionView } from './components/ConfirmacionView';
import { CotizacionView } from './components/CotizacionView';
import { Header } from './components/Header';
import { InicioView } from './components/InicioView';
import { PanelAsesorView } from './components/PanelAsesorView';
import { SolicitudView } from './components/SolicitudView';
import { StepIndicator } from './components/StepIndicator';
import { SystemLogPanel } from './components/SystemLogPanel';
import {
  AsesorDeViajes,
  DatosSolicitud,
  ErroresSolicitud,
  IdiomaGuia,
  PantallaActiva,
  Reserva,
  ResultadoConfirmacion,
  Tematica,
  sumarDiasISO,
} from './domain/models';

function crearDatosIniciales(
  tematica: Tematica = 'Descubrimiento',
  destinoIds: string[] = []
): DatosSolicitud {
  return {
    clienteNombre: '',
    tipoContacto: 'email',
    clienteContacto: '',
    fechaInicio: sumarDiasISO(30),
    fechaFin: sumarDiasISO(35),
    tematica,
    destinoIds,
  };
}

/**
 * Componente raíz de Aventure Colombia · Prototipo académico.
 * Coordina el flujo Solicitud -> Cotización -> Confirmación en memoria.
 */
export default function App() {
  const asesorRef = useRef<AsesorDeViajes>(new AsesorDeViajes());
  const asesor = asesorRef.current;

  const [, setVersion] = useState(0);
  const refrescar = () => setVersion((v) => v + 1);

  const [pantallaActiva, setPantallaActiva] =
    useState<PantallaActiva>('inicio');
  const [datosSolicitud, setDatosSolicitud] = useState<DatosSolicitud>(() =>
    crearDatosIniciales()
  );
  const [erroresSolicitud, setErroresSolicitud] = useState<ErroresSolicitud>(
    {}
  );

  const [numeroReservaActiva, setNumeroReservaActiva] = useState<number | null>(
    null
  );
  const [idiomaGuia, setIdiomaGuia] = useState<IdiomaGuia>('Español');
  const [resultadoConfirmacion, setResultadoConfirmacion] =
    useState<ResultadoConfirmacion | null>(null);

  const reservaActiva: Reserva | undefined =
    numeroReservaActiva !== null
      ? asesor.obtenerReserva(numeroReservaActiva)
      : undefined;

  // Control de habilitación de los pasos 2 y 3
  const paso2Habilitado = Boolean(
    reservaActiva && reservaActiva.estado !== 'Rechazada'
  );
  const paso3Habilitado = Boolean(
    reservaActiva &&
      reservaActiva.estado !== 'Rechazada' &&
      (reservaActiva.cotizacionAceptada ||
        reservaActiva.estado === 'Confirmada')
  );
  const paso3Confirmado = Boolean(
    reservaActiva && reservaActiva.estado === 'Confirmada'
  );

  const irASolicitudDesdeInicio = (opciones?: {
    tematica?: Tematica;
    destinoId?: string;
  }) => {
    setDatosSolicitud((prev) => {
      const destinosActualizados = opciones?.destinoId
        ? prev.destinoIds.includes(opciones.destinoId)
          ? prev.destinoIds
          : [...prev.destinoIds, opciones.destinoId]
        : prev.destinoIds;

      return {
        ...prev,
        tematica: opciones?.tematica ?? prev.tematica,
        destinoIds: destinosActualizados,
      };
    });
    setErroresSolicitud({});
    setPantallaActiva('solicitud');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNuevaSolicitud = () => {
    setDatosSolicitud(crearDatosIniciales());
    setErroresSolicitud({});
    setNumeroReservaActiva(null);
    setIdiomaGuia('Español');
    setResultadoConfirmacion(null);
    setPantallaActiva('solicitud');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRestablecerFormulario = () => {
    setDatosSolicitud(crearDatosIniciales());
    setErroresSolicitud({});
  };

  const handleLimpiarErrores = (campo?: keyof ErroresSolicitud) => {
    if (!campo) {
      setErroresSolicitud({});
      return;
    }
    setErroresSolicitud((prev) => {
      if (!prev[campo]) return prev;
      const copia = { ...prev };
      delete copia[campo];
      return copia;
    });
  };

  const handleValidarCampo = (
    campo: keyof ErroresSolicitud,
    datosActualizados: DatosSolicitud
  ) => {
    const todosLosErrores = asesor.validarSolicitud(datosActualizados);
    setErroresSolicitud((prev) => {
      const copia = { ...prev };
      if (todosLosErrores[campo]) {
        copia[campo] = todosLosErrores[campo];
      } else {
        delete copia[campo];
      }
      return copia;
    });
  };

  const handleRegistrarSolicitud = () => {
    const resultado = asesor.registrarSolicitud(datosSolicitud);
    if (!resultado.ok) {
      setErroresSolicitud(resultado.errores);
      return;
    }

    // Al registrar una nueva solicitud, se reinicia la pantalla 3
    setErroresSolicitud({});
    setNumeroReservaActiva(resultado.reserva.numero);
    setIdiomaGuia('Español');
    setResultadoConfirmacion(null);
    setPantallaActiva('cotizacion');
    refrescar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAceptarCotizacion = () => {
    if (!reservaActiva) return;
    asesor.aceptarCotizacion(reservaActiva.numero);
    setPantallaActiva('confirmacion');
    refrescar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRechazarYVolver = () => {
    if (reservaActiva) {
      asesor.rechazarCotizacion(reservaActiva.numero);
    }
    setNumeroReservaActiva(null);
    setIdiomaGuia('Español');
    setResultadoConfirmacion(null);
    setPantallaActiva('solicitud');
    refrescar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmarReserva = () => {
    if (!reservaActiva) return;
    const resultado = asesor.asignarGuiaYConfirmar(
      reservaActiva.numero,
      idiomaGuia
    );
    if (resultado) {
      setResultadoConfirmacion(resultado);
    }
    refrescar();
  };

  const handleCambiarFechasDesdeConfirmacion = () => {
    if (reservaActiva) {
      const esEmail = reservaActiva.clienteContacto.includes('@');
      setDatosSolicitud({
        clienteNombre: reservaActiva.clienteNombre,
        tipoContacto: esEmail ? 'email' : 'whatsapp',
        clienteContacto: reservaActiva.clienteContacto,
        fechaInicio: reservaActiva.fechaInicio,
        fechaFin: reservaActiva.fechaFin,
        tematica: reservaActiva.tematica,
        destinoIds: reservaActiva.destinos.map((d) => d.id),
      });
    }
    setErroresSolicitud({});
    setPantallaActiva('solicitud');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAbrirReservaDesdePanel = (reserva: Reserva) => {
    setNumeroReservaActiva(reserva.numero);
    setIdiomaGuia(reserva.idiomaSolicitado ?? 'Español');
    setResultadoConfirmacion(
      reserva.estado === 'Confirmada'
        ? {
            confirmada: true,
            yaEstabaConfirmada: true,
            estado: reserva.estado,
            guiaNombre: reserva.guiaAsignado?.nombre ?? null,
            mensajeEstado: `Reserva confirmada con ${reserva.guiaAsignado?.nombre ?? ''}.`,
            notificaciones: reserva.notificaciones,
          }
        : null
    );
    if (reserva.cotizacionAceptada || reserva.estado === 'Confirmada') {
      setPantallaActiva('confirmacion');
    } else {
      setPantallaActiva('cotizacion');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavegar = (destino: PantallaActiva) => {
    if (destino === 'cotizacion' && !paso2Habilitado) return;
    if (destino === 'confirmacion' && !paso3Habilitado) return;
    setPantallaActiva(destino);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FC] text-[#102338]">
      <Header
        pantallaActiva={pantallaActiva}
        cotizacionHabilitada={paso2Habilitado}
        confirmacionHabilitada={paso3Habilitado}
        totalReservas={asesor.reservas.length}
        onNavegar={handleNavegar}
      />

      <StepIndicator
        pantallaActiva={pantallaActiva}
        paso1Completado={paso2Habilitado}
        paso2Habilitado={paso2Habilitado}
        paso2Completado={paso3Habilitado}
        paso3Habilitado={paso3Habilitado}
        paso3Confirmado={paso3Confirmado}
        onSeleccionarPaso={(paso) => handleNavegar(paso)}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {pantallaActiva === 'inicio' && (
          <InicioView onIrASolicitud={irASolicitudDesdeInicio} />
        )}

        {pantallaActiva === 'solicitud' && (
          <SolicitudView
            datos={datosSolicitud}
            errores={erroresSolicitud}
            onCambiarDatos={setDatosSolicitud}
            onLimpiarErrores={handleLimpiarErrores}
            onValidarCampo={handleValidarCampo}
            onRegistrarSolicitud={handleRegistrarSolicitud}
            onRestablecerFormulario={handleRestablecerFormulario}
          />
        )}

        {pantallaActiva === 'cotizacion' && reservaActiva && (
          <CotizacionView
            reserva={reservaActiva}
            onAceptarCotizacion={handleAceptarCotizacion}
            onRechazarYVolver={handleRechazarYVolver}
          />
        )}

        {pantallaActiva === 'confirmacion' && reservaActiva && (
          <ConfirmacionView
            reserva={reservaActiva}
            idiomaSeleccionado={idiomaGuia}
            guiasParaIdioma={asesor.obtenerGuiasPorIdioma(idiomaGuia)}
            resultadoConfirmacion={resultadoConfirmacion}
            onCambiarIdioma={(nuevoIdioma) => {
              setIdiomaGuia(nuevoIdioma);
            }}
            onConfirmarReserva={handleConfirmarReserva}
            onCambiarFechas={handleCambiarFechasDesdeConfirmacion}
            onNuevaSolicitud={handleNuevaSolicitud}
          />
        )}

        {pantallaActiva === 'panel' && (
          <PanelAsesorView
            reservas={asesor.reservas}
            guias={asesor.guias}
            onAbrirReserva={handleAbrirReservaDesdePanel}
            onNuevaSolicitud={handleNuevaSolicitud}
          />
        )}

        <SystemLogPanel
          mensajes={[...asesor.mensajesSistema]}
          onLimpiar={() => {
            asesor.limpiarMensajesUML();
            refrescar();
          }}
        />
      </main>

      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-2 font-medium text-[#1F4E79]">
            <BrandLogo size="sm" />
            <span>Aventure Colombia · Prototipo académico</span>
          </span>
          <span>Prototipo académico no oficial</span>
        </div>
      </footer>
    </div>
  );
}
