import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PantallaActiva } from '../domain/models';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  pantallaActiva: PantallaActiva;
  cotizacionHabilitada: boolean;
  confirmacionHabilitada: boolean;
  totalReservas: number;
  onNavegar: (pantalla: PantallaActiva) => void;
}

/**
 * Barra superior de tres zonas (logo + marca textual, menú principal y acceso al Panel del asesor).
 * Mantiene los 4 enlaces solicitados sin repetir el botón "Nueva solicitud" en todas las pantallas.
 */
export function Header({
  pantallaActiva,
  cotizacionHabilitada,
  confirmacionHabilitada,
  totalReservas,
  onNavegar,
}: HeaderProps) {
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

  const enlaces: Array<{
    id: PantallaActiva;
    etiqueta: string;
    habilitado: boolean;
  }> = [
    { id: 'inicio', etiqueta: 'Inicio', habilitado: true },
    { id: 'solicitud', etiqueta: 'Solicitar viaje', habilitado: true },
    {
      id: 'cotizacion',
      etiqueta: 'Cotización',
      habilitado: cotizacionHabilitada,
    },
    {
      id: 'confirmacion',
      etiqueta: 'Confirmación',
      habilitado: confirmacionHabilitada,
    },
  ];

  const handleClickEnlace = (id: PantallaActiva, habilitado: boolean) => {
    if (!habilitado) return;
    onNavegar(id);
    setMenuMovilAbierto(false);
  };

  const etiquetaPanel =
    totalReservas > 0
      ? `Panel del asesor (${totalReservas})`
      : 'Panel del asesor';

  return (
    <header className="bg-white border-b border-slate-200/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zona 1: Logo + marca textual */}
        <button
          type="button"
          onClick={() => handleClickEnlace('inicio', true)}
          className="inline-flex items-center gap-2.5 font-display text-[13px] sm:text-base font-semibold tracking-tight text-[#1F4E79] hover:text-[#163A5A] text-left whitespace-nowrap shrink-0 cursor-pointer min-w-0 max-w-[275px] sm:max-w-none"
        >
          <BrandLogo size="md" />
          <span className="truncate">
            Aventure Colombia · Prototipo académico
          </span>
        </button>

        {/* Zona 2: Enlaces de navegación en escritorio */}
        <nav
          aria-label="Navegación principal"
          className="hidden lg:flex items-center gap-6 text-sm font-medium"
        >
          {enlaces.map((enlace) => {
            const activo = pantallaActiva === enlace.id;
            return (
              <button
                key={enlace.id}
                type="button"
                disabled={!enlace.habilitado}
                aria-disabled={!enlace.habilitado}
                aria-current={activo ? 'page' : undefined}
                onClick={() => handleClickEnlace(enlace.id, enlace.habilitado)}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  !enlace.habilitado
                    ? 'border-transparent text-slate-400 cursor-not-allowed'
                    : activo
                      ? 'border-[#1F4E79] text-[#1F4E79] font-semibold cursor-pointer'
                      : 'border-transparent text-slate-600 hover:text-[#1F4E79] hover:border-slate-300 cursor-pointer'
                }`}
              >
                {enlace.etiqueta}
              </button>
            );
          })}
        </nav>

        {/* Zona 3: Acceso al Panel del asesor */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            aria-current={pantallaActiva === 'panel' ? 'page' : undefined}
            onClick={() => handleClickEnlace('panel', true)}
            className={`hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer border ${
              pantallaActiva === 'panel'
                ? 'bg-[#1F4E79] text-white border-[#1F4E79]'
                : 'bg-[#F5F8FC] text-[#1F4E79] border-[#1F4E79]/30 hover:bg-[#E7EFF9]'
            }`}
          >
            {etiquetaPanel}
          </button>

          <button
            type="button"
            aria-label={menuMovilAbierto ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuMovilAbierto}
            onClick={() => setMenuMovilAbierto((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#1F4E79] hover:bg-[#F5F8FC] cursor-pointer"
          >
            {menuMovilAbierto ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Menú desplegable móvil (390 px) */}
      {menuMovilAbierto && (
        <nav
          aria-label="Navegación móvil"
          className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1"
        >
          {enlaces.map((enlace) => {
            const activo = pantallaActiva === enlace.id;
            return (
              <button
                key={enlace.id}
                type="button"
                disabled={!enlace.habilitado}
                aria-disabled={!enlace.habilitado}
                onClick={() => handleClickEnlace(enlace.id, enlace.habilitado)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between ${
                  !enlace.habilitado
                    ? 'text-slate-400 cursor-not-allowed'
                    : activo
                      ? 'bg-[#F5F8FC] text-[#1F4E79] font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>{enlace.etiqueta}</span>
                {!enlace.habilitado && (
                  <span className="text-xs text-slate-400">Bloqueado</span>
                )}
              </button>
            );
          })}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => handleClickEnlace('panel', true)}
              className={`w-full py-2.5 px-4 text-sm font-semibold rounded-lg border ${
                pantallaActiva === 'panel'
                  ? 'bg-[#1F4E79] text-white border-[#1F4E79]'
                  : 'bg-[#F5F8FC] text-[#1F4E79] border-[#1F4E79]/30 hover:bg-[#E7EFF9]'
              }`}
            >
              {etiquetaPanel}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
