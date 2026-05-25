import React, { useState, useEffect } from 'react';
import { 
  KeyRound, ShieldCheck, Loader2, CalendarRange, 
  DollarSign, Sliders, MessageSquare, Plus, Trash2, 
  CheckCircle2, XCircle, Coffee, Check, MailOpen, Landmark, Eye
} from 'lucide-react';
import { MenuItem, Reservation, ContactMessage } from '../types';

export default function AdminPanel() {
  const [pin, setPin] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Sourced states
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [catalog, setCatalog] = useState<MenuItem[]>([]);
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // New item form states
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Especialidades de Andahuaylas');
  const [newPrice, setNewPrice] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newOrigin, setNewOrigin] = useState('');
  const [newIsSpecialty, setNewIsSpecialty] = useState(false);
  const [formSuccessMsg, setFormSuccessMsg] = useState('');
  const [formErrorMsg, setFormErrorMsg] = useState('');

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [resRes, msgRes, catRes, metRes] = await Promise.all([
        fetch('/api/reservations'),
        fetch('/api/messages'),
        fetch('/api/catalog'),
        fetch('/api/metrics')
      ]);

      if (resRes.ok && msgRes.ok && catRes.ok && metRes.ok) {
        setReservations(await resRes.json());
        setMessages(await msgRes.json());
        setCatalog(await catRes.json());
        setMetrics(await metRes.json());
      }
    } catch (e) {
      console.error('Error fetching admin data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (unlocked) {
      fetchAdminData();
    }
  }, [unlocked]);

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === '1234') {
      setUnlocked(true);
      setLoginError('');
    } else {
      setLoginError('PIN Incorrecto. Ingrese el código temporal: 1234');
    }
  };

  // Status Toggles for reservation database elements
  const handleUpdateStatus = async (id: string, status: 'confirmada' | 'cancelada' | 'completada') => {
    try {
      const response = await fetch(`/api/reservations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (response.ok) {
        // Reload all data
        fetchAdminData();
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  // Add Item to Catalog Database
  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrorMsg('');
    setFormSuccessMsg('');

    if (!newName || !newPrice) {
      setFormErrorMsg('Por favor complete Nombre y Precio de Carta obligatoriamente.');
      return;
    }

    try {
      const response = await fetch('/api/catalog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName,
          category: newCategory,
          price: parseFloat(newPrice),
          description: newDescription,
          localOrigin: newOrigin,
          isSpecialty: newIsSpecialty
        })
      });

      if (response.ok) {
        setFormSuccessMsg('¡Producto agregado satisfactoriamente a la base de datos!');
        // Reset inputs
        setNewName('');
        setNewPrice('');
        setNewDescription('');
        setNewOrigin('');
        setNewIsSpecialty(false);
        // Refresh catalog listing
        fetchAdminData();
      } else {
        const d = await response.json();
        setFormErrorMsg(d.error || 'No se pudo agregar el artículo.');
      }
    } catch {
      setFormErrorMsg('Fallo de conexión con el backend.');
    }
  };

  // Delete Item from Catalog Database
  const handleDeleteItem = async (id: string) => {
    if (!confirm('¿Desea dar de baja este producto del catálogo general de Café Center?')) return;
    try {
      const response = await fetch(`/api/catalog/${id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        fetchAdminData();
      }
    } catch (error) {
      console.error('Error deleting product:', error);
    }
  };

  // Mark incoming client message as read/reviewed
  const handleMarkMessageRead = async (id: string) => {
    try {
      const response = await fetch(`/api/messages/${id}/read`, {
        method: 'PATCH'
      });
      if (response.ok) {
        fetchAdminData();
      }
    } catch (error) {
      console.error('Error making message as read:', error);
    }
  };

  if (!unlocked) {
    return (
      
      /* LOCKED STATE / PIN ENTRY FORM */
      <div className="max-w-md mx-auto py-16 animate-fade-in text-stone-850 px-4">
        <form onSubmit={handleUnlockSubmit} className="bg-white rounded-3xl border border-stone-200 p-8 shadow-2xl space-y-6 text-center">
          <div className="h-14 w-14 bg-amber-500/10 border border-amber-500/30 text-amber-600 rounded-full flex items-center justify-center mx-auto shadow-xs">
            <KeyRound className="h-7 w-7" />
          </div>

          <div className="space-y-1">
            <h3 className="text-xl font-bold text-stone-900">Acceso Consola Administrativa</h3>
            <p className="text-xs text-stone-550">
              Para validar reservas, métricas del local y modificar el catálogo en vivo.
            </p>
          </div>

          {loginError && (
            <p className="text-xs text-rose-500 font-semibold bg-rose-50 border border-rose-200 p-2.5 rounded-lg">
              {loginError}
            </p>
          )}

          <div>
            <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest text-left mb-1.5 font-mono">PIN DE ACCESO</label>
            <input
              type="password"
              value={pin}
              autoFocus
              onChange={(e) => setPin(e.target.value)}
              placeholder="••••"
              className="w-full bg-stone-50 border border-stone-250 focus:border-amber-500 rounded-xl px-4 py-3 text-center text-lg font-mono outline-none tracking-widest transition-all"
            />
          </div>

          {/* Educational Guidance */}
          <div className="p-3 bg-amber-500/5 rounded-xl text-left border border-amber-500/10">
            <p className="text-[11px] text-stone-600 leading-relaxed">
              🔑 <span className="font-bold text-[#1c130d]">Evaluación temporal:</span> Para ingresar al panel administrativo y probar la base de datos simulada de Café Center, ingresa el PIN: <strong className="text-amber-700 font-bold font-mono">1234</strong>.
            </p>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-[#1c130d] hover:bg-stone-900 text-amber-400 font-bold rounded-xl text-sm transition-all cursor-pointer"
          >
            Desbloquear Consola
          </button>
        </form>
      </div>
    );
  }

  return (
    
    /* UNLOCKED STATE / ADMIN PANEL BODY */
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 space-y-10 animate-fade-in text-stone-850">
      
      {/* Header Admin */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <span className="text-emerald-600 font-mono text-xs uppercase tracking-widest font-bold flex items-center gap-1">
            <ShieldCheck className="h-4 w-4" />
            Acceso Autorizado Activo
          </span>
          <h2 className="text-3xl font-extrabold text-[#1c130d]">Panel Administrativo de Café Center</h2>
          <p className="text-stone-500 text-sm">
            Control de mesas, adición de platos en vivo del catálogo, lectura de mensajes y analíticas de reservas diarias.
          </p>
        </div>
        <button
          onClick={() => setUnlocked(false)}
          className="self-start sm:self-center bg-rose-500/10 text-rose-500 hover:bg-rose-500 text-xs px-4 py-2 font-bold rounded-xl hover:text-white transition-all cursor-pointer"
        >
          Cerrar Sesión Admin
        </button>
      </div>

      {/* Loading overlay for dynamic changes */}
      {loading && !metrics && (
        <div className="flex flex-col items-center justify-center py-20 text-stone-400">
          <Loader2 className="h-10 w-10 animate-spin text-amber-500" />
          <p className="text-sm font-mono mt-2">Cargando base de datos en vivo de Café Center...</p>
        </div>
      )}

      {metrics && (
        <>
          {/* KPI METRICS OVERVIEW CARDS */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white border border-stone-200 p-6 rounded-2xl shadow-xs">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-stone-400 text-xs font-semibold uppercase font-mono">RESERVAS TOTALES</span>
                  <p className="text-3xl font-black text-stone-900 mt-2">{metrics.activeReservations}</p>
                </div>
                <div className="p-2.5 bg-indigo-50 border border-indigo-100 rounded-xl text-indigo-600">
                  <CalendarRange className="h-5 w-5" />
                </div>
              </div>
              <p className="text-[11px] text-stone-400 mt-3 font-semibold">Toma de datos en tiempo real.</p>
            </div>

            <div className="bg-white border border-stone-200 p-6 rounded-2xl shadow-xs">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-stone-400 text-xs font-semibold uppercase font-mono">RESERVAS PENDIENTES</span>
                  <p className="text-3xl font-black text-amber-600 mt-2">{metrics.pendingReservations}</p>
                </div>
                <div className="p-2.5 bg-amber-50 border border-amber-100 rounded-xl text-amber-600">
                  <Sliders className="h-5 w-5 animate-pulse" />
                </div>
              </div>
              <p className="text-[11px] text-amber-600 mt-3 font-semibold">Requieren aprobación urgente en tabla.</p>
            </div>

            <div className="bg-white border border-stone-200 p-6 rounded-2xl shadow-xs">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-stone-400 text-xs font-semibold uppercase font-mono">INGRESOS PROYECTADOS</span>
                  <p className="text-3xl font-black text-emerald-600 mt-2">S/. {metrics.estimatedRevenue}</p>
                </div>
                <div className="p-2.5 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-600">
                  <DollarSign className="h-5 w-5" />
                </div>
              </div>
              <p className="text-[11px] text-emerald-600 mt-3 font-semibold">Cálculo de S/. 18.5 por persona reservada.</p>
            </div>

            <div className="bg-white border border-stone-200 p-6 rounded-2xl shadow-xs">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-stone-400 text-xs font-semibold uppercase font-mono">MENSAJES SIN LEER</span>
                  <p className="text-3xl font-black text-rose-500 mt-2">{metrics.unreadMessagesMsg}</p>
                </div>
                <div className="p-2.5 bg-rose-50 border border-rose-100 rounded-xl text-rose-500">
                  <MessageSquare className="h-5 w-5" />
                </div>
              </div>
              <p className="text-[11px] text-rose-550 mt-3 font-semibold">Buzón de sugerencias de clientes.</p>
            </div>
          </section>

          {/* ACTIVE RESERVATIONS LIST CONSOLE */}
          <section className="bg-white border border-stone-200 rounded-3xl overflow-hidden shadow-xs">
            <div className="p-6 border-b border-stone-200 flex items-center justify-between">
              <h3 className="text-lg font-bold text-stone-900">Controladores de Reservaciones de Mesa</h3>
              <span className="text-xs font-mono bg-stone-100 text-stone-600 px-2.5 py-1 rounded-full font-bold">
                Total registrado: {reservations.length}
              </span>
            </div>

            {reservations.length === 0 ? (
              <p className="p-6 text-center text-stone-400 text-xs font-mono">No existen reservaciones agendadas en la base de datos.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-stone-50 border-b border-stone-150 font-mono text-[10px] text-stone-400 uppercase tracking-widest">
                      <th className="p-4">Cliente / Contacto</th>
                      <th className="p-4">Mesa</th>
                      <th className="p-4">Fecha / Hora</th>
                      <th className="p-4 text-center">Invitados</th>
                      <th className="p-4">Estado</th>
                      <th className="p-4 text-center">Acciones de Base de Datos</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-stone-700">
                    {reservations.map((res) => (
                      <tr key={res.id} className="hover:bg-stone-50/50 transition-colors">
                        <td className="p-4 space-y-0.5">
                          <p className="font-bold text-stone-900">{res.clientName}</p>
                          <p className="text-xs text-stone-450 font-mono">{res.clientPhone} • {res.clientEmail}</p>
                          {res.specialRequests && (
                            <p className="text-[11px] text-amber-700 italic max-w-xs">{`"${res.specialRequests}"`}</p>
                          )}
                        </td>
                        <td className="p-4 font-semibold text-stone-900">{res.tableName}</td>
                        <td className="p-4 font-mono">{res.date} a las {res.time} PM</td>
                        <td className="p-4 text-center font-bold">{res.guests}p</td>
                        <td className="p-4">
                          <span className={`inline-block text-[10px] uppercase font-mono tracking-wider font-bold rounded-lg px-2 py-0.5 ${
                            res.status === 'pendiente' ? 'bg-amber-100 text-amber-700' :
                            res.status === 'confirmada' ? 'bg-emerald-100 text-emerald-800' :
                            res.status === 'completada' ? 'bg-indigo-100 text-indigo-800' :
                            'bg-stone-200 text-stone-600'
                          }`}>
                            {res.status}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center justify-center gap-1.5">
                            {res.status === 'pendiente' && (
                              <>
                                <button
                                  onClick={() => handleUpdateStatus(res.id, 'confirmada')}
                                  className="p-1.5 bg-emerald-500/10 hover:bg-emerald-500 hover:text-white rounded text-emerald-600 border border-emerald-500/20 transition-all cursor-pointer"
                                  title="Confirmar Reserva"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  onClick={() => handleUpdateStatus(res.id, 'cancelada')}
                                  className="p-1.5 bg-rose-500/10 hover:bg-rose-500 hover:text-white rounded text-rose-500 border border-rose-500/20 transition-all cursor-pointer"
                                  title="Rechazar / Cancelar"
                                >
                                  <XCircle className="h-3.5 w-3.5" />
                                </button>
                              </>
                            )}

                            {res.status === 'confirmada' && (
                              <button
                                onClick={() => handleUpdateStatus(res.id, 'completada')}
                                className="px-2.5 py-1 bg-indigo-500 text-white rounded text-xs font-bold font-mono hover:bg-indigo-600 transition-all cursor-pointer"
                                title="Marcar como Completada"
                              >
                                Completar
                              </button>
                            )}

                            {res.status !== 'pendiente' && res.status !== 'confirmada' && (
                              <span className="text-stone-400 font-mono text-[11px]">— Sin Pendientes —</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* TWO COLUMN FLOW: ADD PRODUCT & CUSTOM MESSAGE LISTINGS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* ADD PLATO TO DATABASE - 5 columns */}
            <div className="lg:col-span-5 bg-stone-50 border border-stone-250 rounded-3xl p-6 sm:p-8 space-y-5">
              <h3 className="text-base sm:text-lg font-bold text-[#1c130d] flex items-center gap-2">
                <Plus className="h-5 w-5 text-amber-600" />
                Agregar Producto al Catálogo
              </h3>

              <form onSubmit={handleAddItem} className="space-y-4">
                {formErrorMsg && (
                  <p className="text-rose-600 text-xs font-semibold bg-rose-50 border border-rose-200 p-2.5 rounded-lg">
                    {formErrorMsg}
                  </p>
                )}
                {formSuccessMsg && (
                  <p className="text-emerald-700 text-xs font-semibold bg-emerald-50 border border-emerald-200 p-2.5 rounded-lg">
                    {formSuccessMsg}
                  </p>
                )}

                <div>
                  <label className="block text-[10px] font-bold text-stone-500 mb-1 font-mono uppercase">Categoría</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full bg-white border border-stone-250 focus:border-amber-500 rounded-xl py-2 px-3 text-xs outline-none"
                  >
                    <option value="Especialidades de Andahuaylas">Especialidades de Andahuaylas</option>
                    <option value="Cafés Clásicos">Cafés Clásicos</option>
                    <option value="Repostería Artesanal">Repostería Artesanal</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-stone-500 mb-1 font-mono uppercase">Nombre del Plato / Bebida *</label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Ej. Torta de Lúcuma Chanka"
                    className="w-full bg-white border border-stone-250 focus:border-amber-500 rounded-xl py-2 px-3 text-xs outline-none text-stone-850"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-stone-500 mb-1 font-mono uppercase">Precio (PEN) *</label>
                    <input
                      type="number"
                      step="0.10"
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                      placeholder="9.50"
                      className="w-full bg-white border border-stone-250 focus:border-amber-500 rounded-xl py-2 px-3 text-xs outline-none text-stone-850"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-stone-500 mb-1 font-mono uppercase">Origen Local</label>
                    <input
                      type="text"
                      value={newOrigin}
                      onChange={(e) => setNewOrigin(e.target.value)}
                      placeholder="Andahuaylas, Apurímac"
                      className="w-full bg-[#ffffff] border border-stone-250 focus:border-amber-500 rounded-xl py-2 px-3 text-xs outline-none text-stone-850"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-stone-500 mb-1 font-mono uppercase">Descripción Corta</label>
                  <textarea
                    rows={2}
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="Describe los ingredientes emblemáticos locales..."
                    className="w-full bg-[#ffffff] border border-stone-250 focus:border-amber-500 rounded-xl py-2 px-3 text-xs outline-none text-stone-850 resize-none"
                  />
                </div>

                <div className="flex items-center space-x-2 bg-[#ffffff] p-3 rounded-xl border border-stone-150">
                  <input
                    type="checkbox"
                    id="isSpecialty"
                    checked={newIsSpecialty}
                    onChange={(e) => setNewIsSpecialty(e.target.checked)}
                    className="h-4 w-4 rounded border-stone-300 text-amber-600 focus:ring-amber-500 cursor-pointer"
                  />
                  <label htmlFor="isSpecialty" className="text-xs text-stone-600 font-bold select-none cursor-pointer">
                    ¿Marcar como Especialidad Bandera?
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-stone-950 font-extrabold rounded-xl text-xs uppercase"
                >
                  Agregar a Base de Datos
                </button>
              </form>
            </div>

            {/* MESSAGES INCOMING & CATALOG REMOVER PANEL STATUS - 7 columns */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* MESSAGES COLUMN */}
              <div className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 space-y-4">
                <h3 className="text-base sm:text-lg font-bold text-stone-900">Buzón de Comentarios de Visitantes</h3>
                
                {messages.length === 0 ? (
                  <p className="text-xs text-stone-400 font-mono">No existen comentarios registrados todavía.</p>
                ) : (
                  <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                    {messages.map((m) => (
                      <div key={m.id} className={`p-4 rounded-xl border transition-all ${
                        m.read ? 'bg-stone-50/50 border-stone-150 text-stone-500' : 'bg-rose-500/5 border-rose-500/20 text-stone-800 shadow-xs'
                      }`}>
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="font-bold text-xs text-stone-900">{m.name} <span className="font-normal text-stone-500">({m.email})</span></p>
                            <span className="text-[10px] font-mono tracking-wide uppercase text-amber-600 font-semibold">{m.subject}</span>
                          </div>
                          {!m.read && (
                            <button
                              onClick={() => handleMarkMessageRead(m.id)}
                              className="px-2 py-1 bg-[#1a73e8] hover:bg-blue-600 text-white rounded text-[10px] font-bold"
                            >
                              Marcar leído
                            </button>
                          )}
                        </div>
                        <p className="text-xs mt-2 leading-relaxed">{m.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* LIVE CATALOG LIST MANAGER WITH DELETE BOT */}
              <div className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 space-y-4">
                <h3 className="text-base sm:text-lg font-bold text-stone-900">Manejo rápido e Inventario de Productos</h3>
                <p className="text-xs text-stone-500">Puedes verificar la disponibilidad o eliminar temporalmente bebidas o repostería de Café Center.</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-56 overflow-y-auto pr-1">
                  {catalog.map((item) => (
                    <div key={item.id} className="p-3 rounded-xl border border-stone-200 bg-stone-50/50 flex justify-between items-center text-xs">
                      <div className="truncate max-w-[80%] pr-2">
                        <p className="font-bold text-stone-900 truncate">{item.name}</p>
                        <p className="text-[10px] text-stone-400 font-mono">S/. {item.price.toFixed(2)} • {item.category.split(' ')[0]}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className="p-1.5 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white border border-rose-500/10 rounded transition-all cursor-pointer shrink-0"
                        title="Eliminar de la Carta"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        </>
      )}

    </div>
  );
}
