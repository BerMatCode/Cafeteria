import React, { useState } from 'react';
import { Coffee, Menu, X, Landmark, Table, MessageSquare, ShieldAlert } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isAdmin: boolean;
  setIsAdmin: (admin: boolean) => void;
}

export default function Header({ activeTab, setActiveTab, isAdmin, setIsAdmin }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigationItems = [
    { id: 'inicio', label: 'Inicio', icon: Landmark },
    { id: 'catalogo', label: 'Nuestra Carta', icon: Coffee },
    { id: 'reservas', label: 'Reservar Mesa', icon: Table },
    { id: 'barista', label: 'Barista Virtual AI', icon: MessageSquare },
  ];

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-[100] bg-[#1c130d]/95 backdrop-blur-md border-b border-[#2d1e15] shadow-xl text-stone-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo Brand / Identity of Andahuaylas */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => handleTabClick('inicio')}>
            <div className="p-2.5 bg-amber-700/20 rounded-xl border border-amber-500/30 text-amber-400">
              <Coffee className="h-7 w-7 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white font-sans flex items-center gap-1.5">
                Café <span className="text-amber-500">Center</span>
              </h1>
              <p className="text-[10px] uppercase tracking-widest text-amber-500/80 font-mono">Andahuaylas</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-btn-${item.id}`}
                  onClick={() => handleTabClick(item.id)}
                  className={`flex items-center space-x-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${
                    isActive
                      ? 'bg-amber-600 text-stone-900 shadow-md shadow-amber-600/20 font-semibold'
                      : 'text-stone-300 hover:bg-stone-800/60 hover:text-white'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Admin Mode Toggle Option */}
          <div className="hidden md:flex items-center space-x-3">
            <button
               id="admin-mode-toggle"
               onClick={() => {
                 setIsAdmin(!isAdmin);
                 if (!isAdmin) {
                   setActiveTab('admin');
                 } else {
                   setActiveTab('inicio');
                 }
               }}
               className={`flex items-center space-x-2 px-4 py-2 rounded-full text-xs font-mono border transition-all duration-300 ${
                 isAdmin
                  ? 'bg-rose-500/10 text-rose-400 border-rose-500/30 hover:bg-rose-500/20'
                  : 'bg-stone-800/40 text-stone-400 border-stone-700 hover:text-white hover:border-stone-500'
               }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>{isAdmin ? 'Modo: Administrador' : 'Panel de Admin'}</span>
            </button>
          </div>

          {/* Mobile Menu Button Hook */}
          <div className="flex md:hidden items-center space-x-2">
            <button
               id="nav-mobile-admin-toggle"
               onClick={() => {
                 setIsAdmin(!isAdmin);
                 setActiveTab(isAdmin ? 'inicio' : 'admin');
               }}
               className={`p-2 rounded-lg ${isAdmin ? 'text-rose-400 bg-rose-500/10' : 'text-stone-400'}`}
               title="Administrador"
            >
              <ShieldAlert className="h-5 w-5" />
            </button>
            <button
              id="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 rounded-xl bg-stone-800/50 text-stone-200 hover:text-white hover:bg-stone-800 focus:outline-none"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#1c130d] border-t border-[#2d1e15] py-4 px-4 space-y-2 animate-fade-in">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-mob-btn-${item.id}`}
                onClick={() => handleTabClick(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-base font-medium transition-all ${
                  isActive
                    ? 'bg-amber-600 text-stone-900 font-semibold'
                    : 'text-stone-300 hover:bg-stone-800'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
          <div className="pt-4 border-t border-[#2d1e15]">
            <button
              id="nav-mob-admin-action"
              onClick={() => {
                setIsAdmin(!isAdmin);
                handleTabClick(isAdmin ? 'inicio' : 'admin');
              }}
              className={`w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-lg text-sm font-mono border transition-all ${
                isAdmin
                  ? 'bg-rose-500/15 text-rose-400 border-rose-500/40'
                  : 'bg-stone-800/50 text-stone-400 border-stone-700'
              }`}
            >
              <ShieldAlert className="h-4 w-4" />
              <span>{isAdmin ? 'ADMINISTRADOR ACTIVO' : 'ENTRAR AL PANEL ADMIN'}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
