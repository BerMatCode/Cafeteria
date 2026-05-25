import React, { useState } from 'react';
import { Sparkles, Trophy, MapPin, Compass, Clock, Send, CheckCircle2, User, HelpCircle } from 'lucide-react';

interface InicioProps {
  onExploreMenu: () => void;
  onBookTable: () => void;
}

export default function Inicio({ onExploreMenu, onBookTable }: InicioProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'Felicitación / Sugerencia',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const bannerPath = '/src/assets/images/cafe_hero_banner_1779725396159.png';
  const cupPath = '/src/assets/images/cafe_specialty_cup_1779725412959.png';

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      setErrorMsg('Por favor complete todos los campos obligatorios.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        setSuccess(true);
        setFormData({ name: '', email: '', subject: 'Felicitación / Sugerencia', message: '' });
      } else {
        const errData = await response.json();
        setErrorMsg(errData.error || 'Ocurrió un error al enviar el mensaje.');
      }
    } catch {
      setErrorMsg('No se pudo establecer conexión con el servidor.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-16 pb-20 animate-fade-in text-stone-800">
      
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden bg-stone-950 rounded-3xl mx-2 sm:mx-6 border border-stone-800">
        {/* Background Image with Fallback and referrerPolicy */}
        <div className="absolute inset-0 z-0">
          <img
            src={bannerPath}
            alt="Interior acogedor de Café Center"
            className="w-full h-full object-cover opacity-60 scale-105 transition-transform duration-1000"
            referrerPolicy="no-referrer"
            onError={(e) => {
              // Custom fallback if image fails loading during initial dev phases
              (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=1920";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-900/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-stone-950 via-transparent to-stone-950/20" />
        </div>

        {/* Content on Hero */}
        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center text-white space-y-8 py-16">
          <div className="inline-flex items-center space-x-2 bg-amber-500/10 border border-amber-500/30 px-3.5 py-1.5 rounded-full text-amber-400 text-xs font-mono tracking-widest uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Café de Especialidad Cusco-Apurímac</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-none text-white font-sans max-w-4xl mx-auto">
            El encuentro con el aroma real en <span className="bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 bg-clip-text text-transparent">Andahuaylas</span>
          </h1>

          <p className="text-lg sm:text-xl text-stone-300 max-w-2xl mx-auto leading-relaxed">
            Bienvenidos a <strong className="text-amber-400 font-semibold">Café Center</strong>. Disfruta de granos selectos cultivados a gran altura, maridados con pastelería artesanal hecha con el misticismo andino.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              id="hero-explore-btn"
              onClick={onExploreMenu}
              className="w-full sm:w-auto px-8 py-4 bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold rounded-xl transition-all duration-300 shadow-lg shadow-amber-500/20 transform hover:-translate-y-0.5 cursor-pointer"
            >
              Ver Nuestra Carta
            </button>
            <button
              id="hero-book-btn"
              onClick={onBookTable}
              className="w-full sm:w-auto px-8 py-4 bg-transparent hover:bg-white/10 text-white font-semibold rounded-xl border border-white/20 hover:border-white transition-all cursor-pointer"
            >
              Reservar Mesa de Vista
            </button>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-12 border-t border-white/10 max-w-4xl mx-auto text-stone-300">
            <div className="text-center">
              <p className="text-2xl sm:text-3xl font-bold text-white font-mono">1,950m</p>
              <p className="text-xs text-stone-400">Altitud Promedio</p>
            </div>
            <div className="text-center">
              <p className="text-2xl sm:text-3xl font-bold text-white font-mono">100%</p>
              <p className="text-xs text-stone-400">Granos de Especialidad</p>
            </div>
            <div className="text-center">
              <p className="text-2xl sm:text-3xl font-bold text-white font-mono">2D Map</p>
              <p className="text-xs text-stone-400">Reserva de Mesas Especiales</p>
            </div>
            <div className="text-center">
              <p className="text-2xl sm:text-3xl font-bold text-white font-mono">IA</p>
              <p className="text-xs text-stone-400">Barista Virtual Consultas</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. OUR SACRED STORY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-center space-x-2 text-amber-600 font-semibold text-sm tracking-wider uppercase font-mono">
              <Trophy className="h-4 w-4" />
              <span>Orgullo Chanka & Sabor</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900">
              Corazón de Andahuaylas en cada gota
            </h2>
            <div className="space-y-4 text-stone-600 leading-relaxed text-base">
              <p>
                En el rústico cobijo de las montañas de la región de **Apurímac**, nace **Café Center**. Surgimos con la firme consigna de dar valor a la producción cafetera de nuestra cuenca andina, ofreciendo tazas de especialidad que cuentan historias de suelo rico y manos cosechadoras que resguardan la tradición.
              </p>
              <p>
                Nuestra cercanía a hitos legendarios como la **Laguna de Pacucha** y el centro arqueológico de **Sondor** inspira nuestro menú. Fusionamos café expreso de gran altitud con deliciosos postres elaborados a partir de insumos de granjas vecinas, como el icónico queso rústico de Pampas o la fina harina de quinua cosechada a orillas de la laguna de Pacucha.
              </p>
              <div className="p-4 bg-amber-500/5 border-l-4 border-amber-500 rounded-r-xl">
                <p className="italic text-stone-700 font-medium">
                  "Un lugar pensado para andahuaylinos y visitantes apasionados. El punto exacto para conversar, reconectarse y vivir una experiencia sensorial única con aroma de montaña."
                </p>
              </div>
            </div>
          </div>

          {/* Photo Display featuring Specialty Cup with Andean backdrop */}
          <div className="lg:col-span-6 relative">
            <div className="absolute -inset-2 bg-gradient-to-r from-amber-500 to-amber-700 rounded-3xl blur-md opacity-25" />
            <div className="relative overflow-hidden rounded-3xl border border-amber-500/20 shadow-2xl bg-stone-900 aspect-video md:aspect-[4/3]">
              <img
                src={cupPath}
                alt="Especialidad de la casa: Café Center"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=1200";
                }}
              />
              <div className="absolute bottom-0 right-0 left-0 bg-gradient-to-t from-black/80 to-transparent p-6 text-white">
                <p className="text-sm font-semibold tracking-wider text-amber-400">Andahuaylas Origin</p>
                <h3 className="text-lg font-bold">Café con Manta Regional y Latte Art Chanka</h3>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 3. CORE FEATURES */}
      <section className="bg-stone-50 border-y border-stone-200/60 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
            <h2 className="text-3xl font-bold tracking-tight text-stone-900">¿Qué hace único a Café Center?</h2>
            <p className="text-stone-600">
              Cuidamos cada detalle desde el origen de las materias primas hasta el servicio premium que te brindamos.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl border border-stone-200/80 shadow-xs hover:shadow-md transition-all">
              <div className="h-12 w-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 flex items-center justify-center mb-6">
                <Compass className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-stone-900 mb-2">De la Finca a la Taza</h3>
              <p className="text-stone-600 text-sm leading-relaxed">
                Trabajamos en comercio justo y directo con pequeños caficultores de San Jerónimo y la cuenca del Río Pampas a más de 1800 msnm para garantizar su frescura.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-stone-200/80 shadow-xs hover:shadow-md transition-all">
              <div className="h-12 w-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 flex items-center justify-center mb-6">
                <CrownIcon className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-stone-900 mb-2">Ingredientes de Pacucha</h3>
              <p className="text-stone-600 text-sm leading-relaxed">
                Nuestra repostería incorpora quesillo rústico, miel de productores andinos y superalimentos como quinua y kiwicha para nutrirte saludablemente.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-stone-200/80 shadow-xs hover:shadow-md transition-all">
              <div className="h-12 w-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 flex items-center justify-center mb-6">
                <Clock className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-stone-900 mb-2">Ubicación Estratégica</h3>
              <p className="text-stone-600 text-sm leading-relaxed">
                Un oasis en Andahuaylas donde la vista del atardecer sobre las montañas se conjuga con un ambiente cálido e ideal para trabajar o charlar.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. VISITOR INFO / INTERACTIVE CONTACT FORM */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-stone-900 text-white rounded-3xl p-8 sm:p-12 border border-stone-800 grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          <div className="lg:col-span-5 space-y-6">
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">¿Dónde nos encuentras?</h3>
            <p className="text-stone-300">
              Visítanos para experimentar el aroma andino auténtico. Atendemos todos los días de la semana.
            </p>

            <div className="space-y-4 text-stone-300 font-sans">
              <div className="flex items-start space-x-3">
                <MapPin className="h-5 w-5 text-amber-500 mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-white">Dirección Física</p>
                  <p className="text-sm">Jr. Constitución 350, a media cuadra de la Plaza Mayor, Andahuaylas, Apurímac.</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Clock className="h-5 w-5 text-amber-500 mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-white">Horas de Operación</p>
                  <p className="text-sm">Lunes a Sábado: 7:30 AM – 10:00 PM</p>
                  <p className="text-sm">Domingos: 8:30 AM – 9:00 PM</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <User className="h-5 w-5 text-amber-500 mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-white">Desarrollado y Diseñado por</p>
                  <p className="text-sm text-stone-200 font-mono font-bold">BerMatCode & AnthZz Berrocal</p>
                  <p className="text-[11px] text-amber-500/80 font-mono">Expertos en Soluciones Digitales</p>
                </div>
              </div>
            </div>

            {/* Simulated interactive mini Map widget */}
            <div className="p-4 bg-stone-850 border border-stone-800 rounded-xl relative overflow-hidden">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs uppercase text-amber-500 font-mono tracking-wider">Laguna de Pacucha & Sondor</span>
                <span className="text-xs text-stone-400">Map Guide</span>
              </div>
              <p className="text-xs text-stone-300">
                Pide tu café para llevar rumbo a Pacucha (a solo 25 minutos del centro). Sondor se ubica contiguo con hermosas vistas ecológicas.
              </p>
              <div className="h-1 bg-amber-500 rounded-full mt-3 w-1/3 animate-pulse" />
            </div>
          </div>

          {/* Interactive contact formulary stored directly inside full stack database */}
          <div className="lg:col-span-7 bg-stone-850 p-6 sm:p-8 rounded-2xl border border-white/5 space-y-6">
            <h4 className="text-xl font-bold flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-amber-500" />
              Déjanos un comentario o sugerencia
            </h4>

            {success ? (
              <div className="p-6 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-center space-y-3">
                <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto" />
                <h5 className="font-bold text-white text-lg">¡Mensaje enviado con éxito!</h5>
                <p className="text-stone-300 text-sm">
                  Gracias por escribirnos. Tu sugerencia ha quedado registrada en nuestra base de datos para que BerMatCode, AnthZz Berrocal y el equipo de Café Center la revise.
                </p>
                <button
                  onClick={() => setSuccess(false)}
                  className="px-4 py-2 bg-emerald-500 text-stone-950 font-bold rounded-lg text-xs"
                >
                  Enviar otro mensaje
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {errorMsg && (
                  <p className="text-rose-400 text-xs font-semibold bg-rose-500/5 p-2 rounded border border-rose-500/20">
                    {errorMsg}
                  </p>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-stone-400 mb-1">Nombre Completo *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full bg-stone-900 border border-stone-800 focus:border-amber-500 rounded-lg py-2 px-3 text-sm text-stone-150 focus:outline-none"
                      placeholder="Ej. Juan de Dios"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-400 mb-1">Correo Electrónico *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full bg-stone-900 border border-stone-800 focus:border-amber-500 rounded-lg py-2 px-3 text-sm text-stone-150 focus:outline-none"
                      placeholder="Ej. juan@correo.com"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-400 mb-1">Asunto</label>
                  <select
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    className="w-full bg-stone-900 border border-stone-800 focus:border-amber-500 rounded-lg py-2.5 px-3 text-sm text-stone-150 focus:outline-none"
                  >
                    <option value="Felicitación / Sugerencia">Felicitación / Sugerencia</option>
                    <option value="Bolsa de Trabajo / Barismo">Bolsa de Trabajo / Barismo</option>
                    <option value="Eventos en Local">Alquiler de Eventos en Café Center</option>
                    <option value="Servicio de Café Corporativo">Servicio Corporativo / Catering</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-400 mb-1">Mensaje *</label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full bg-stone-900 border border-stone-800 focus:border-amber-500 rounded-lg py-2 px-3 text-sm text-stone-150 focus:outline-none resize-none"
                    placeholder="Escribe tu sugerencia para Café Center..."
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full flex items-center justify-center space-x-2 px-5 py-3 bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold rounded-lg text-sm transition-all duration-300 disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  <span>{submitting ? 'Registrando en Base de Datos...' : 'Enviar Comentario en Vivo'}</span>
                </button>
              </form>
            )}
          </div>

        </div>
      </section>

    </div>
  );
}

function CrownIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7z" />
      <path d="M5 20h14" />
    </svg>
  );
}
