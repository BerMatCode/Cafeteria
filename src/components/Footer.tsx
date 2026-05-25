import React from 'react';
import { Coffee, GitFork, Heart, Code2, Sparkles, MapPin } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-stone-950 text-stone-300 border-t border-stone-850 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Foot Grid details */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Identity column */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-lg">
                <Coffee className="h-5 w-5" />
              </div>
              <span className="text-lg font-black text-white font-sans tracking-tight">
                Café <span className="text-amber-500">Center</span>
              </span>
            </div>
            <p className="text-xs text-stone-400 leading-relaxed">
              El rincón favorito en Andahuaylas donde convergen el café de especialidad de altura, la heredad Chanka y los momentos inolvidables.
            </p>
          </div>

          {/* Location details */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-widest font-mono">Ubicación</h4>
            <div className="space-y-2 text-xs text-stone-400">
              <p className="flex items-start gap-1.5">
                <MapPin className="h-4 w-4 text-amber-500 shrink-0" />
                <span>Jr. Constitución 350, Andahuaylas, Apurímac, Perú.</span>
              </p>
              <p>A media cuadra de la Plaza Mayor.</p>
            </div>
          </div>

          {/* Quick Specialties list */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-widest font-mono">Recomendados</h4>
            <ul className="space-y-1.5 text-xs text-stone-400">
              <li>• Café Campiña Andina 🍊</li>
              <li>• Crumble de Pacucha con Arándanos 🌾</li>
              <li>• Pastel Rústico de Queso de Pampas 🧀</li>
              <li>• Infusión Sondor Sagrado 🍃</li>
            </ul>
          </div>

          {/* Developers Stamp */}
          <div className="space-y-4 bg-stone-900/40 p-5 rounded-2xl border border-white/5">
            <h4 className="text-xs font-bold text-amber-500 uppercase tracking-widest font-mono flex items-center gap-1">
              <Code2 className="h-4 w-4" />
              Developer Stamp
            </h4>
            <div className="space-y-1">
              <p className="text-xs text-stone-200 font-sans font-bold">BerMatCode</p>
              <p className="text-xs text-stone-200 font-sans font-bold">AnthZz Berrocal</p>
              <p className="text-[10px] text-stone-450 leading-normal">
                Implementación e ingeniería de software full-stack con React, Express y Gemini API.
              </p>
            </div>
          </div>

        </div>

        {/* Legal and credits bounds */}
        <div className="pt-8 border-t border-stone-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500 font-mono">
          <p>© {currentYear} Café Center Andahuaylas. Todos los derechos reservados.</p>
          
          <div className="flex items-center space-x-3 text-stone-400">
            <span className="flex items-center gap-1">
              Hecho con <Heart className="h-3 w-3 text-rose-500 fill-rose-500" /> para Andahuaylas
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 font-bold text-amber-500/90 text-[11px]">
              <Sparkles className="h-3 w-3 shrink-0" />
              BerMatCode & AnthZz
            </span>
          </div>
        </div>

      </div>
    </footer>
  );
}
