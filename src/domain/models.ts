/**
 * Capa de dominio en memoria para el prototipo académico "Aventure Colombia".
 * Implementa polimorfismo para el cálculo de costos de destinos,
 * gestión de reservas consecutivas, validación de disponibilidad de guías
 * y registro secuencial de mensajes UML.
 */

export type Tematica =
  | 'Descubrimiento'
  | 'Familia'
  | 'Naturaleza'
  | 'Inmersión'
  | 'Senderismo';

export type IdiomaGuia = 'Español' | 'Inglés' | 'Francés';

export type EstadoReserva = 'Pendiente' | 'Confirmada' | 'Rechazada';

export type TipoDestino = 'Cultural' | 'Naturaleza' | 'Aventura';

export type PantallaActiva =
  | 'inicio'
  | 'solicitud'
  | 'cotizacion'
  | 'confirmacion'
  | 'panel';

export interface MensajeSistemaUML {
  id: number;
  codigo: string;
  mensaje: string;
  detalle: string;
  hora: string;
}

export interface NotificacionEnviada {
  destinatario: 'Cliente' | 'Guía';
  nombreDestinatario: string;
  canal: string;
  contenido: string;
  hora: string;
}

export type TipoContacto = 'email' | 'whatsapp';

export interface DatosSolicitud {
  clienteNombre: string;
  tipoContacto: TipoContacto;
  clienteContacto: string;
  fechaInicio: string;
  fechaFin: string;
  tematica: Tematica;
  destinoIds: string[];
}

export interface ErroresSolicitud {
  clienteNombre?: string;
  clienteContacto?: string;
  fechaInicio?: string;
  fechaFin?: string;
  destinoIds?: string;
}

export interface ItemCotizacion {
  destinoId: string;
  nombre: string;
  region: string;
  tipo: TipoDestino;
  dias: number;
  reglaCalculo: string;
  costo: number;
}

export interface ResultadoConfirmacion {
  confirmada: boolean;
  yaEstabaConfirmada: boolean;
  estado: EstadoReserva;
  guiaNombre: string | null;
  mensajeEstado: string;
  notificaciones: NotificacionEnviada[];
}

export const NOMBRE_ASESOR = 'Asesor de ejemplo';

export const HERO_IMAGEN_URL =
  '/src/assets/images/hero_colombia_landscape_1795139868823.jpg';

/**
 * Formatea valores numéricos en pesos colombianos con punto de miles (ej. $480.000 COP).
 */
export function formatearCOP(valor: number): string {
  const redondeado = Math.round(valor);
  const conPuntos = redondeado
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `$${conPuntos} COP`;
}

/**
 * Convierte una fecha ISO (AAAA-MM-DD) al formato local DD/MM/AAAA sin desfases horarios.
 */
export function formatearFechaDDMMAAAA(fechaISO: string): string {
  if (!fechaISO || !/^\d{4}-\d{2}-\d{2}$/.test(fechaISO)) {
    return fechaISO;
  }
  const [anio, mes, dia] = fechaISO.split('-');
  return `${dia}/${mes}/${anio}`;
}

/**
 * Retorna la fecha local actual en formato ISO (AAAA-MM-DD).
 */
export function obtenerFechaHoyISO(): string {
  return sumarDiasISO(0);
}

/**
 * Suma un número de días a la fecha local actual y retorna formato ISO (AAAA-MM-DD).
 */
export function sumarDiasISO(dias: number): string {
  const ahora = new Date();
  const fechaLocal = new Date(
    ahora.getFullYear(),
    ahora.getMonth(),
    ahora.getDate() + dias
  );
  const anio = fechaLocal.getFullYear();
  const mes = String(fechaLocal.getMonth() + 1).padStart(2, '0');
  const dia = String(fechaLocal.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

function obtenerHoraActual(): string {
  const ahora = new Date();
  return ahora.toLocaleTimeString('es-CO', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

/**
 * Clase base abstracta para el cálculo polimórfico de tarifas por tipo de destino.
 */
export abstract class Destino {
  public readonly id: string;
  public readonly nombre: string;
  public readonly region: string;
  public readonly tipo: TipoDestino;
  public readonly dias: number;
  public readonly imagenUrl: string;
  public readonly resumen: string;

  constructor(params: {
    id: string;
    nombre: string;
    region: string;
    tipo: TipoDestino;
    dias: number;
    imagenUrl: string;
    resumen: string;
  }) {
    this.id = params.id;
    this.nombre = params.nombre;
    this.region = params.region;
    this.tipo = params.tipo;
    this.dias = params.dias;
    this.imagenUrl = params.imagenUrl;
    this.resumen = params.resumen;
  }

  public abstract calcularCosto(): number;
  public abstract obtenerReglaCosto(): string;
}

/**
 * Destino cultural: el costo corresponde al valor fijo de entradas y recorridos patrimoniales.
 */
export class DestinoCultural extends Destino {
  private readonly costoEntradas: number;

  constructor(params: {
    id: string;
    nombre: string;
    region: string;
    dias: number;
    costoEntradas: number;
    imagenUrl: string;
    resumen: string;
  }) {
    super({ ...params, tipo: 'Cultural' });
    this.costoEntradas = params.costoEntradas;
  }

  public calcularCosto(): number {
    return this.costoEntradas;
  }

  public obtenerReglaCosto(): string {
    return `Entradas culturales (${formatearCOP(this.costoEntradas)})`;
  }
}

/**
 * Destino de naturaleza: el costo se calcula multiplicando la tarifa diaria por el número de días.
 */
export class DestinoNaturaleza extends Destino {
  private readonly tarifaPorDia: number;

  constructor(params: {
    id: string;
    nombre: string;
    region: string;
    dias: number;
    tarifaPorDia: number;
    imagenUrl: string;
    resumen: string;
  }) {
    super({ ...params, tipo: 'Naturaleza' });
    this.tarifaPorDia = params.tarifaPorDia;
  }

  public calcularCosto(): number {
    return this.tarifaPorDia * this.dias;
  }

  public obtenerReglaCosto(): string {
    return `${formatearCOP(this.tarifaPorDia)} × ${this.dias} día(s)`;
  }
}

/**
 * Destino de aventura: combina tarifa diaria por días más cargo fijo de equipo especializado.
 */
export class DestinoAventura extends Destino {
  private readonly tarifaPorDia: number;
  private readonly costoEquipo: number;

  constructor(params: {
    id: string;
    nombre: string;
    region: string;
    dias: number;
    tarifaPorDia: number;
    costoEquipo: number;
    imagenUrl: string;
    resumen: string;
  }) {
    super({ ...params, tipo: 'Aventura' });
    this.tarifaPorDia = params.tarifaPorDia;
    this.costoEquipo = params.costoEquipo;
  }

  public calcularCosto(): number {
    return this.tarifaPorDia * this.dias + this.costoEquipo;
  }

  public obtenerReglaCosto(): string {
    return `${formatearCOP(this.tarifaPorDia)} × ${this.dias} día(s) + equipo ${formatearCOP(this.costoEquipo)}`;
  }
}

export interface InfoTematica {
  nombre: Tematica;
  enfoque: string;
  descripcion: string;
}

export const TEMATICAS_CATALOGO: InfoTematica[] = [
  {
    nombre: 'Descubrimiento',
    enfoque: 'Patrimonio y contrastes regionales',
    descripcion:
      'Recorridos equilibrados por centros históricos, arquitectura colonial y paisajes emblemáticos.',
  },
  {
    nombre: 'Familia',
    enfoque: 'Ritmo cómodo y experiencias compartidas',
    descripcion:
      'Itinerarios con traslados accesibles, actividades educativas y jornadas adaptadas a todas las edades.',
  },
  {
    nombre: 'Naturaleza',
    enfoque: 'Ecosistemas y biodiversidad local',
    descripcion:
      'Exploración guiada de parques costeros, valles de palma de cera y reservas de bosque andino.',
  },
  {
    nombre: 'Inmersión',
    enfoque: 'Sabores, oficios y vida comunitaria',
    descripcion:
      'Encuentros con anfitriones locales, talleres artesanales y gastronomía tradicional de cada región.',
  },
  {
    nombre: 'Senderismo',
    enfoque: 'Rutas activas y miradores naturales',
    descripcion:
      'Caminatas de media y alta exigencia por cañones, caminos reales y senderos ecológicos.',
  },
];

export const CATALOGO_DESTINOS: Destino[] = [
  new DestinoCultural({
    id: 'cartagena',
    nombre: 'Cartagena de Indias',
    region: 'Caribe',
    dias: 2,
    costoEntradas: 180000,
    imagenUrl: '/src/assets/images/dest_cartagena_1795139869864.jpg',
    resumen: 'Ciudad amurallada, plazas históricas y patrimonio frente al mar Caribe.',
  }),
  new DestinoNaturaleza({
    id: 'tayrona',
    nombre: 'Parque Tayrona',
    region: 'Caribe',
    dias: 2,
    tarifaPorDia: 150000,
    imagenUrl: '/src/assets/images/dest_tayrona_1795139872213.jpg',
    resumen: 'Bahías de agua turquesa, senderos entre selva tropical y costa granítica.',
  }),
  new DestinoCultural({
    id: 'barichara',
    nombre: 'Barichara',
    region: 'Andina',
    dias: 1,
    costoEntradas: 90000,
    imagenUrl: '/src/assets/images/dest_barichara_1795139872952.jpg',
    resumen: 'Arquitectura en tapia pisada, calles empedradas y talleres de oficio tradicional.',
  }),
  new DestinoNaturaleza({
    id: 'cocora',
    nombre: 'Valle de Cocora',
    region: 'Andina',
    dias: 1,
    tarifaPorDia: 130000,
    imagenUrl: '/src/assets/images/dest_cocora_1795139871717.jpg',
    resumen: 'Paisaje cafetero de montaña entre bosques de niebla y palmas de cera.',
  }),
  new DestinoAventura({
    id: 'cano-cristales',
    nombre: 'Caño Cristales',
    region: 'Llanos',
    dias: 3,
    tarifaPorDia: 280000,
    costoEquipo: 120000,
    imagenUrl: '/src/assets/images/dest_cano_cristales_1795139871457.jpg',
    resumen: 'Río de pozos cristalinos, senderos en la serranía y expedición controlada.',
  }),
  new DestinoAventura({
    id: 'chicamocha',
    nombre: 'Cañón del Chicamocha',
    region: 'Andina',
    dias: 1,
    tarifaPorDia: 200000,
    costoEquipo: 80000,
    imagenUrl: '/src/assets/images/dest_chicamocha_1795139872013.jpg',
    resumen: 'Travesía de montaña por crestas áridas y miradores sobre el cañón.',
  }),
];

/**
 * Entidad Guía con control de idiomas y verificación de cruce de fechas confirmadas.
 */
export class Guia {
  public readonly id: string;
  public readonly nombre: string;
  public readonly idiomas: IdiomaGuia[];
  private reservasConfirmadas: Array<{
    numeroReserva: number;
    fechaInicio: string;
    fechaFin: string;
  }> = [];

  constructor(id: string, nombre: string, idiomas: IdiomaGuia[]) {
    this.id = id;
    this.nombre = nombre;
    this.idiomas = idiomas;
  }

  public hablaIdioma(idioma: IdiomaGuia): boolean {
    return this.idiomas.includes(idioma);
  }

  /**
   * Comprueba que el rango [fechaInicio, fechaFin] no se cruce con ninguna reserva confirmada.
   */
  public estaDisponible(
    fechaInicio: string,
    fechaFin: string,
    excluirReservaNumero?: number
  ): boolean {
    return !this.reservasConfirmadas.some((bloque) => {
      if (
        excluirReservaNumero !== undefined &&
        bloque.numeroReserva === excluirReservaNumero
      ) {
        return false;
      }
      return fechaInicio <= bloque.fechaFin && bloque.fechaInicio <= fechaFin;
    });
  }

  public bloquearFechas(
    numeroReserva: number,
    fechaInicio: string,
    fechaFin: string
  ): void {
    const yaRegistrada = this.reservasConfirmadas.some(
      (b) => b.numeroReserva === numeroReserva
    );
    if (!yaRegistrada) {
      this.reservasConfirmadas.push({ numeroReserva, fechaInicio, fechaFin });
    }
  }

  public obtenerBloqueos(): ReadonlyArray<{
    numeroReserva: number;
    fechaInicio: string;
    fechaFin: string;
  }> {
    return this.reservasConfirmadas;
  }
}

/**
 * Entidad Reserva que encapsula la cotización polimórfica, estado y notificaciones.
 */
export class Reserva {
  public readonly numero: number;
  public readonly clienteNombre: string;
  public readonly clienteContacto: string;
  public readonly fechaInicio: string;
  public readonly fechaFin: string;
  public readonly tematica: Tematica;
  public readonly destinos: Destino[];
  public estado: EstadoReserva = 'Pendiente';
  public cotizacionAceptada = false;
  public guiaAsignado: Guia | null = null;
  public idiomaSolicitado: IdiomaGuia | null = null;
  public notificaciones: NotificacionEnviada[] = [];

  private itemsCotizacion: ItemCotizacion[] = [];
  private totalCotizado = 0;

  constructor(params: {
    numero: number;
    clienteNombre: string;
    clienteContacto: string;
    fechaInicio: string;
    fechaFin: string;
    tematica: Tematica;
    destinos: Destino[];
  }) {
    this.numero = params.numero;
    this.clienteNombre = params.clienteNombre;
    this.clienteContacto = params.clienteContacto;
    this.fechaInicio = params.fechaInicio;
    this.fechaFin = params.fechaFin;
    this.tematica = params.tematica;
    this.destinos = params.destinos;
  }

  /**
   * Ejecuta calcularCosto() de manera polimórfica sobre cada destino seleccionado.
   */
  public generarCotizacion(): { items: ItemCotizacion[]; total: number } {
    this.itemsCotizacion = this.destinos.map((destino) => {
      const costo = destino.calcularCosto();
      return {
        destinoId: destino.id,
        nombre: destino.nombre,
        region: destino.region,
        tipo: destino.tipo,
        dias: destino.dias,
        reglaCalculo: destino.obtenerReglaCosto(),
        costo,
      };
    });

    this.totalCotizado = this.itemsCotizacion.reduce(
      (acumulado, item) => acumulado + item.costo,
      0
    );

    return {
      items: this.itemsCotizacion,
      total: this.totalCotizado,
    };
  }

  public obtenerItemsCotizacion(): ItemCotizacion[] {
    if (this.itemsCotizacion.length === 0) {
      this.generarCotizacion();
    }
    return this.itemsCotizacion;
  }

  public obtenerTotalCotizado(): number {
    if (this.itemsCotizacion.length === 0) {
      this.generarCotizacion();
    }
    return this.totalCotizado;
  }

  public aceptarCotizacion(): void {
    if (this.estado === 'Pendiente') {
      this.cotizacionAceptada = true;
    }
  }

  public rechazarCotizacion(): void {
    if (this.estado === 'Pendiente') {
      this.estado = 'Rechazada';
      this.cotizacionAceptada = false;
    }
  }

  /**
   * Confirma la reserva de forma idempotente si hay guía disponible;
   * de lo contrario mantiene el estado "Pendiente" para permitir reintento.
   */
  public confirmarConGuia(
    guiaDisponible: Guia | null,
    idioma: IdiomaGuia
  ): ResultadoConfirmacion {
    if (this.estado === 'Confirmada' && this.guiaAsignado) {
      return {
        confirmada: true,
        yaEstabaConfirmada: true,
        estado: this.estado,
        guiaNombre: this.guiaAsignado.nombre,
        mensajeEstado: `La reserva #${this.numero} ya fue confirmada previamente con ${this.guiaAsignado.nombre}.`,
        notificaciones: this.notificaciones,
      };
    }

    this.idiomaSolicitado = idioma;

    if (!guiaDisponible) {
      this.estado = 'Pendiente';
      this.guiaAsignado = null;
      return {
        confirmada: false,
        yaEstabaConfirmada: false,
        estado: this.estado,
        guiaNombre: null,
        mensajeEstado: `Ningún guía de ${idioma} está disponible en esas fechas. Elija otro idioma o cambie las fechas.`,
        notificaciones: [],
      };
    }

    this.guiaAsignado = guiaDisponible;
    this.estado = 'Confirmada';
    guiaDisponible.bloquearFechas(this.numero, this.fechaInicio, this.fechaFin);

    const hora = obtenerHoraActual();
    const resumenDestinos = this.destinos.map((d) => d.nombre).join(', ');
    const rangoFechas = `${formatearFechaDDMMAAAA(this.fechaInicio)} al ${formatearFechaDDMMAAAA(this.fechaFin)}`;

    this.notificaciones = [
      {
        destinatario: 'Cliente',
        nombreDestinatario: this.clienteNombre,
        canal: this.clienteContacto,
        contenido: `Reserva #${this.numero} confirmada del ${rangoFechas}. Temática: ${this.tematica}. Guía asignado: ${guiaDisponible.nombre} (${idioma}). Total cotizado: ${formatearCOP(this.obtenerTotalCotizado())}.`,
        hora,
      },
      {
        destinatario: 'Guía',
        nombreDestinatario: guiaDisponible.nombre,
        canal: `Idioma: ${idioma}`,
        contenido: `Nueva asignación confirmada para la reserva #${this.numero} (${this.clienteNombre}) del ${rangoFechas}. Destinos: ${resumenDestinos}.`,
        hora,
      },
    ];

    return {
      confirmada: true,
      yaEstabaConfirmada: false,
      estado: this.estado,
      guiaNombre: guiaDisponible.nombre,
      mensajeEstado: `Reserva confirmada con ${guiaDisponible.nombre} (${idioma}).`,
      notificaciones: this.notificaciones,
    };
  }
}

/**
 * Controlador principal AsesorDeViajes que coordina validaciones,
 * numeración consecutiva sin saltos, asignación de guías y traza UML.
 */
export class AsesorDeViajes {
  public readonly nombre = NOMBRE_ASESOR;
  public readonly guias: Guia[];
  public readonly reservas: Reserva[] = [];
  public readonly mensajesSistema: MensajeSistemaUML[] = [];

  private contadorReservas = 0;
  private contadorMensajes = 0;

  constructor() {
    this.guias = [
      new Guia('guia-a', 'Guía de ejemplo A', ['Español', 'Inglés']),
      new Guia('guia-b', 'Guía de ejemplo B', ['Español', 'Francés']),
    ];
  }

  public registrarMensajeUML(
    codigo: string,
    mensaje: string,
    detalle: string
  ): void {
    this.contadorMensajes += 1;
    this.mensajesSistema.push({
      id: this.contadorMensajes,
      codigo,
      mensaje,
      detalle,
      hora: obtenerHoraActual(),
    });
  }

  public limpiarMensajesUML(): void {
    this.mensajesSistema.length = 0;
  }

  public validarSolicitud(datos: DatosSolicitud): ErroresSolicitud {
    const errores: ErroresSolicitud = {};
    const hoy = obtenerFechaHoyISO();

    const nombreLimpio = datos.clienteNombre.trim();
    const regexNombre = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]+$/;
    if (!nombreLimpio) {
      errores.clienteNombre = 'El nombre del cliente es obligatorio.';
    } else if (!regexNombre.test(nombreLimpio)) {
      errores.clienteNombre =
        'El nombre solo debe contener letras y espacios (sin números ni símbolos).';
    } else if (nombreLimpio.replace(/\s+/g, '').length < 2) {
      errores.clienteNombre =
        'El nombre debe tener al menos 2 letras.';
    }

    const contactoLimpio = datos.clienteContacto.trim();
    if (datos.tipoContacto === 'email') {
      const regexEmail = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (!contactoLimpio) {
        errores.clienteContacto = 'El correo electrónico es obligatorio.';
      } else if (!regexEmail.test(contactoLimpio)) {
        errores.clienteContacto =
          'Ingrese un correo electrónico válido (ejemplo: nombre@dominio.com).';
      }
    } else {
      const regexSoloNumeros = /^\d+$/;
      if (!contactoLimpio) {
        errores.clienteContacto = 'El número de WhatsApp es obligatorio.';
      } else if (!regexSoloNumeros.test(contactoLimpio)) {
        errores.clienteContacto =
          'El número de WhatsApp debe contener únicamente dígitos numéricos.';
      } else if (contactoLimpio.length < 7 || contactoLimpio.length > 15) {
        errores.clienteContacto =
          'El número de WhatsApp debe tener entre 7 y 15 dígitos (ej. 3124567890).';
      }
    }

    const regexFechaISO = /^\d{4}-\d{2}-\d{2}$/;
    if (!datos.fechaInicio) {
      errores.fechaInicio = 'La fecha de inicio es obligatoria.';
    } else if (!regexFechaISO.test(datos.fechaInicio)) {
      errores.fechaInicio = 'La fecha de inicio no tiene un formato válido.';
    } else if (datos.fechaInicio < hoy) {
      errores.fechaInicio =
        'La fecha de inicio no puede ser anterior a la fecha actual.';
    }

    if (!datos.fechaFin) {
      errores.fechaFin = 'La fecha de fin es obligatoria.';
    } else if (!regexFechaISO.test(datos.fechaFin)) {
      errores.fechaFin = 'La fecha de fin no tiene un formato válido.';
    } else if (datos.fechaInicio && datos.fechaFin < datos.fechaInicio) {
      errores.fechaFin =
        'La fecha de fin no puede ser anterior a la fecha de inicio.';
    }

    const destinosValidos = datos.destinoIds.filter((id) =>
      CATALOGO_DESTINOS.some((d) => d.id === id)
    );
    if (destinosValidos.length === 0) {
      errores.destinoIds =
        'Seleccione al menos un destino del catálogo para continuar.';
    }

    return errores;
  }

  /**
   * Registra la solicitud solo si pasa todas las validaciones;
   * evita saltos en la numeración consecutiva (1, 2, 3...).
   */
  public registrarSolicitud(
    datos: DatosSolicitud
  ): { ok: true; reserva: Reserva } | { ok: false; errores: ErroresSolicitud } {
    const errores = this.validarSolicitud(datos);
    if (Object.keys(errores).length > 0) {
      return { ok: false, errores };
    }

    const destinosSeleccionados = CATALOGO_DESTINOS.filter((d) =>
      datos.destinoIds.includes(d.id)
    );

    this.contadorReservas += 1;
    const numeroReserva = this.contadorReservas;

    const reserva = new Reserva({
      numero: numeroReserva,
      clienteNombre: datos.clienteNombre.trim(),
      clienteContacto: datos.clienteContacto.trim(),
      fechaInicio: datos.fechaInicio,
      fechaFin: datos.fechaFin,
      tematica: datos.tematica,
      destinos: destinosSeleccionados,
    });

    this.registrarMensajeUML(
      '1',
      '1: Cliente.solicitar_viaje()',
      `Cliente: ${reserva.clienteNombre} · Temática: ${reserva.tematica} (${destinosSeleccionados.length} destino(s))`
    );
    this.registrarMensajeUML(
      '2',
      '2: AsesorDeViajes.registrar_solicitud()',
      `Validación exitosa por ${this.nombre}`
    );
    this.registrarMensajeUML(
      '3',
      '3: <<create>> Reserva',
      `Reserva #${reserva.numero} creada en estado "Pendiente"`
    );

    const cotizacion = reserva.generarCotizacion();
    this.registrarMensajeUML(
      '4',
      '4: Reserva.generar_cotizacion()',
      `Reserva #${reserva.numero} · ${cotizacion.items.length} ítem(s)`
    );
    this.registrarMensajeUML(
      '4.1.1',
      '4.1.1: calcular_costo()',
      `Polimorfismo aplicado (${cotizacion.items.map((i) => `${i.nombre}: ${formatearCOP(i.costo)}`).join(' + ')}) = ${formatearCOP(cotizacion.total)}`
    );

    this.reservas.push(reserva);
    return { ok: true, reserva };
  }

  public aceptarCotizacion(numeroReserva: number): Reserva | undefined {
    const reserva = this.obtenerReserva(numeroReserva);
    if (!reserva) return undefined;
    reserva.aceptarCotizacion();
    return reserva;
  }

  public rechazarCotizacion(numeroReserva: number): Reserva | undefined {
    const reserva = this.obtenerReserva(numeroReserva);
    if (!reserva) return undefined;
    reserva.rechazarCotizacion();
    return reserva;
  }

  public obtenerReserva(numeroReserva: number): Reserva | undefined {
    return this.reservas.find((r) => r.numero === numeroReserva);
  }

  public obtenerGuiasPorIdioma(idioma: IdiomaGuia): Guia[] {
    return this.guias.filter((g) => g.hablaIdioma(idioma));
  }

  /**
   * Elige el primer guía que habla el idioma solicitado y está disponible en las fechas del viaje.
   * Registra la comprobación de disponibilidad de cada guía evaluado como mensaje 5.1.
   * Si ninguno cumple, retorna null sin asignar guías de otro idioma.
   */
  public asignarGuia(
    idioma: IdiomaGuia,
    fechaInicio: string,
    fechaFin: string,
    excluirReservaNumero?: number
  ): Guia | null {
    const candidatos = this.obtenerGuiasPorIdioma(idioma);

    this.registrarMensajeUML(
      '5',
      '5: asignar_guia()',
      `Idioma solicitado: ${idioma} · Fechas: ${formatearFechaDDMMAAAA(fechaInicio)}–${formatearFechaDDMMAAAA(fechaFin)} · Candidatos: ${candidatos.map((c) => c.nombre).join(', ') || 'Ninguno'}`
    );

    let guiaSeleccionado: Guia | null = null;

    for (const candidato of candidatos) {
      const disponible = candidato.estaDisponible(
        fechaInicio,
        fechaFin,
        excluirReservaNumero
      );
      this.registrarMensajeUML(
        '5.1',
        '5.1: confirmar_disponibilidad()',
        `${candidato.nombre} (${candidato.idiomas.join(', ')}) → ${
          disponible
            ? 'Disponible en esas fechas'
            : 'Ocupado en esas fechas'
        }`
      );
      if (disponible) {
        guiaSeleccionado = candidato;
        break;
      }
    }

    if (candidatos.length === 0) {
      this.registrarMensajeUML(
        '5.1',
        '5.1: confirmar_disponibilidad()',
        `Ningún guía registrado habla ${idioma}`
      );
    }

    return guiaSeleccionado;
  }

  /**
   * Busca un guía que hable el idioma pedido y no tenga cruce de fechas.
   * Si la reserva ya fue confirmada previamente, mantiene idempotencia sin repetir mensajes ni notificaciones.
   */
  public asignarGuiaYConfirmar(
    numeroReserva: number,
    idiomaPreferido: IdiomaGuia
  ): ResultadoConfirmacion | null {
    const reserva = this.obtenerReserva(numeroReserva);
    if (!reserva) return null;

    if (reserva.estado === 'Confirmada') {
      return reserva.confirmarConGuia(reserva.guiaAsignado, idiomaPreferido);
    }

    const guiaDisponible = this.asignarGuia(
      idiomaPreferido,
      reserva.fechaInicio,
      reserva.fechaFin,
      reserva.numero
    );

    this.registrarMensajeUML(
      '6',
      '6: confirmar_reserva()',
      `Evaluando confirmación para Reserva #${reserva.numero}`
    );
    this.registrarMensajeUML(
      '6.1',
      '6.1: confirmar_disponibilidad()',
      guiaDisponible
        ? `Confirmación aprobada con ${guiaDisponible.nombre} (${formatearFechaDDMMAAAA(reserva.fechaInicio)}–${formatearFechaDDMMAAAA(reserva.fechaFin)})`
        : `Ningún guía de ${idiomaPreferido} disponible en ${formatearFechaDDMMAAAA(reserva.fechaInicio)}–${formatearFechaDDMMAAAA(reserva.fechaFin)}; la reserva continúa Pendiente`
    );

    const resultado = reserva.confirmarConGuia(guiaDisponible, idiomaPreferido);

    if (resultado.confirmada && !resultado.yaEstabaConfirmada) {
      this.registrarMensajeUML(
        '6.2/6.3',
        '6.2/6.3: notificar()',
        `Notificaciones enviadas a ${reserva.clienteNombre} y ${resultado.guiaNombre}`
      );
    }

    return resultado;
  }
}
