import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Users, User, Phone, Mail, FileText, CheckCircle, HelpCircle, Map, Milestone, Info } from 'lucide-react';
import { CafeTable, Reservation } from '../types';

export default function Reservas() {
  const [tables, setTables] = useState<CafeTable[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [selectedTableId, setSelectedTableId] = useState<string>('');
  const [bookingDate, setBookingDate] = useState<string>(() => {
    const today = new Date();
    today.setDate(today.getDate() + 1); // Default to tomorrow
    return today.toISOString().split('T')[0];
  });
  const [bookingTime, setBookingTime] = useState<string>('17:00');
  const [guests, setGuests] = useState<number>(2);
  const [clientName, setClientName] = useState<string>('');
  const [clientPhone, setClientPhone] = useState<string>('');
  const [clientEmail, setClientEmail] = useState<string>('');
  const [specialRequests, setSpecialRequests] = useState<string>('');

  // Submit flow states
  const [submitting, setSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState<Reservation | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  // Fetch tables and existing reservations of Café Center
  const fetchData = async () => {
    setLoading(true);
    try {
      const [tablesRes, resRes] = await Promise.all([
        fetch('/api/tables'),
        fetch('/api/reservations')
      ]);
      if (tablesRes.ok && resRes.ok) {
        const tableData = await tablesRes.json();
        const resData = await resRes.json();
        setTables(tableData);
        setReservations(resData);
      }
    } catch (error) {
      console.error('Error fetching seating map or bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Compute what tables are occupied on the selected Date & Time
  const occupiedTableIds = reservations
    .filter(r => r.date === bookingDate && r.time === bookingTime && r.status !== 'cancelada')
    .map(r => r.tableId);

  const handleTableSelect = (table: CafeTable) => {
    if (occupiedTableIds.includes(table.id)) {
      return; // Table is taken
    }
    setSelectedTableId(table.id);
    if (guests > table.capacity) {
      setGuests(table.capacity); // Constrain if needed
    }
  };

  const selectedTableObj = tables.find(t => t.id === selectedTableId);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    
    if (!selectedTableId) {
      setErrorMessage('Por favor, selecciona una mesa en el mapa interactivo.');
      return;
    }
    if (!clientName || !clientPhone || !clientEmail) {
      setErrorMessage('Por favor, complete todos los datos del cliente.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tableId: selectedTableId,
          date: bookingDate,
          time: bookingTime,
          guests,
          clientName,
          clientPhone,
          clientEmail,
          specialRequests
        }),
      });

      if (response.ok) {
        const ticket = await response.json();
        setCreatedTicket(ticket);
        // Refresh reservations cache
        fetchData();
      } else {
        const err = await response.json();
        setErrorMessage(err.error || 'No se pudo registrar la reserva.');
      }
    } catch {
      setErrorMessage('Fallo en la comunicación con el servidor de bases de datos.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 space-y-12 animate-fade-in text-stone-850">
      
      {/* Title Header */}
      <div>
        <span className="text-amber-600 font-mono text-xs uppercase tracking-widest font-bold">Reserva en Tiempo Real</span>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight mt-1">Elige tu mesa ideal</h2>
        <p className="text-stone-500 text-sm mt-1 max-w-3xl">
          Explora la distribución de nuestro acogedor local en Andahuaylas. Haz clic en las mesas habilitadas para confirmar tu reserva en nuestra base de datos.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-stone-400">
          <div className="h-10 w-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-mono mt-3">Sincronizando plano interactivo del local...</p>
        </div>
      ) : createdTicket ? (
        
        /* SUCCESS RESERVATION TICKET TRAY */
        <div className="max-w-xl mx-auto bg-stone-50 border border-stone-200 rounded-3xl overflow-hidden shadow-2xl p-6 sm:p-8 space-y-6 animate-scale-up">
          <div className="text-center space-y-2">
            <div className="h-14 w-14 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle className="h-8 w-8" />
            </div>
            <h3 className="text-2xl font-black text-stone-900">¡Reserva Registrada!</h3>
            <p className="text-xs text-stone-500 font-mono">ID DE COMPROBANTE: {createdTicket.id}</p>
          </div>

          <div className="border-t-2 border-dashed border-stone-200 pt-6 space-y-4">
            <h4 className="font-bold text-sm text-[#1c130d] uppercase tracking-wider font-mono">Detalles de la Reserva</h4>
            
            <div className="grid grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="p-3 bg-white rounded-xl border border-stone-150">
                <span className="block text-[10px] text-stone-400 font-mono font-semibold uppercase">MESA</span>
                <span className="font-bold text-stone-850">{createdTicket.tableName}</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-stone-150">
                <span className="block text-[10px] text-stone-400 font-mono font-semibold uppercase">INVITADOS</span>
                <span className="font-bold text-stone-850">{createdTicket.guests} personas</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-stone-150">
                <span className="block text-[10px] text-stone-400 font-mono font-semibold uppercase">FECHA</span>
                <span className="font-bold text-stone-850">{createdTicket.date}</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-stone-150">
                <span className="block text-[10px] text-stone-400 font-mono font-semibold uppercase">HORARIO</span>
                <span className="font-bold text-stone-850">{createdTicket.time} PM</span>
              </div>
            </div>

            <div className="p-4 bg-amber-500/5 rounded-xl border border-amber-500/10 text-xs text-stone-650 space-y-1">
              <span className="font-bold text-stone-850">Nombre del Titular: </span>{createdTicket.clientName}<br/>
              <span className="font-bold text-stone-850">Teléfono: </span>{createdTicket.clientPhone}<br/>
              <span className="font-bold text-stone-850">Lugar: </span>Jr. Constitución 350, Andahuaylas<br/>
              <span className="font-bold text-rose-600">Estado de Mesa: </span> 
              <span className="capitalize font-extrabold text-amber-600 bg-amber-100 rounded-md px-1.5 py-0.5 text-[10px]">{createdTicket.status}</span>
            </div>
          </div>

          <div className="bg-stone-100 p-3 rounded-xl flex items-start gap-2.5 text-[11px] text-stone-500">
            <Info className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
            <p>
              Conserva esta captura de pantalla o muestra este ticket al ingresar. Tu mesa se reservará por un margen máximo de 15 minutos de tolerancia. ¡Te esperamos!
            </p>
          </div>

          <div className="flex justify-end pt-2 border-t border-stone-200">
            <button
              onClick={() => {
                setCreatedTicket(null);
                setSelectedTableId('');
                setClientName('');
                setClientPhone('');
                setClientEmail('');
                setSpecialRequests('');
              }}
              className="px-5 py-2.5 bg-[#1c130d] hover:bg-brown-900 text-amber-400 text-xs font-bold rounded-lg transition-transform"
            >
              Hacer otra reserva
            </button>
          </div>
        </div>
      ) : (
        
        /* INTERACTIVE 2D CANVAS/GRID MAP + FORM LAYOUT */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* INTERACTIVE 2D MAP COLUMN - 7 spans */}
          <div className="lg:col-span-7 bg-stone-900 rounded-3xl p-6 sm:p-8 border border-stone-800 text-white space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center space-x-2">
                <Map className="h-5 w-5 text-amber-500" />
                <h3 className="text-lg font-bold">Plano de mesas actual del local</h3>
              </div>
              
              {/* Leyenda de Colores */}
              <div className="flex items-center space-x-3 text-xs font-mono">
                <div className="flex items-center space-x-1">
                  <div className="h-3 w-3 bg-stone-700 border border-stone-500 rounded" />
                  <span className="text-stone-400">Libre</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="h-3 w-3 bg-rose-600 border border-rose-500 rounded" />
                  <span className="text-stone-400">Ocupado</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="h-3 w-3 bg-amber-500 border border-amber-400 rounded" />
                  <span className="text-stone-400">Selección</span>
                </div>
              </div>
            </div>

            {/* Simulated Seating Area Frame */}
            <div className="relative bg-stone-950 border border-stone-850 rounded-2xl h-[420px] shadow-inner overflow-hidden flex flex-col justify-between p-4">
              
              {/* Glass Window representation with Sunrise view banner */}
              <div className="absolute top-0 inset-x-0 h-4 bg-gradient-to-b from-sky-400/20 to-transparent border-t border-sky-400/40 text-[9px] uppercase tracking-widest text-[#9ed3f8] flex items-center justify-center font-mono font-bold">
                🪟 Ventanas panorámicas (Vista a la Cordillera de Andahuaylas)
              </div>

              {/* Bar/Barista Zone Counter */}
              <div className="absolute right-0 top-1/4 bottom-1/4 w-8 bg-amber-700/10 border-l border-amber-600/30 flex items-center justify-center">
                <p className="text-[10px] font-bold text-amber-500/80 tracking-widest uppercase font-mono vertical-rl">
                  Barra Barista
                </p>
              </div>

              {/* Terraza Zone boundary */}
              <div className="absolute bottom-0 inset-x-0 h-10 bg-emerald-950/10 border-t border-emerald-900/20 flex items-center justify-center">
                <p className="text-[11px] font-bold text-emerald-500/80 tracking-widest uppercase font-mono">
                  🍀 Terraza al Aire Libre
                </p>
              </div>

              {/* Rendering interactive absolute tables maps */}
              <div className="absolute inset-0 z-10 p-8 pt-10 pb-12">
                {tables.map((table) => {
                  const isOccupied = occupiedTableIds.includes(table.id);
                  const isSelected = selectedTableId === table.id;
                  
                  // Color codes
                  let tableBg = 'bg-stone-800 hover:bg-stone-750 text-white border-stone-600';
                  if (isOccupied) {
                    tableBg = 'bg-rose-950/80 text-rose-200 border-rose-800 cursor-not-allowed';
                  } else if (isSelected) {
                    tableBg = 'bg-amber-500 text-stone-950 border-amber-300 font-extrabold shadow-lg shadow-amber-500/35';
                  }

                  return (
                    <button
                      key={table.id}
                      type="button"
                      onClick={() => handleTableSelect(table)}
                      style={{ left: `${table.x}%`, top: `${table.y}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full border-2 transition-all p-1 flex flex-col items-center justify-center text-center cursor-pointer outline-none ${tableBg}`}
                      title={`${table.name} (Capacidad: ${table.capacity}p)`}
                    >
                      <span className="text-[10px] font-black">{table.name.split(' ')[1] || table.name.charAt(5)}</span>
                      <span className="text-[8px] font-mono opacity-80">{table.capacity}p</span>
                    </button>
                  );
                })}
              </div>

              {/* Layout Helper Indicator */}
              <div className="absolute bottom-12 left-4 z-10 flex items-center space-x-1 text-[11px] text-stone-500 font-mono">
                <Milestone className="h-3.5 w-3.5" />
                <span>Jr. Constitución Entrada</span>
              </div>
            </div>

            {/* Extra Guidance */}
            <div className="p-4 bg-stone-850 rounded-xl flex items-start gap-3 border border-stone-800">
              <HelpCircle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
              <div className="text-xs text-stone-400 space-y-1">
                <p className="font-semibold text-white">¿Cómo funciona la asignación?</p>
                <p>
                  1. Elige una <strong>Fecha</strong> y <strong>Hora</strong> a la derecha.<br/>
                  2. El mapa actualizará de forma dinámica las mesas ya ocupadas.<br/>
                  3. Selecciona tu mesa favorita haciendo click en ella para vincularla a tu formulario de reserva.
                </p>
              </div>
            </div>
          </div>

          {/* BOOKING RESERVATION FORM COLUMN - 5 spans */}
          <form onSubmit={handleBookingSubmit} className="lg:col-span-5 bg-stone-50 rounded-3xl p-6 sm:p-8 border border-stone-200 space-y-6">
            <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-amber-600" />
              Completar Solicitud de Reserva
            </h3>

            {errorMessage && (
              <p className="text-rose-600 text-xs font-semibold p-3 bg-rose-50 border border-rose-200 rounded-lg">
                {errorMessage}
              </p>
            )}

            {/* Quick State indicators of selection */}
            <div className="p-3.5 rounded-xl border flex items-center justify-between text-xs transition-all bg-white shadow-xs">
              <span className="font-semibold text-stone-600">Mesa Elegida:</span>
              {selectedTableObj ? (
                <div className="text-right">
                  <span className="font-bold text-[#1c130d]">{selectedTableObj.name}</span>
                  <span className="block text-[10px] text-amber-600 capitalize font-bold">
                    Capacidad máxima: {selectedTableObj.capacity} personas ({selectedTableObj.type})
                  </span>
                </div>
              ) : (
                <span className="text-rose-500 font-bold font-mono">Ninguna seleccionada en el mapa</span>
              )}
            </div>

            {/* Date Selection */}
            <div>
              <label className="block text-xs font-bold text-stone-500 mb-1 font-mono">FECHA DE VISITA *</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                <input
                  type="date"
                  value={bookingDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => {
                    setBookingDate(e.target.value);
                    setSelectedTableId(''); // Reset table selection to force map recheck
                  }}
                  className="w-full bg-white border border-stone-250 rounded-xl py-2.5 pl-9 pr-4 text-sm text-stone-800 outline-none focus:border-amber-500 transition-all cursor-pointer"
                  required
                />
              </div>
            </div>

            {/* Time / Hour selection */}
            <div>
              <label className="block text-xs font-bold text-stone-500 mb-1 font-mono">HORARIO *</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                <select
                  value={bookingTime}
                  onChange={(e) => {
                    setBookingTime(e.target.value);
                    setSelectedTableId(''); // Reset table selection to force map recheck
                  }}
                  className="w-full bg-white border border-stone-250 rounded-xl py-2.5 pl-9 pr-4 text-sm text-stone-800 outline-none focus:border-amber-500 transition-all cursor-pointer"
                >
                  <option value="15:00">03:00 PM</option>
                  <option value="16:00">04:00 PM</option>
                  <option value="17:00">05:00 PM</option>
                  <option value="18:00">06:00 PM</option>
                  <option value="19:00">07:00 PM</option>
                  <option value="20:00">08:00 PM</option>
                  <option value="21:00">09:00 PM</option>
                </select>
              </div>
            </div>

            {/* Guests number */}
            <div>
              <label className="block text-xs font-bold text-stone-500 mb-1 font-mono">NÚMERO DE INVITADOS *</label>
              <div className="relative">
                <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                <input
                  type="number"
                  value={guests}
                  min={1}
                  max={selectedTableObj ? selectedTableObj.capacity : 6}
                  onChange={(e) => setGuests(parseInt(e.target.value) || 1)}
                  className="w-full bg-white border border-stone-250 rounded-xl py-2.5 pl-9 pr-4 text-sm text-stone-800 outline-none focus:border-amber-500 transition-all"
                  required
                />
              </div>
              {selectedTableObj && guests > selectedTableObj.capacity && (
                <p className="text-xs text-rose-500 mt-1">El límite de capacidad para esta mesa es {selectedTableObj.capacity} personas.</p>
              )}
            </div>

            {/* Client input details */}
            <div className="border-t border-stone-200 pt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-500 mb-1 font-mono">NOMBRE DEL TITULAR *</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Ej. Berrocal Sotomayor"
                    className="w-full bg-white border border-stone-250 rounded-xl py-2.5 pl-9 pr-4 text-sm text-stone-800 outline-none focus:border-amber-500 transition-all"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-500 mb-1 font-mono">CELULAR *</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                    <input
                      type="tel"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="98xxxxxxx"
                      className="w-full bg-white border border-stone-250 rounded-xl py-2.5 pl-9 pr-4 text-sm text-stone-800 outline-none focus:border-amber-500 transition-all"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-500 mb-1 font-mono">E-MAIL *</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                    <input
                      type="email"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="nombre@correo.com"
                      className="w-full bg-white border border-stone-250 rounded-xl py-2.5 pl-9 pr-4 text-sm text-stone-800 outline-none focus:border-amber-500 transition-all"
                      required
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-500 mb-1 font-mono">REQUERIMIENTOS ESPECIALES</label>
                <div className="relative">
                  <FileText className="absolute left-3 top-3 h-4 w-4 text-stone-400" />
                  <textarea
                    rows={2}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="¿Alguna alergia o requerimiento para el barista?..."
                    className="w-full bg-white border border-stone-250 rounded-xl py-2 pl-9 pr-4 text-sm text-stone-800 outline-none focus:border-amber-500 transition-all resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Submit Reservation button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-stone-950 font-extrabold rounded-xl text-center text-sm shadow-md transition-all uppercase cursor-pointer"
            >
              {submitting ? 'Confirmando con Base de Datos...' : 'Confirmar Reserva de Mesa'}
            </button>
          </form>
        </div>
      )}

    </div>
  );
}
