import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { MenuItem, Reservation, ContactMessage, CafeTable } from './src/types';

// System configuration
const PORT = 3000;
const DB_PATH = path.join(process.cwd(), 'data_store.json');

// Initialize Gemini SDK with telemetry User-Agent header
const getGeminiClient = (): GoogleGenAI | null => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    console.warn('GEMINI_API_KEY holds placeholder value or is missing. Virtual Barista will run in fallback simulation mode.');
    return null;
  }
  try {
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  } catch (error) {
    console.error('Failed to initialize GoogleGenAI client:', error);
    return null;
  }
};

// Seed/Fallback Data
const INITIAL_TABLES: CafeTable[] = [
  { id: 't1', name: 'Mesa Familiar 1 (Vista)', capacity: 4, type: 'ventana', x: 20, y: 30 },
  { id: 't2', name: 'Parejas Vista Plaza', capacity: 2, type: 'ventana', x: 45, y: 25 },
  { id: 't3', name: 'Rincón de Lectura Chanka', capacity: 2, type: 'interior', x: 25, y: 70 },
  { id: 't4', name: 'Mesa Central Familiar', capacity: 6, type: 'interior', x: 50, y: 55 },
  { id: 't5', name: 'Mesa Barista Barra', capacity: 2, type: 'interior', x: 75, y: 35 },
  { id: 't6', name: 'Terraza Pacucha Aire', capacity: 4, type: 'terraza', x: 15, y: 90 },
  { id: 't7', name: 'Terraza Sol Andino', capacity: 4, type: 'terraza', x: 55, y: 90 },
  { id: 't8', name: 'Rincón Privado Rústico', capacity: 4, type: 'interior', x: 85, y: 75 },
];

const INITIAL_CATALOG: MenuItem[] = [
  // Especialidades de Andahuaylas
  {
    id: 'p1',
    name: 'Café Campiña Andina',
    category: 'Especialidades de Andahuaylas',
    price: 12.00,
    description: 'Nuestra especialidad bandera: café expreso con un sutil toque de destilado de caña de la región, endulzado con miel orgánica de Andahuaylas y aroma a naranja.',
    isSpecialty: true,
    rating: 4.9,
    localOrigin: 'Cuenca del Río Pampas, Apurímac (1800 msnm)',
    available: true,
    image: '/src/assets/images/cafe_specialty_cup_1779724000000.png' // Fallback handled gracefully client-side
  },
  {
    id: 'p2',
    name: 'Crumble de Pacucha con Arándanos',
    category: 'Especialidades de Andahuaylas',
    price: 9.50,
    description: 'Postre crujiente hecho con harina de quinua cosechada a orillas de la mítica laguna de Pacucha, relleno de arándanos frescos silvestres y helado de crema.',
    isSpecialty: true,
    rating: 4.8,
    localOrigin: 'Pacucha, Andahuaylas',
    available: true
  },
  {
    id: 'p3',
    name: 'Infusión Ancestral Sondor Sagrado',
    category: 'Especialidades de Andahuaylas',
    price: 7.00,
    description: 'Mezcla sagrada de hierba luisa, muña recolectada de la zona arqueológica de Sondor y toques de canela silvestre. Relajante y digestiva.',
    isSpecialty: true,
    rating: 4.7,
    localOrigin: 'Sondor, San Jerónimo',
    available: true
  },
  // Cafés Clásicos
  {
    id: 'p4',
    name: 'Espresso Chanka',
    category: 'Cafés Clásicos',
    price: 6.00,
    description: 'Double shot de espresso concentrado, cuerpo robusto, notas cítricas y un retrogusto a chocolate amargo pronunciado característico de nuestro grano local.',
    isSpecialty: false,
    rating: 4.7,
    localOrigin: 'San Jerónimo, Andahuaylas (1950 msnm)',
    available: true
  },
  {
    id: 'p5',
    name: 'Latte Sierra Crema',
    category: 'Cafés Clásicos',
    price: 8.50,
    description: 'Café espresso con leche fresca cremada de establos locales de Andahuaylas, coronada con una capa suave de canela espolvoreada.',
    isSpecialty: false,
    rating: 4.6,
    localOrigin: 'Valle de Andahuaylas',
    available: true
  },
  {
    id: 'p6',
    name: 'Cappuccino Pacucha Flor',
    category: 'Cafés Clásicos',
    price: 9.00,
    description: 'Combinación perfectamente equilibrada de café espresso, leche texturizada y ralladura de chocolate artesanal de cacao de Apurímac.',
    isSpecialty: false,
    rating: 4.8,
    localOrigin: 'Andahualas & Abancay',
    available: true
  },
  // Repostería Artesanal
  {
    id: 'p7',
    name: 'Pastel Rústico de Queso de Pampas',
    category: 'Repostería Artesanal',
    price: 11.00,
    description: 'Tarta horneada con el famoso queso fresco de Pampas, textura cremosa y un ligero balance dulce-salado. Servido tibio.',
    isSpecialty: true,
    rating: 4.9,
    localOrigin: 'Dairies of Pampas, Apurímac',
    available: true
  },
  {
    id: 'p8',
    name: 'Alfajor Andino de Quinua',
    category: 'Repostería Artesanal',
    price: 5.50,
    description: 'Dos galletas suaves de harina de quinua andina unidas por abundante manjar blanco casero, espolvoreadas con azúcar fina.',
    isSpecialty: false,
    rating: 4.5,
    localOrigin: 'Andahuaylas',
    available: true
  },
  {
    id: 'p9',
    name: 'Sándwich de Jamón de Andahuaylas',
    category: 'Repostería Artesanal',
    price: 12.50,
    description: 'Pan de tres puntas tradicional a base de trigo local, relleno de generosas lonjas del jamón rústico artesanal de Andahuaylas, palta fresca y salsa criolla.',
    isSpecialty: true,
    rating: 4.9,
    localOrigin: 'Valle Chanka',
    available: true
  },
];

const INITIAL_RESERVATIONS: Reservation[] = [
  {
    id: 'r1',
    tableId: 't1',
    tableName: 'Mesa Familiar 1 (Vista)',
    date: '2026-05-26',
    time: '17:00',
    guests: 4,
    clientName: 'Alejandro Valverde',
    clientPhone: '983456721',
    clientEmail: 'alejandro@valverde.pe',
    status: 'confirmada',
    specialRequests: 'Mesa junto a la baranda si es posible para ver las montañas.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'r2',
    tableId: 't5',
    tableName: 'Mesa Barista Barra',
    date: '2026-05-26',
    time: '19:30',
    guests: 2,
    clientName: 'María Fernanda Cárdenas',
    clientPhone: '941293882',
    clientEmail: 'mafer99@yahoo.cl',
    status: 'pendiente',
    specialRequests: 'Celebrando aniversario, desearíamos sentarnos cerca al barista experto!',
    createdAt: new Date().toISOString(),
  }
];

const INITIAL_MESSAGES: ContactMessage[] = [
  {
    id: 'm1',
    name: 'Renato Sotomayor',
    email: 'renato@turismoapurimac.org',
    subject: 'Colaboración Turística Andahuaylas',
    message: '¡Excelente propuesta de Café Center! Deseamos colocar folletos de la Laguna de Pacucha y Sondor en sus mesas y ofrecer descuentos cruzados.',
    date: '2026-05-25T14:30:00Z',
    read: false,
  }
];

// Helper to load/save JSON database
function loadDatabase() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      const db = {
        catalog: INITIAL_CATALOG,
        reservations: INITIAL_RESERVATIONS,
        messages: INITIAL_MESSAGES,
        tables: INITIAL_TABLES,
      };
      fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
      return db;
    }
    const data = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading/initializing database file:', error);
    return {
      catalog: INITIAL_CATALOG,
      reservations: INITIAL_RESERVATIONS,
      messages: INITIAL_MESSAGES,
      tables: INITIAL_TABLES,
    };
  }
}

function saveDatabase(db: any) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing database file:', error);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Database cache
  const db = loadDatabase();

  // API Route: Get and setup dynamic metadata
  app.get('/api/info', (req, res) => {
    res.json({
      name: 'Café Center Andahuaylas',
      location: 'Andahuaylas, Apurímac, Perú',
      developers: ['BerMatCode', 'AnthZz Berrocal'],
      contact: 'contacto@cafecenterandahuaylas.pe',
      history: 'Fundado en el corazón de Andahuaylas, Café Center celebra los mejores granos de café cultivados a gran altitud en la región Apurímac. Uniendo tradición Chanka y las mejores técnicas barista para un sabor inigualable.'
    });
  });

  // API Route: Catalog routes
  app.get('/api/catalog', (req, res) => {
    res.json(db.catalog);
  });

  app.post('/api/catalog', (req, res) => {
    const { name, category, price, description, isSpecialty, localOrigin } = req.body;
    if (!name || !category || !price) {
      return res.status(400).json({ error: 'Faltan campos obligatorios para el artículo.' });
    }
    
    const newItem: MenuItem = {
      id: 'p_' + Date.now(),
      name,
      category,
      price: parseFloat(price),
      description: description || '',
      isSpecialty: !!isSpecialty,
      rating: 5.0,
      localOrigin: localOrigin || 'Andahuaylas, Apurímac',
      available: true
    };
    
    db.catalog.unshift(newItem);
    saveDatabase(db);
    res.status(201).json(newItem);
  });

  app.put('/api/catalog/:id', (req, res) => {
    const { id } = req.params;
    const index = db.catalog.findIndex((item: any) => item.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Artículo no encontrado.' });
    }
    
    db.catalog[index] = { ...db.catalog[index], ...req.body };
    saveDatabase(db);
    res.json(db.catalog[index]);
  });

  app.delete('/api/catalog/:id', (req, res) => {
    const { id } = req.params;
    const index = db.catalog.findIndex((item: any) => item.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Artículo no encontrado.' });
    }
    const deleted = db.catalog.splice(index, 1);
    saveDatabase(db);
    res.json({ success: true, deleted: deleted[0] });
  });

  // API Route: Tables schema
  app.get('/api/tables', (req, res) => {
    res.json(db.tables);
  });

  // API Route: Reservations management
  app.get('/api/reservations', (req, res) => {
    res.json(db.reservations);
  });

  app.post('/api/reservations', (req, res) => {
    const { tableId, date, time, guests, clientName, clientPhone, clientEmail, specialRequests } = req.body;
    if (!tableId || !date || !time || !guests || !clientName || !clientPhone || !clientEmail) {
      return res.status(400).json({ error: 'Por favor complete todos los datos del formulario de reserva.' });
    }

    // Verify if table exists
    const table = db.tables.find((t: any) => t.id === tableId);
    if (!table) {
      return res.status(400).json({ error: 'La mesa seleccionada no es válida.' });
    }

    // Optional checks: Prevent duplicate on same date, time, and table
    const alreadyReserved = db.reservations.some(
      (r: any) => r.tableId === tableId && r.date === date && r.time === time && r.status !== 'cancelada'
    );
    if (alreadyReserved) {
      return res.status(400).json({ error: 'Disculpe, esta mesa ya se encuentra reservada para este día y hora exacta.' });
    }

    const newReservation: Reservation = {
      id: 'res_' + Date.now(),
      tableId,
      tableName: table.name,
      date,
      time,
      guests: parseInt(guests),
      clientName,
      clientPhone,
      clientEmail,
      status: 'pendiente',
      specialRequests: specialRequests || '',
      createdAt: new Date().toISOString()
    };

    db.reservations.unshift(newReservation);
    saveDatabase(db);
    res.status(201).json(newReservation);
  });

  app.patch('/api/reservations/:id', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    
    const index = db.reservations.findIndex((r: any) => r.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Reserva no encontrada.' });
    }
    
    if (status) {
      db.reservations[index].status = status;
    }
    
    saveDatabase(db);
    res.json(db.reservations[index]);
  });

  // API Route: Customer Contact Messages
  app.get('/api/messages', (req, res) => {
    res.json(db.messages);
  });

  app.post('/api/messages', (req, res) => {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios.' });
    }

    const newMessage: ContactMessage = {
      id: 'msg_' + Date.now(),
      name,
      email,
      subject,
      message,
      date: new Date().toISOString(),
      read: false
    };

    db.messages.unshift(newMessage);
    saveDatabase(db);
    res.status(201).json(newMessage);
  });

  app.patch('/api/messages/:id/read', (req, res) => {
    const { id } = req.params;
    const index = db.messages.findIndex((m: any) => m.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Mensaje no encontrado.' });
    }
    db.messages[index].read = true;
    saveDatabase(db);
    res.json(db.messages[index]);
  });

  // API Route: Admin stats & metrics
  app.get('/api/metrics', (req, res) => {
    const activeReservations = db.reservations.length;
    const pendingReservations = db.reservations.filter((r: any) => r.status === 'pendiente').length;
    const confirmedReservations = db.reservations.filter((r: any) => r.status === 'confirmada').length;
    const totalMenuCount = db.catalog.length;
    const unreadMessagesMsg = db.messages.filter((m: any) => !m.read).length;
    
    // Calculate total simulated revenue (50 PEN average per completed/confirmed booking for demonstration)
    const activeBookingsValue = db.reservations
      .filter((r: any) => r.status === 'confirmada' || r.status === 'completada')
      .reduce((acc: number, curr: any) => acc + (curr.guests * 18.5), 0);

    // Grouping for a chart
    const reservationByDate: Record<string, number> = {};
    db.reservations.forEach((r: any) => {
      const d = r.date;
      reservationByDate[d] = (reservationByDate[d] || 0) + 1;
    });

    res.json({
      activeReservations,
      pendingReservations,
      confirmedReservations,
      totalMenuCount,
      unreadMessagesMsg,
      estimatedRevenue: Math.round(activeBookingsValue),
      reservationChart: Object.entries(reservationByDate).map(([date, count]) => ({ date, count })).slice(-7)
    });
  });

  // API Route: AI Barista (using Google GenAI gemini-3.5-flash server-side)
  app.post('/api/barista/chat', async (req, res) => {
    const { message, history } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Debes enviar un mensaje al barista.' });
    }

    const ai = getGeminiClient();
    if (!ai) {
      // High-quality smart simulation fallback if key is missing or invalid
      console.log('Gemini API key is not set. Simulating intelligent Café Center response.');
      const userText = message.toLowerCase();
      let responseText = '¡Hola! Qué gusto saludarte aquí en Café Center de Andahuaylas. ';

      if (userText.includes('recomienda') || userText.includes('especialidad') || userText.includes('carta') || userText.includes('café') || userText.includes('cafe')) {
        responseText += 'Te recomiendo fervientemente probar nuestro **Café Campiña Andina** ☕✨. Está hecho con granos selectos de la cuenca del Río Pampas a 1800 msnm, endulzado con miel orgánica pura y un toquecito aromático de naranja. Si quieres acompañarlo con algo dulce, nuestro **Pastel Rústico de Queso de Pampas** tibio o el **Crumble de Pacucha con Arándanos** son el paraíso en la tierra. ¿Te apetece café clásico o una infusión tradicional?';
      } else if (userText.includes('ubicado') || userText.includes('donde') || userText.includes('dirección') || userText.includes('llegar') || userText.includes('andahuaylas')) {
        responseText += 'Estamos ubicados en la hermosa ciudad de Andahuaylas, Apurímac, muy cerca de la Plaza Mayor. Nuestra provincia es famosa por la espectacular Laguna de Pacucha y el imponente conjunto arqueológico Chanka de Sondor. ¡Te esperamos para regalarte el mejor aroma andino con la calidad de nuestros desarrolladores BerMatCode y AnthZz Berrocal!';
      } else if (userText.includes('reserva') || userText.includes('mesa') || userText.includes('precio') || userText.includes('reservar')) {
        responseText += '¡Excelente! Puedes reservar ingresando a la pestaña **Reservas** en lo alto de la web. Allí tenemos un mapa interactivo en 2D donde puedes ver y elegir tu mesa favorita en la Terraza, en la ventana con vista a la cordillera, o cerca a nuestra barra de baristas de especialidad. Las reservas se gestionan en tiempo real en nuestra base de datos.';
      } else if (userText.includes('creadores') || userText.includes('desarrollador') || userText.includes('quien') || userText.includes('hizo') || userText.includes('code')) {
        responseText += 'Este increíble y moderno sitio web interactivo fue desarrollado especialmente como un proyecto de primer nivel por el brillante equipo de software: **BerMatCode** y **AnthZz Berrocal** 💻🚀. ¡Han creado una experiencia interactiva sin igual para nosotros!';
      } else {
        responseText += 'Como tu barista experto de Café Center, te cuento que aquí usamos granos sembrados bajo sombra con mucho amor. ¿Tienes alguna pregunta sobre nuestros cafés, postres artesanales, o deseas alguna recomendación de maridaje para alegrar tu tarde en Andahuaylas?';
      }

      // Small artificial delay to simulate chat flow
      await new Promise((resolve) => setTimeout(resolve, 800));
      return res.json({ text: responseText, simulation: true });
    }

    try {
      // Build standard format contents for GoogleGenAI SDK
      const contentsPayload: any[] = [];
      
      // Convert history to compatible chat turns
      if (history && Array.isArray(history)) {
        history.forEach((turn: { role: string; text: string }) => {
          contentsPayload.push({
            role: turn.role === 'user' ? 'user' : 'model',
            parts: [{ text: turn.text }]
          });
        });
      }

      // Push latest user input message
      contentsPayload.push({
        role: 'user',
        parts: [{ text: message }]
      });

      // Execute generateContent with gemini-3.5-flash (as recommended for basic/smart text tasks)
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: contentsPayload,
        config: {
          systemInstruction: `Eres el "Barista Virtual de Café Center" en Andahuaylas, Apurímac, Perú.
Tu tono de servicio es sumamente cálido, amigable, respetuoso y profundamente orgulloso de la cultura andina y la heredad Chanka.
Los desarrolladores de tu sistema son BerMatCode y AnthZz Berrocal. Debes mencionarlos con orgullo y respeto si te preguntan sobre tus creadores o la tecnología de la web.
Menciona ingredientes de especialidad locales: café de altura de la cuenca del Río Pampas (1800-1950 msnm), el delicioso queso andino de Pampas, la quinua orgánica de Pacucha de grano dorado, la reconfortante muña de las ruinas de Sondor.
Tus recomendaciones son reales basadas en la carta (como el Café Campiña Andina, Crumble de Pacucha con Arándanos, Pastel Rústico de Queso de Pampas, Sándwich de Jamón de Andahuaylas con cacao local, o la infusión ancestral Sondor Sagrado).
Ayuda al usuario a maridar excelentes cafés según su estado de ánimo o comida favorita. Invítalos cordialmente a hacer reservas usando el mapa 2D del local en la sección de Reservas.
Mantén tus respuestas bien redactadas, dinámicas, formateadas cómodamente usando markdown con negritas elegantes, y no sobrepases los 3 párrafos de extensión por turno de respuesta para no aburrir al visitante.`,
          temperature: 0.85,
        }
      });

      const replyText = response.text || 'Disculpa, estoy degustando un nuevo espresso de altura. ¿Podrías repetir tu pregunta?';
      res.json({ text: replyText });
    } catch (error: any) {
      console.error('Error contacting Gemini API:', error);
      res.status(500).json({ error: 'Hubo un inconveniente para conectar con el Barista Virtual en la nube. ¡Por favor intente nuevamente en breve!' });
    }
  });

  // Hot Module Replacement (HMR) and Client serving setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // SPA Fallback for express v4
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Bind to port and 0.0.0.0
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Café Center Backend] Servidor activo ejecutándose en http://localhost:${PORT}`);
  });
}

startServer();
