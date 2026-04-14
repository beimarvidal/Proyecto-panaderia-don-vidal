import { ArrowRight, Sparkles, Zap, Target, TrendingUp } from "lucide-react";

function HeroPanel() {
  return (
    <div className="group relative overflow-hidden rounded-3xl">
      {/* Fondo principal con gradiente */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" />
      
      {/* Efectos de luz animados */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-emerald-500/30 blur-3xl transition-all duration-1000 group-hover:bg-emerald-500/40" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-teal-500/20 blur-3xl transition-all duration-1000 group-hover:bg-teal-500/30" />
        <div className="absolute top-1/2 left-1/2 h-60 w-60 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/10 blur-3xl" />
      </div>

      {/* Patrón de grid */}
      <div 
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)`,
          backgroundSize: "24px 24px",
        }}
      />

      {/* Contenido */}
      <div className="relative p-8 lg:p-10">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          {/* Texto principal */}
          <div className="flex-1 max-w-2xl">
            {/* Badge */}
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 backdrop-blur-sm">
              <Sparkles size={14} className="text-emerald-400" />
              <span className="text-sm font-medium text-emerald-300">
                Producción Inteligente
              </span>
            </div>

            {/* Título */}
            <h2 className="text-3xl font-bold leading-tight text-white lg:text-4xl">
              Supervisa la producción y{" "}
              <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent">
                anticipa la demanda
              </span>{" "}
              del siguiente día
            </h2>

            {/* Descripción */}
            <p className="mt-4 text-lg text-slate-400">
              Integra producción diaria, control de lotes y proyecciones para tomar decisiones más rápidas y eficientes.
            </p>

            {/* Botones de acción */}
            <div className="mt-6 flex flex-wrap gap-3">
              <button className="group/btn inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-3 font-semibold text-white shadow-lg shadow-emerald-500/25 transition-all hover:shadow-xl hover:shadow-emerald-500/30 hover:-translate-y-0.5">
                <Zap size={18} />
                <span>Ver panel de control</span>
                <ArrowRight size={16} className="transition-transform group-hover/btn:translate-x-1" />
              </button>
              
              <button className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-800/50 px-6 py-3 font-semibold text-slate-300 backdrop-blur-sm transition-all hover:bg-slate-700/50 hover:text-white">
                <Target size={18} />
                <span>Proyecciones</span>
              </button>
            </div>
          </div>

          {/* Card de estadísticas */}
          <div className="relative">
            {/* Glow effect */}
            <div className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-emerald-500/20 to-teal-500/20 blur-2xl" />
            
            <div className="relative overflow-hidden rounded-2xl border border-slate-700/50 bg-slate-800/80 backdrop-blur-xl">
              {/* Header del card */}
              <div className="flex items-center gap-3 border-b border-slate-700/50 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white">
                  <TrendingUp size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Vista destacada</p>
                  <p className="font-semibold text-white">Panel estratégico</p>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 divide-x divide-slate-700/50">
                <div className="p-4">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Producción actual
                  </p>
                  <p className="mt-1 text-2xl font-bold text-white">
                    1,240
                    <span className="ml-1 text-sm font-normal text-slate-400">und</span>
                  </p>
                  <div className="mt-2 flex items-center gap-1 text-emerald-400">
                    <TrendingUp size={12} />
                    <span className="text-xs font-medium">+12.5%</span>
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Meta diaria
                  </p>
                  <p className="mt-1 text-2xl font-bold text-white">
                    1,500
                    <span className="ml-1 text-sm font-normal text-slate-400">und</span>
                  </p>
                  <div className="mt-2 flex items-center gap-1 text-amber-400">
                    <Target size={12} />
                    <span className="text-xs font-medium">82.6%</span>
                  </div>
                </div>
              </div>

              {/* Progress bar */}
              <div className="p-4 pt-0">
                <div className="h-2 overflow-hidden rounded-full bg-slate-700">
                  <div 
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-1000"
                    style={{ width: "82.6%" }}
                  />
                </div>
              </div>

              {/* Footer button */}
              <div className="border-t border-slate-700/50 p-4">
                <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500/10 to-teal-500/10 py-2.5 text-sm font-semibold text-emerald-400 transition-all hover:from-emerald-500/20 hover:to-teal-500/20">
                  <Sparkles size={14} />
                  <span>Experiencia visual mejorada</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HeroPanel;
