import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, EffectFade } from "swiper/modules";
import {
  ArrowRight,
  BadgeDollarSign,
  Factory,
  ShoppingCart,
  TrendingUp,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-fade";

const slides = [
  {
    id: 1,
    eyebrow: "Ventas del día",
    title: "Controla las ventas diarias con una vista más visual y moderna",
    description:
      "Consulta movimientos comerciales, rendimiento de productos y resultados del día desde un solo panel.",
    primaryText: "Ir a ventas",
    primaryPath: "/sales",
    secondaryText: "Ver reportes",
    secondaryPath: "/reports",
    icon: BadgeDollarSign,
    stats: [
      { label: "Ingreso actual", value: "Bs 2,480" },
      { label: "Transacciones", value: "48" },
    ],
    gradient:
      "from-[#1E3A5F] via-[#27496d] to-[#10273f]",
  },
  {
    id: 2,
    eyebrow: "Producción inteligente",
    title: "Supervisa la producción y anticipa la demanda del siguiente día",
    description:
      "Integra producción diaria, control de lotes y proyecciones para tomar decisiones más rápidas.",
    primaryText: "Ir a producción",
    primaryPath: "/production",
    secondaryText: "Ver predicción",
    secondaryPath: "/predictions",
    icon: Factory,
    stats: [
      { label: "Producción actual", value: "1,240 und" },
      { label: "Meta diaria", value: "1,500 und" },
    ],
    gradient:
      "from-[#27496d] via-[#1E3A5F] to-[#0f172a]",
  },
  {
    id: 3,
    eyebrow: "Compras e inventario",
    title: "Mantén el abastecimiento bajo control con alertas y seguimiento",
    description:
      "Revisa compras recientes, stock crítico y acciones prioritarias sin salir del dashboard.",
    primaryText: "Ir a compras",
    primaryPath: "/purchases",
    secondaryText: "Ver insumos",
    secondaryPath: "/raw-materials",
    icon: ShoppingCart,
    stats: [
      { label: "Alertas activas", value: "6" },
      { label: "Compras semana", value: "Bs 4,250" },
    ],
    gradient:
      "from-[#1E3A5F] via-[#355c7d] to-[#D4A017]",
  },
];

function HeroCarousel() {
  const navigate = useNavigate();

  return (
    <div className="overflow-hidden rounded-[32px] shadow-[0_20px_60px_rgba(15,23,42,0.18)]">
      <Swiper
        modules={[Autoplay, Pagination, EffectFade]}
        effect="fade"
        loop={true}
        speed={900}
        autoplay={{
          delay: 4500,
          disableOnInteraction: false,
        }}
        pagination={{ clickable: true }}
        className="hero-swiper"
      >
        {slides.map((slide) => {
          const Icon = slide.icon;

          return (
            <SwiperSlide key={slide.id}>
              <div
                className={`relative overflow-hidden bg-gradient-to-r ${slide.gradient} p-8 text-white sm:p-10 lg:p-12`}
              >
                <div className="absolute inset-0 opacity-20">
                  <div className="absolute -left-10 top-10 h-40 w-40 rounded-full bg-white/20 blur-3xl" />
                  <div className="absolute right-0 top-0 h-56 w-56 rounded-full bg-[#F4E6B2]/20 blur-3xl" />
                  <div className="absolute bottom-0 left-1/3 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
                </div>

                <div className="relative grid items-center gap-8 lg:grid-cols-[1.4fr_0.8fr]">
                  <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-white/75 sm:text-sm">
                      {slide.eyebrow}
                    </p>

                    <h2 className="mt-4 max-w-3xl text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
                      {slide.title}
                    </h2>

                    <p className="mt-4 max-w-2xl text-sm leading-7 text-white/85 sm:text-base">
                      {slide.description}
                    </p>

                    <div className="mt-7 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => navigate(slide.primaryPath)}
                        className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-[#1E3A5F] shadow-lg transition hover:scale-[1.02]"
                      >
                        {slide.primaryText}
                        <ArrowRight size={18} />
                      </button>

                      <button
                        type="button"
                        onClick={() => navigate(slide.secondaryPath)}
                        className="rounded-2xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                      >
                        {slide.secondaryText}
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-4">
                    <div className="rounded-[28px] border border-white/20 bg-white/10 p-5 backdrop-blur-md">
                      <div className="flex items-center gap-3">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
                          <Icon size={28} />
                        </div>

                        <div>
                          <p className="text-sm text-white/75">Vista destacada</p>
                          <h3 className="text-xl font-bold">
                            Panel estratégico
                          </h3>
                        </div>
                      </div>

                      <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        {slide.stats.map((stat) => (
                          <div
                            key={stat.label}
                            className="rounded-2xl bg-black/10 p-4"
                          >
                            <p className="text-xs uppercase tracking-wide text-white/70">
                              {stat.label}
                            </p>
                            <p className="mt-2 text-xl font-extrabold">
                              {stat.value}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-100">
                        <TrendingUp size={14} />
                        Experiencia visual mejorada
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </div>
  );
}

export default HeroCarousel;