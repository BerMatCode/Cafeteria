import React, { useState, useEffect } from 'react';
import { Search, Star, Sparkles, MapPin, Loader2, ArrowUpRight, Check } from 'lucide-react';
import { MenuItem } from '../types';

export default function Catalogo() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<MenuItem | null>(null);
  const [simulatedOrderSuccess, setSimulatedOrderSuccess] = useState(false);

  const categories = ['Todos', 'Especialidades de Andahuaylas', 'Cafés Clásicos', 'Repostería Artesanal'];

  const fetchCatalog = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/catalog');
      if (response.ok) {
        const data = await response.json();
        setItems(data);
      }
    } catch (error) {
      console.error('Error fetching catalog data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalog();
  }, []);

  const filteredItems = items.filter((item) => {
    const matchesCategory = selectedCategory === 'Todos' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (item.localOrigin && item.localOrigin.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleSimulateOrder = () => {
    setSimulatedOrderSuccess(true);
    setTimeout(() => {
      setSimulatedOrderSuccess(false);
      setSelectedProduct(null);
    }, 2500);
  };

  return (
    <div className="space-y-8 pb-16 animate-fade-in max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-stone-850">
      
      {/* Search and Title Heading */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-stone-200 pb-6">
        <div>
          <span className="text-amber-600 font-mono text-xs uppercase tracking-widest font-bold">Variedad & Aroma</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight mt-1">Nuestra Selección Barista</h2>
          <p className="text-stone-500 text-sm mt-1">
            Cada opción representa granos selectos cosechados de fincas a gran altitud y repostería exclusiva de Andahuaylas.
          </p>
        </div>

        {/* Dynamic Live Query Interface */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
          <input
            type="text"
            placeholder="Buscar café, postre, origen..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-stone-100 border border-stone-200 focus:border-amber-500 rounded-xl pl-9 pr-4 py-2.5 text-sm outline-none transition-all text-stone-800"
          />
        </div>
      </div>

      {/* Category Tabs list */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-3 scrollbar-none">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all duration-200 cursor-pointer ${
              selectedCategory === category
                ? 'bg-[#1c130d] text-amber-400 border border-amber-500/20 shadow-sm'
                : 'bg-stone-100 hover:bg-stone-200/80 text-stone-600 border border-stone-200/50'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Item Display Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-stone-400">
          <Loader2 className="h-10 w-10 animate-spin text-amber-500" />
          <p className="text-sm font-mono mt-3">Cargando base de datos de productos...</p>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-16 bg-stone-50 rounded-2xl border border-stone-100">
          <p className="text-stone-500">No encontramos productos que coincidan con tu búsqueda.</p>
          <button
            onClick={() => { setSelectedCategory('Todos'); setSearchQuery(''); }}
            className="text-amber-600 text-xs font-bold underline mt-2"
          >
            Restaurar filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedProduct(item)}
              className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-xs hover:shadow-lg hover:border-amber-500/30 transition-all duration-300 group cursor-pointer flex flex-col justify-between"
            >
              <div>
                {/* Visual Category Label */}
                <div className="relative h-48 bg-stone-900 overflow-hidden">
                  <img
                    src={
                      item.image ||
                      (item.isSpecialty
                        ? '/src/assets/images/cafe_specialty_cup_1779725412959.png'
                        : 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=600')
                    }
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=600";
                    }}
                  />
                  {item.isSpecialty && (
                    <div className="absolute top-3 left-3 bg-amber-500 text-stone-950 font-bold text-[10px] uppercase font-mono tracking-wider px-2 py-1 rounded-md flex items-center gap-1 shadow-md">
                      <Sparkles className="h-3 w-3" />
                      Especialidad Chanka
                    </div>
                  )}
                  <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-lg text-amber-400 font-mono font-bold text-xs">
                    S/. {item.price.toFixed(2)}
                  </div>
                </div>

                {/* Body Details */}
                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-stone-400 font-mono uppercase tracking-widest bg-stone-100 px-2 py-0.5 rounded">
                      {item.category}
                    </span>
                    <div className="flex items-center space-x-1 text-amber-500">
                      <Star className="h-3.5 w-3.5 fill-amber-500" />
                      <span className="text-xs font-bold text-stone-700">{item.rating.toFixed(1)}</span>
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-stone-900 group-hover:text-amber-600 transition-colors">
                    {item.name}
                  </h3>

                  <p className="text-stone-600 text-xs sm:text-sm line-clamp-3 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              {/* Card Footer Action Label */}
              <div className="px-5 pb-5 pt-2 border-t border-stone-100 flex items-center justify-between text-stone-400">
                <div className="flex items-center text-[11px] gap-1 max-w-[70%] font-semibold">
                  <MapPin className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                  <span className="truncate">{item.localOrigin || 'Origen Andahuaylas'}</span>
                </div>
                <span className="text-amber-600 text-xs font-extrabold flex items-center gap-0.5 group-hover:translate-x-1 transition-transform">
                  Ver detalle
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. PRODUCT DETAIL MODAL DRAWER */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setSelectedProduct(null)} />
          
          <div className="relative bg-white text-stone-900 rounded-3xl overflow-hidden max-w-xl w-full shadow-2xl border border-stone-100 z-10 animate-scale-up">
            <div className="h-56 bg-stone-950 relative">
              <img
                src={selectedProduct.image || '/src/assets/images/cafe_specialty_cup_1779725412959.png'}
                alt={selectedProduct.name}
                className="w-full h-full object-cover opacity-70"
                referrerPolicy="no-referrer"
              />
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 bg-black/50 text-white rounded-full p-1.5 hover:bg-black/70 outline-none"
              >
                ✕
              </button>
              <div className="absolute bottom-4 left-4 text-white">
                <span className="text-xs uppercase font-mono tracking-widest text-amber-400 font-semibold bg-[#1c130d]/80 px-2 py-0.5 rounded">
                  {selectedProduct.category}
                </span>
                <h3 className="text-2xl font-black mt-1">{selectedProduct.name}</h3>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-stone-400 font-mono">PRECIO DE CARTA</p>
                  <p className="text-2xl font-black text-[#1c130d]">S/. {selectedProduct.price.toFixed(2)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-stone-400 font-mono">CALIFICACIÓN BARISTA</p>
                  <div className="flex items-center space-x-1 text-amber-500 justify-end">
                    <Star className="h-4.5 w-4.5 fill-amber-500" />
                    <span className="font-bold text-lg text-stone-800">{selectedProduct.rating.toFixed(1)}/5.0</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-stone-400 uppercase tracking-wider font-mono">Presentación y Atributos</p>
                <p className="text-stone-700 text-sm leading-relaxed bg-stone-50 p-3 rounded-xl border border-stone-100">
                  {selectedProduct.description}
                </p>
              </div>

              {selectedProduct.localOrigin && (
                <div className="flex items-start space-x-3 text-stone-600 bg-amber-500/5 p-3.5 border border-amber-500/20 rounded-xl">
                  <MapPin className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-bold text-xs text-[#1c130d] uppercase tracking-wide">Origen Sostenible</h5>
                    <p className="text-xs">{selectedProduct.localOrigin}</p>
                  </div>
                </div>
              )}

              {/* Simulations Area of Ordering */}
              {simulatedOrderSuccess ? (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 text-xs rounded-xl font-bold flex items-center justify-center gap-2">
                  <Check className="h-4 w-4 shrink-0" />
                  <span>¡Simulando antojo! Agrégalo en tu mesa cuando nos visites en Andahuaylas.</span>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setSelectedProduct(null)}
                    className="px-4 py-3 bg-stone-100 hover:bg-stone-200 text-stone-600 font-bold text-xs rounded-xl"
                  >
                    Cerrar Detalle
                  </button>
                  <button
                    onClick={handleSimulateOrder}
                    className="px-4 py-3 bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-500/10"
                  >
                    Antojarse de inmediato
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
