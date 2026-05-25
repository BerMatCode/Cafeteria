/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Inicio from './components/Inicio';
import Catalogo from './components/Catalogo';
import Reservas from './components/Reservas';
import BaristaAI from './components/BaristaAI';
import AdminPanel from './components/AdminPanel';
import Footer from './components/Footer';

export default function App() {
  const [activeTab, setActiveTab] = useState('inicio');
  const [isAdmin, setIsAdmin] = useState(false);

  // Dynamic document title update based on tab
  useEffect(() => {
    const titles: Record<string, string> = {
      inicio: 'Café Center | Bienvenidos a Andahuaylas',
      catalogo: 'Carta & Especialidades de Altura | Café Center',
      reservas: 'Mapa de Mesas 2D & Reservas | Café Center',
      barista: 'Pregunta al Barista Virtual AI | Café Center',
      admin: 'Consola del Administrador | Café Center',
    };
    document.title = titles[activeTab] || 'Café Center Andahuaylas';
  }, [activeTab]);

  const renderActiveContent = () => {
    switch (activeTab) {
      case 'inicio':
        return (
          <Inicio
            onExploreMenu={() => setActiveTab('catalogo')}
            onBookTable={() => setActiveTab('reservas')}
          />
        );
      case 'catalogo':
        return <Catalogo />;
      case 'reservas':
        return <Reservas />;
      case 'barista':
        return <BaristaAI />;
      case 'admin':
        return <AdminPanel />;
      default:
        return (
          <Inicio
            onExploreMenu={() => setActiveTab('catalogo')}
            onBookTable={() => setActiveTab('reservas')}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-stone-50 text-stone-800 antialiased selection:bg-amber-500 selection:text-stone-950">
      
      {/* 1. Header Navigation Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isAdmin={isAdmin}
        setIsAdmin={setIsAdmin}
      />

      {/* 2. Primary Page Content Canvas */}
      <main className="flex-grow pt-8 sm:pt-12">
        <div className="max-w-7xl mx-auto">
          {renderActiveContent()}
        </div>
      </main>

      {/* 3. Solid brand footer with developers credits */}
      <Footer />

    </div>
  );
}
