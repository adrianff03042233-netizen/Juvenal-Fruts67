
import React, { useState, useMemo, useEffect } from 'react';
import { MAIN_CATEGORIES, SUB_CATEGORIES, PRODUCTS } from './constants';
import { Category, SubCategory, Product, Ticket, OrderStatus } from './types';
import Navbar from './components/Navbar';
import CategorySection from './components/CategorySection';
import ProductGrid from './components/ProductGrid';
import TicketHistory from './components/TicketHistory';
import SearchBar from './components/SearchBar';
import Footer from './components/Footer';
import HowItWorks from './components/HowItWorks';
import SecurityInfo from './components/SecurityInfo';
import PurchaseModal from './components/PurchaseModal';
import AdminPanel from './components/AdminPanel';

const App: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>(() => {
    try {
      const saved = localStorage.getItem('juvenal_tickets');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [isDeliveryOnline, setIsDeliveryOnline] = useState<boolean>(true);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [activeSubCategoryId, setActiveSubCategoryId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [view, setView] = useState<'home' | 'tickets' | 'info'>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const officialLogo = "https://cdn-icons-png.flaticon.com/512/3252/3252873.png"; 

  useEffect(() => {
    localStorage.setItem('juvenal_tickets', JSON.stringify(tickets));
  }, [tickets]);

  const activeCategory = useMemo(() => 
    MAIN_CATEGORIES.find(c => c.id === activeCategoryId), 
  [activeCategoryId]);

  const activeSubCategory = useMemo(() => 
    SUB_CATEGORIES.find(s => s.id === activeSubCategoryId), 
  [activeSubCategoryId]);

  const availableSubCategories = useMemo(() => 
    SUB_CATEGORIES.filter(s => s.parentId === activeCategoryId), 
  [activeCategoryId]);

  const filteredProducts = useMemo(() => {
    let result = PRODUCTS;
    if (activeSubCategoryId) {
      result = result.filter(p => p.subCategoryId === activeSubCategoryId);
    } else if (activeCategoryId) {
      // Se tiver categoria mas não sub, não mostrar produtos (conforme regra)
      return [];
    }
    
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      // Na busca, mostramos produtos de qualquer lugar
      result = PRODUCTS.filter(p => p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q));
    }
    return result;
  }, [activeCategoryId, activeSubCategoryId, searchQuery]);

  const handlePurchase = (product: Product) => {
    const newTicket: Ticket = {
      id: `TK-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      productId: product.id,
      productName: product.name,
      purchaseDate: new Date().toLocaleString('pt-BR'),
      status: OrderStatus.OPEN
    };
    setTickets(prev => [newTicket, ...prev]);
    setSelectedProduct(product);
  };

  const handleBack = () => {
    if (activeSubCategoryId) {
      setActiveSubCategoryId(null);
    } else {
      setActiveCategoryId(null);
    }
    setSearchQuery('');
  };

  const isBrowsing = !!activeCategoryId || !!searchQuery;

  return (
    <div className="min-h-screen flex flex-col bg-black text-white">
      <style>{`
        @keyframes float { 0%, 100% { transform: translateY(0) rotate(0); } 50% { transform: translateY(-15px) rotate(1deg); } }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .glow-juvena { filter: drop-shadow(0 0 15px rgba(132, 204, 22, 0.4)); }
      `}</style>

      <Navbar 
        onTicketsClick={() => setView('tickets')}
        onHomeClick={() => { setView('home'); setActiveCategoryId(null); setActiveSubCategoryId(null); setSearchQuery(''); }}
        onInfoClick={() => setView('info')}
        isOnline={isDeliveryOnline}
        mascotUrl={officialLogo}
      />

      <main className="flex-grow pt-32 pb-20 px-4 max-w-7xl mx-auto w-full relative z-10">
        {view === 'home' && (
          <div className="animate-fadeIn">
            {!isBrowsing && (
              <section className="flex flex-col lg:flex-row items-center justify-center gap-12 mb-20">
                <div className="relative text-center lg:text-left order-2 lg:order-1">
                  <h1 className="text-6xl md:text-8xl font-gamer font-black mb-4 tracking-tighter uppercase leading-none">
                    <span className="gradient-text">JUVENA</span><br/><span className="text-white">FRUITS</span>
                  </h1>
                  <p className="text-gray-400 max-w-md mx-auto lg:mx-0 text-base mb-10 font-medium">
                    O terminal de elite para itens Blox Fruits. Navegação limpa, segura e organizada por categorias.
                  </p>
                  <SearchBar value={searchQuery} onChange={setSearchQuery} />
                </div>
                <div className="relative group order-1 lg:order-2">
                  <div className="absolute inset-0 bg-lime-500/5 blur-[120px] rounded-full group-hover:bg-lime-500/10 transition-all"></div>
                  <img src={officialLogo} alt="Juvena Logo" className="w-72 md:w-80 lg:w-[400px] object-contain relative z-10 animate-float glow-juvena" />
                </div>
              </section>
            )}

            {isBrowsing && (
              <div className="mb-12 flex flex-col sm:flex-row items-center gap-6">
                <button 
                  onClick={handleBack}
                  className="group flex items-center gap-3 p-4 bg-white/5 rounded-2xl hover:bg-lime-500/10 transition-all border border-white/10 hover:border-lime-500/30"
                >
                  <svg className="w-5 h-5 text-gray-500 group-hover:text-lime-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"/></svg>
                  <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 group-hover:text-white">Voltar</span>
                </button>
                <div className="flex-grow">
                   <SearchBar value={searchQuery} onChange={setSearchQuery} />
                </div>
              </div>
            )}

            {/* FLUXO DE NAVEGAÇÃO */}
            {!searchQuery ? (
              <>
                {/* NÍVEL 1: CATEGORIAS PRINCIPAIS */}
                {!activeCategoryId && (
                  <div className="space-y-12">
                    <div className="flex items-center justify-between border-b border-white/5 pb-4">
                      <h2 className="text-xl font-gamer font-black text-white uppercase tracking-widest">Escolha uma Categoria</h2>
                      <span className="text-[10px] text-lime-500 font-bold uppercase tracking-[0.2em]">Seleção de Elite</span>
                    </div>
                    <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      {MAIN_CATEGORIES.map(category => (
                        <CategorySection key={category.id} category={category} onClick={() => setActiveCategoryId(category.id)} />
                      ))}
                    </section>
                  </div>
                )}

                {/* NÍVEL 2: SUBCATEGORIAS (NÃO MOSTRA PRODUTOS) */}
                {activeCategoryId && !activeSubCategoryId && (
                  <div className="space-y-12">
                     <div className="text-center mb-16">
                        <span className="text-lime-500 text-[10px] font-black uppercase tracking-[0.4em] mb-4 block">Categoria Selecionada</span>
                        <h2 className="text-4xl md:text-5xl font-gamer font-black text-white uppercase">{activeCategory?.name}</h2>
                     </div>
                     <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
                        {availableSubCategories.map(sub => (
                          <button 
                            key={sub.id}
                            onClick={() => setActiveSubCategoryId(sub.id)}
                            className="group relative p-10 bg-white/5 border border-white/10 rounded-[2.5rem] hover:border-lime-500/40 transition-all hover:scale-[1.02] text-center"
                          >
                            <div className="text-5xl mb-6 group-hover:scale-110 transition-transform">{sub.icon}</div>
                            <h3 className="text-xl font-gamer font-bold text-white uppercase mb-2 group-hover:text-lime-500">{sub.name}</h3>
                            <p className="text-xs text-gray-500 group-hover:text-gray-300">{sub.description}</p>
                            <div className="absolute inset-x-10 bottom-0 h-1 bg-lime-500/0 group-hover:bg-lime-500/50 rounded-full transition-all"></div>
                          </button>
                        ))}
                     </section>
                  </div>
                )}

                {/* NÍVEL 3: PRODUTOS */}
                {activeSubCategoryId && (
                   <div className="space-y-12">
                      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/5 pb-6">
                        <div>
                          <span className="text-lime-500 text-[10px] font-black uppercase tracking-[0.2em]">{activeCategory?.name}</span>
                          <h2 className="text-3xl font-gamer font-black text-white uppercase mt-1">{activeSubCategory?.name}</h2>
                        </div>
                        <div className="flex items-center gap-2">
                           <span className="w-2 h-2 rounded-full bg-lime-500 animate-pulse"></span>
                           <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Estoque Disponível</span>
                        </div>
                      </div>
                      <ProductGrid 
                        products={filteredProducts} 
                        onPurchase={handlePurchase} 
                        isStoreOnline={isDeliveryOnline}
                      />
                   </div>
                )}
              </>
            ) : (
              /* BUSCA GLOBAL */
              <div className="space-y-8">
                <h2 className="text-xl font-gamer font-bold uppercase text-gray-500">Resultados da busca por: <span className="text-white">"{searchQuery}"</span></h2>
                <ProductGrid 
                  products={filteredProducts} 
                  onPurchase={handlePurchase} 
                  isStoreOnline={isDeliveryOnline}
                  onClearFilters={() => setSearchQuery('')}
                />
              </div>
            )}
          </div>
        )}

        {view === 'tickets' && <div className="animate-fadeIn"><TicketHistory tickets={tickets} /></div>}
        {view === 'info' && <div className="space-y-20 animate-fadeIn"><HowItWorks /><SecurityInfo mascotUrl={officialLogo} /></div>}
      </main>

      <Footer onAdminClick={() => setIsAdminOpen(true)} />

      {selectedProduct && <PurchaseModal product={selectedProduct} onClose={() => setSelectedProduct(null)} mascotUrl={officialLogo} />}
      {isAdminOpen && <AdminPanel isOnline={isDeliveryOnline} onToggle={setIsDeliveryOnline} onClose={() => setIsAdminOpen(false)} />}
    </div>
  );
};

export default App;
