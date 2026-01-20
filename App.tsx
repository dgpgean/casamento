
import React, { useState, useEffect, useCallback } from 'react';
import { Wedding, Song } from './types';
import WeddingCard from './components/WeddingCard';
import WeddingForm from './components/WeddingForm';
import PlaylistManager from './components/PlaylistManager';
import { syncService } from './services/syncService';
import { NotificationSystem, Toast } from './components/NotificationSystem';
import { Plus, Music2, Calendar, Search, ArrowLeft, Heart, UserCircle, RefreshCcw, Database, ShieldCheck, Settings } from 'lucide-react';

const App: React.FC = () => {
  const [weddings, setWeddings] = useState<Wedding[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedWedding, setSelectedWedding] = useState<Wedding | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [userName, setUserName] = useState(syncService.getUserName());
  const [isSyncing, setIsSyncing] = useState(false);
  const [showAdminMenu, setShowAdminMenu] = useState(false);

  const addToast = useCallback((message: string, userName: string, type: Toast['type'] = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, userName, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  }, []);

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  useEffect(() => {
    const loadData = async () => {
      setIsSyncing(true);
      const data = await syncService.getWeddings();
      setWeddings(data);
      setIsSyncing(false);
    };
    loadData();

    syncService.subscribe((msg) => {
      if (msg.type === 'created') {
        setWeddings(prev => [...prev, msg.wedding]);
        addToast(`Novo evento criado: ${msg.wedding.clientName}`, msg.userName, 'success');
      } else if (msg.type === 'updated') {
        setWeddings(prev => prev.map(w => w.id === msg.wedding.id ? msg.wedding : w));
        addToast(`Evento atualizado: ${msg.wedding.clientName}`, msg.userName, 'info');
        setSelectedWedding(prev => prev?.id === msg.wedding.id ? msg.wedding : prev);
      } else if (msg.type === 'deleted') {
        setWeddings(prev => prev.filter(w => w.id !== msg.weddingId));
        addToast(`Evento removido: ${msg.clientName}`, msg.userName, 'warning');
        if (selectedWedding?.id === msg.weddingId) setSelectedWedding(null);
      }
    });
  }, [addToast, selectedWedding?.id]);

  const handleAddWedding = async (newWedding: Omit<Wedding, 'id' | 'playlist'>) => {
    setIsSyncing(true);
    const weddingWithId: Wedding = {
      ...newWedding,
      id: Math.random().toString(36).substr(2, 9),
      playlist: [],
      updatedAt: Date.now()
    };
    const updated = await syncService.saveWedding(weddingWithId, true);
    setWeddings(updated);
    setShowForm(false);
    setIsSyncing(false);
  };

  const handleDeleteWedding = async (id: string) => {
    const wedding = weddings.find(w => w.id === id);
    if (wedding && confirm(`EXCLUIR EVENTO: ${wedding.clientName}? Esta ação sincroniza para todos os ADMs.`)) {
      setIsSyncing(true);
      const updated = await syncService.deleteWedding(id, wedding.clientName);
      setWeddings(updated);
      setIsSyncing(false);
    }
  };

  const handleUpdatePlaylist = async (playlist: Song[]) => {
    if (selectedWedding) {
      setIsSyncing(true);
      const updatedWedding = { ...selectedWedding, playlist, updatedAt: Date.now() };
      const updatedList = await syncService.saveWedding(updatedWedding);
      setWeddings(updatedList);
      setSelectedWedding(updatedWedding);
      setIsSyncing(false);
    }
  };

  const toggleStatus = async (id: string) => {
    const wedding = weddings.find(w => w.id === id);
    if (!wedding) return;

    const statuses: Wedding['status'][] = ['pending', 'confirmed', 'completed'];
    const nextStatus = statuses[(statuses.indexOf(wedding.status) + 1) % statuses.length];
    
    setIsSyncing(true);
    const updatedWedding = { ...wedding, status: nextStatus, updatedAt: Date.now() };
    const updatedList = await syncService.saveWedding(updatedWedding);
    setWeddings(updatedList);
    setIsSyncing(false);
  };

  const changeIdentity = () => {
    const name = prompt('Nome do Administrador:', userName);
    if (name) {
      setUserName(name);
      syncService.setUserName(name);
      addToast('Sua identidade foi atualizada', name, 'success');
    }
  };

  const filteredWeddings = weddings
    .filter(w => w.clientName.toLowerCase().includes(searchQuery.toLowerCase()) || w.location.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-20">
      <NotificationSystem toasts={toasts} removeToast={removeToast} />
      
      <header className="bg-white border-b border-slate-100 sticky top-0 z-30 px-4 md:px-6 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 md:gap-3 shrink-0">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg">
              <ShieldCheck size={24} />
            </div>
            <h1 className="text-xl md:text-2xl font-black tracking-tight hidden xs:block">Melody<span className="text-indigo-600">Admin</span></h1>
          </div>
          
          <div className="flex-1 max-w-md hidden md:block">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Pesquisar na agenda compartilhada..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-slate-100 border-none rounded-2xl py-2 pl-10 pr-4 focus:ring-2 focus:ring-indigo-500/20 focus:bg-white outline-none transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            <div className="hidden sm:flex items-center gap-2 text-[10px] font-bold text-slate-400 bg-slate-50 px-3 py-2 rounded-full border border-slate-100 uppercase tracking-tighter">
              <Database size={12} className={isSyncing ? "text-amber-500 animate-pulse" : "text-emerald-500"} />
              {syncService.isCloudEnabled() ? 'Cloud Active' : 'Local SQLite'}
            </div>
            
            <button 
              onClick={changeIdentity}
              className="flex items-center gap-2 px-3 py-2 text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 transition-all"
            >
              <UserCircle size={20} className="text-indigo-500" />
              <span className="text-xs font-bold hidden sm:inline">{userName}</span>
            </button>

            <button 
              onClick={() => setShowForm(true)}
              className="bg-slate-900 text-white p-2.5 md:px-5 md:py-2.5 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg flex items-center gap-2"
            >
              <Plus size={20} />
              <span className="hidden md:inline">Novo</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        {!selectedWedding ? (
          <>
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
              <div>
                <h2 className="text-3xl font-black text-slate-800">Painel de Eventos</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded text-[10px] font-black uppercase tracking-widest">
                    Acesso Administrador
                  </span>
                  <p className="text-slate-500 text-sm">Total de {weddings.length} casamentos sincronizados.</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setShowAdminMenu(!showAdminMenu)}
                  className={`p-2 rounded-xl border transition-all ${showAdminMenu ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-400'}`}
                >
                  <Settings size={20} />
                </button>
              </div>
            </div>

            {showAdminMenu && (
              <div className="mb-8 p-6 bg-slate-900 rounded-3xl text-white shadow-xl animate-in fade-in slide-in-from-top-4 duration-300">
                <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
                  <RefreshCcw size={18} className="text-indigo-400" /> Configurações de Deploy (Vercel)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                    <p className="font-bold text-indigo-300 mb-1">Passo 1: Banco SQLite</p>
                    <p className="text-slate-400 text-xs">Crie um banco no <b>Turso.tech</b> para persistência real.</p>
                  </div>
                  <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                    <p className="font-bold text-emerald-300 mb-1">Passo 2: Vercel Env</p>
                    <p className="text-slate-400 text-xs">Adicione as chaves TURSO_URL nas variáveis de ambiente.</p>
                  </div>
                </div>
              </div>
            )}

            {filteredWeddings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredWeddings.map(wedding => (
                  <WeddingCard 
                    key={wedding.id} 
                    wedding={wedding} 
                    onDelete={() => handleDeleteWedding(wedding.id)}
                    onSelect={setSelectedWedding}
                    onToggleStatus={toggleStatus}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm text-center px-6">
                <div className="w-16 h-16 bg-slate-50 text-slate-200 rounded-full flex items-center justify-center mb-6">
                  <Heart size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-800">Sua base de dados está vazia</h3>
                <p className="text-slate-500 mt-2 max-w-xs text-sm">Qualquer administrador pode adicionar eventos aqui para que apareçam para todo o grupo.</p>
              </div>
            )}
          </>
        ) : (
          <div className="max-w-4xl mx-auto">
            <button 
              onClick={() => setSelectedWedding(null)}
              className="flex items-center text-slate-500 hover:text-slate-800 font-bold mb-8 transition-colors group bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100"
            >
              <ArrowLeft className="mr-2 group-hover:-translate-x-1 transition-transform" /> Voltar para Agenda Geral
            </button>
            
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden mb-8">
              <div className="bg-slate-900 p-6 md:p-8 text-white relative">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-3xl md:text-4xl font-black mb-2">{selectedWedding.clientName}</h2>
                    <div className="flex flex-wrap gap-4 text-slate-400 text-xs md:text-sm">
                      <span className="flex items-center"><Calendar size={16} className="mr-2" /> {selectedWedding.date}</span>
                      <span className="flex items-center text-indigo-400 font-bold">
                        <UserCircle size={16} className="mr-2" /> {selectedWedding.lastModifiedBy || 'Origem'}
                      </span>
                    </div>
                  </div>
                  <div className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-2xl text-white font-black text-sm md:text-lg">
                    {selectedWedding.startTime}
                  </div>
                </div>
              </div>
              <div className="p-6 md:p-8">
                <PlaylistManager 
                  playlist={selectedWedding.playlist} 
                  onUpdate={handleUpdatePlaylist} 
                />
              </div>
            </div>
          </div>
        )}
      </main>

      {showForm && (
        <WeddingForm 
          onSave={handleAddWedding} 
          onClose={() => setShowForm(false)} 
        />
      )}
    </div>
  );
};

export default App;
