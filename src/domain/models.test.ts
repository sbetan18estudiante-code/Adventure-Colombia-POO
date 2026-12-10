import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AsesorDeViajes,
  CATALOGO_DESTINOS,
  DatosSolicitud,
  formatearCOP,
  formatearFechaDDMMAAAA,
  sumarDiasISO,
} from './models.ts';

function crearSolicitudBase(
  sobreescribir: Partial<DatosSolicitud> = {}
): DatosSolicitud {
  return {
    clienteNombre: 'Laura Gómez',
    tipoContacto: 'email',
    clienteContacto: 'laura.gomez@correo.com',
    fechaInicio: sumarDiasISO(30),
    fechaFin: sumarDiasISO(35),
    tematica: 'Descubrimiento',
    destinoIds: ['cartagena', 'tayrona'],
    ...sobreescribir,
  };
}

test('1. Cálculo polimórfico por tipo de destino (Cultural, Naturaleza, Aventura)', () => {
  const cartagena = CATALOGO_DESTINOS.find((d) => d.id === 'cartagena')!;
  const tayrona = CATALOGO_DESTINOS.find((d) => d.id === 'tayrona')!;
  const cano = CATALOGO_DESTINOS.find((d) => d.id === 'cano-cristales')!;

  assert.equal(cartagena.calcularCosto(), 180000);
  assert.equal(tayrona.calcularCosto(), 300000);
  assert.equal(cano.calcularCosto(), 960000);
});

test('2. Formateo de moneda COP y fechas DD/MM/AAAA', () => {
  assert.equal(formatearCOP(480000), '$480.000 COP');
  assert.equal(formatearFechaDDMMAAAA('2026-12-09'), '09/12/2026');
});

test('3. Validación de campos obligatorios, correo electrónico y WhatsApp numérico', () => {
  const asesor = new AsesorDeViajes();

  const errNombre = asesor.validarSolicitud(
    crearSolicitudBase({ clienteNombre: 'Laura 123' })
  );
  assert.ok(errNombre.clienteNombre);

  const errEmail = asesor.validarSolicitud(
    crearSolicitudBase({ tipoContacto: 'email', clienteContacto: 'correo-invalido' })
  );
  assert.ok(errEmail.clienteContacto);

  const errWhatsapp = asesor.validarSolicitud(
    crearSolicitudBase({ tipoContacto: 'whatsapp', clienteContacto: '312abc' })
  );
  assert.ok(errWhatsapp.clienteContacto);

  const errDestino = asesor.validarSolicitud(
    crearSolicitudBase({ destinoIds: [] })
  );
  assert.ok(errDestino.destinoIds);
});

test('4. Validación de fechas (no anterior a hoy ni fin anterior a inicio)', () => {
  const asesor = new AsesorDeViajes();
  const errores = asesor.validarSolicitud(
    crearSolicitudBase({
      fechaInicio: sumarDiasISO(-1),
      fechaFin: sumarDiasISO(-3),
    })
  );
  assert.ok(errores.fechaInicio);
  assert.ok(errores.fechaFin);
});

test('5. Numeración consecutiva de reservas (1, 2, 3...) sin saltos ante errores', () => {
  const asesor = new AsesorDeViajes();

  const fallo = asesor.registrarSolicitud(
    crearSolicitudBase({ clienteNombre: '' })
  );
  assert.equal(fallo.ok, false);

  const r1 = asesor.registrarSolicitud(crearSolicitudBase());
  assert.equal(r1.ok, true);
  if (r1.ok) assert.equal(r1.reserva.numero, 1);

  const r2 = asesor.registrarSolicitud(
    crearSolicitudBase({ clienteNombre: 'Carlos Ruiz' })
  );
  assert.equal(r2.ok, true);
  if (r2.ok) assert.equal(r2.reserva.numero, 2);
});

test('6. Reserva nace en estado Pendiente con cotización total calculada', () => {
  const asesor = new AsesorDeViajes();
  const res = asesor.registrarSolicitud(crearSolicitudBase());
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.reserva.estado, 'Pendiente');
    assert.equal(res.reserva.obtenerTotalCotizado(), 480000);
  }
});

test('7. Confirmación exitosa bloquea fechas del guía y genera notificaciones', () => {
  const asesor = new AsesorDeViajes();
  const res = asesor.registrarSolicitud(crearSolicitudBase());
  assert.equal(res.ok, true);
  if (!res.ok) return;

  asesor.aceptarCotizacion(res.reserva.numero);
  const conf = asesor.asignarGuiaYConfirmar(res.reserva.numero, 'Español');
  assert.ok(conf);
  assert.equal(conf.confirmada, true);
  assert.equal(res.reserva.estado, 'Confirmada');
  assert.equal(res.reserva.guiaAsignado?.nombre, 'Guía de ejemplo A');
  assert.equal(res.reserva.notificaciones.length, 2);
});

test('8. Confirmar dos veces es idempotente y no duplica notificaciones', () => {
  const asesor = new AsesorDeViajes();
  const res = asesor.registrarSolicitud(crearSolicitudBase());
  assert.equal(res.ok, true);
  if (!res.ok) return;

  const primera = asesor.asignarGuiaYConfirmar(res.reserva.numero, 'Inglés');
  assert.equal(primera?.confirmada, true);
  assert.equal(primera?.yaEstabaConfirmada, false);

  const segunda = asesor.asignarGuiaYConfirmar(res.reserva.numero, 'Inglés');
  assert.equal(segunda?.confirmada, true);
  assert.equal(segunda?.yaEstabaConfirmada, true);
  assert.equal(res.reserva.estado, 'Confirmada');
  assert.equal(res.reserva.notificaciones.length, 2);
});

test('9. Reintento con otro idioma disponible (Francés -> Guía B) tras quedar Pendiente', () => {
  const asesor = new AsesorDeViajes();
  const r1 = asesor.registrarSolicitud(crearSolicitudBase());
  const r2 = asesor.registrarSolicitud(
    crearSolicitudBase({ clienteNombre: 'Mateo Silva' })
  );
  assert.equal(r1.ok && r2.ok, true);
  if (!r1.ok || !r2.ok) return;

  // Ocupa a Guía A en Inglés
  asesor.asignarGuiaYConfirmar(r1.reserva.numero, 'Inglés');

  // R2 pide Inglés en las mismas fechas -> queda Pendiente
  const intentoIngles = asesor.asignarGuiaYConfirmar(r2.reserva.numero, 'Inglés');
  assert.equal(intentoIngles?.confirmada, false);
  assert.equal(r2.reserva.estado, 'Pendiente');

  // Reintento con Francés -> asigna Guía B y confirma
  const intentoFrances = asesor.asignarGuiaYConfirmar(r2.reserva.numero, 'Francés');
  assert.equal(intentoFrances?.confirmada, true);
  assert.equal(r2.reserva.guiaAsignado?.nombre, 'Guía de ejemplo B');
  assert.equal(r2.reserva.estado, 'Confirmada');
});

test('10. Guía A ocupada y Guía B libre (ambas Español): asigna Guía B conservando fechas e idioma', () => {
  const asesor = new AsesorDeViajes();
  const fechaInicio = sumarDiasISO(30);
  const fechaFin = sumarDiasISO(35);

  const r1 = asesor.registrarSolicitud(
    crearSolicitudBase({ fechaInicio, fechaFin })
  );
  const r2 = asesor.registrarSolicitud(
    crearSolicitudBase({
      clienteNombre: 'Sofía Martínez',
      fechaInicio,
      fechaFin,
    })
  );
  assert.equal(r1.ok && r2.ok, true);
  if (!r1.ok || !r2.ok) return;

  // R1 ocupa a Guía A
  const c1 = asesor.asignarGuiaYConfirmar(r1.reserva.numero, 'Español');
  assert.equal(c1?.guiaNombre, 'Guía de ejemplo A');

  // R2 pide Español en las mismas fechas -> debe asignar Guía B y conservar fechas e idioma
  const c2 = asesor.asignarGuiaYConfirmar(r2.reserva.numero, 'Español');
  assert.equal(c2?.confirmada, true);
  assert.equal(c2?.guiaNombre, 'Guía de ejemplo B');
  assert.equal(r2.reserva.estado, 'Confirmada');
  assert.equal(r2.reserva.idiomaSolicitado, 'Español');
  assert.equal(r2.reserva.fechaInicio, fechaInicio);
  assert.equal(r2.reserva.fechaFin, fechaFin);

  // Verifica que el registro del sistema incluya mensajes 5.1 por cada guía comprobado
  const mensajes51 = asesor.mensajesSistema.filter((m) => m.codigo === '5.1');
  assert.ok(
    mensajes51.some((m) => m.detalle.includes('Guía de ejemplo A') && m.detalle.includes('Ocupado'))
  );
  assert.ok(
    mensajes51.some((m) => m.detalle.includes('Guía de ejemplo B') && m.detalle.includes('Disponible'))
  );
});

test('11. Ningún guía del idioma pedido está libre (Inglés con Guía A ocupada): retorna null y queda Pendiente', () => {
  const asesor = new AsesorDeViajes();
  const fechaInicio = sumarDiasISO(40);
  const fechaFin = sumarDiasISO(44);

  const r1 = asesor.registrarSolicitud(
    crearSolicitudBase({ fechaInicio, fechaFin })
  );
  const r2 = asesor.registrarSolicitud(
    crearSolicitudBase({
      clienteNombre: 'Andrés Morales',
      fechaInicio,
      fechaFin,
    })
  );
  assert.equal(r1.ok && r2.ok, true);
  if (!r1.ok || !r2.ok) return;

  // Guía A queda ocupada en esas fechas
  const c1 = asesor.asignarGuiaYConfirmar(r1.reserva.numero, 'Español');
  assert.equal(c1?.guiaNombre, 'Guía de ejemplo A');

  // Directamente asignarGuia('Inglés', fechas) debe devolver null y NO asignar Guía B (Francés/Español)
  const guiaEncontrado = asesor.asignarGuia('Inglés', fechaInicio, fechaFin, r2.reserva.numero);
  assert.equal(guiaEncontrado, null);

  // Al intentar confirmar en Inglés, permanece Pendiente conservando fechas e idioma Inglés
  const c2 = asesor.asignarGuiaYConfirmar(r2.reserva.numero, 'Inglés');
  assert.equal(c2?.confirmada, false);
  assert.equal(c2?.guiaNombre, null);
  assert.match(c2?.mensajeEstado ?? '', /Ningún guía de Inglés está disponible/i);
  assert.equal(r2.reserva.estado, 'Pendiente');
  assert.equal(r2.reserva.idiomaSolicitado, 'Inglés');
  assert.equal(r2.reserva.fechaInicio, fechaInicio);
  assert.equal(r2.reserva.fechaFin, fechaFin);
});
