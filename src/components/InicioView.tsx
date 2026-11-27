import { ArrowRight } from 'lucide-react';
import {
  CATALOGO_DESTINOS,
  HERO_IMAGEN_URL,
  TEMATICAS_CATALOGO,
  Tematica,
  formatearCOP,
} from '../domain/models';
import { SafeImage } from './SafeImage';

interface InicioViewProps {
  onIrASolicitud: (opciones?: {
    tematica?: Tematica;
    destinoId?: string;
  }) => void;
}

/**
 * Pantalla A: Inicio.
 * Presenta el flujo de viaje a medida, las 5 temáticas y el catálogo de 6 destinos.
 */
export function InicioView({ onIrASolicitud }: InicioViewProps) {
  return (
    <div className="space-y-12 sm:space-y-16">
      {/* Sección principal (Hero) */}
      <section className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-medium text-[#1F4E79] mb-3">
              Gestión estructurada · Solicitud → Cotización → Confirmación
            </p>
            <h1
              style={{ textWrap: 'balance' }}
              className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-[1.15] tracking-tight text-[#102338]"
            >
              Crea un viaje único al corazón de Colombia
            </h1>
            <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-xl">
              Diseña tu itinerario personalizado eligiendo temática, fechas y
              destinos locales. Obtén una cotización transparente en pesos
              colombianos y confirmación directa con un guía especializado.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onIrASolicitud()}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm sm:text-base font-semibold text-white bg-[#1F4E79] hover:bg-[#173D60] rounded-lg shadow-xs cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Solicitar un viaje personalizado</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[240px] sm:min-h-[320px] lg:min-h-full bg-[#E8F0F8]">
            <SafeImage
              src={HERO_IMAGEN_URL}
              alt="Ilustración neutra de montañas andinas, palmas de cera y río en Colombia"
              fallbackTitle="Paisaje natural de Colombia"
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
          </div>
        </div>
      </section>

      {/* 5 Temáticas */}
      <section aria-labelledby="titulo-tematicas" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <h2
              id="titulo-tematicas"
              className="font-display text-2xl sm:text-[26px] font-semibold text-[#102338] tracking-tight"
            >
              Cinco temáticas de viaje
            </h2>
            <p className="mt-1 text-sm sm:text-base text-slate-600">
              Selecciona una temática para iniciar tu solicitud con ese enfoque.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {TEMATICAS_CATALOGO.map((tematica, indice) => (
            <button
              key={tematica.nombre}
              type="button"
              onClick={() => onIrASolicitud({ tematica: tematica.nombre })}
              className="group text-left bg-white border border-slate-200 hover:border-[#1F4E79] rounded-xl p-5 shadow-xs hover:shadow-sm flex flex-col justify-between cursor-pointer"
            >
              <div>
                <p className="text-xs font-medium text-slate-500 tabular-nums">
                  {String(indice + 1).padStart(2, '0')} · {tematica.enfoque}
                </p>
                <h3 className="mt-2 font-display text-lg font-semibold text-[#102338] group-hover:text-[#1F4E79]">
                  {tematica.nombre}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {tematica.descripcion}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F4E79]">
                <span>Elegir temática</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Catálogo de 6 destinos */}
      <section aria-labelledby="titulo-destinos" className="space-y-6">
        <div>
          <h2
            id="titulo-destinos"
            className="font-display text-2xl sm:text-[26px] font-semibold text-[#102338] tracking-tight"
          >
            Catálogo de destinos disponibles
          </h2>
          <p className="mt-1 text-sm sm:text-base text-slate-600">
            Cada tipo de destino aplica su propia regla de tarifa para calcular
            la cotización total.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {CATALOGO_DESTINOS.map((destino) => (
            <article
              key={destino.id}
              className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[4/3] bg-[#E8F0F8] overflow-hidden border-b border-slate-100">
                  <SafeImage
                    src={destino.imagenUrl}
                    alt={`Ilustración de reemplazo de ${destino.nombre}`}
                    fallbackTitle={destino.nombre}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                    <span>{destino.region}</span>
                    <span aria-hidden="true">·</span>
                    <span>{destino.tipo}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {destino.dias} {destino.dias === 1 ? 'día' : 'días'}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-[#102338]">
                    {destino.nombre}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {destino.resumen}
                  </p>
                </div>
              </div>

              <div className="px-5 py-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500">
                    {destino.obtenerReglaCosto()}
                  </p>
                  <p className="text-sm font-semibold text-[#1F4E79] tabular-nums">
                    {formatearCOP(destino.calcularCosto())}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onIrASolicitud({ destinoId: destino.id })}
                  className="px-3.5 py-2 text-xs font-semibold text-[#1F4E79] bg-white border border-[#1F4E79]/30 hover:bg-[#1F4E79] hover:text-white rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                >
                  Incluir
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
