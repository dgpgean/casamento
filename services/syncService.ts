
import { Wedding, Activity } from '../types';

const CHANNEL_NAME = 'wedding_agenda_sync';
const STORAGE_KEY = 'wedding_gigs_db';
const USER_KEY = 'musician_identity';

// Na Vercel, você usaria uma URL de API real aqui
const API_ENDPOINT = '/api/weddings'; 

const channel = new BroadcastChannel(CHANNEL_NAME);

export const syncService = {
  // Retorna se o app está configurado para usar um banco remoto
  isCloudEnabled(): boolean {
    return false; // Mude para true quando tiver o backend na Vercel
  },

  getUserName(): string {
    return localStorage.getItem(USER_KEY) || 'Músico ' + Math.floor(Math.random() * 100);
  },

  setUserName(name: string) {
    localStorage.setItem(USER_KEY, name);
  },

  async getWeddings(): Promise<Wedding[]> {
    if (this.isCloudEnabled()) {
      try {
        const res = await fetch(API_ENDPOINT);
        return await res.json();
      } catch (e) {
        console.error("Erro ao buscar do SQLite/Cloud", e);
      }
    }
    
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  async saveWedding(wedding: Wedding, isNew: boolean = false) {
    const userName = this.getUserName();
    const weddings = await this.getWeddings();
    
    let updatedWeddings;
    const enrichedWedding = { 
      ...wedding, 
      lastModifiedBy: userName, 
      updatedAt: Date.now() 
    };

    if (isNew) {
      updatedWeddings = [...weddings, enrichedWedding];
    } else {
      updatedWeddings = weddings.map(w => w.id === wedding.id ? enrichedWedding : w);
    }
    
    // Persistência
    if (this.isCloudEnabled()) {
      await fetch(API_ENDPOINT, {
        method: 'POST',
        body: JSON.stringify(enrichedWedding)
      });
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedWeddings));
    }
    
    // Notifica outras abas/usuários em tempo real
    channel.postMessage({
      type: isNew ? 'created' : 'updated',
      wedding: enrichedWedding,
      userName
    });
    
    return updatedWeddings;
  },

  async deleteWedding(id: string, clientName: string) {
    const weddings = await this.getWeddings();
    const updatedWeddings = weddings.filter(w => w.id !== id);
    const userName = this.getUserName();
    
    if (this.isCloudEnabled()) {
      await fetch(`${API_ENDPOINT}/${id}`, { method: 'DELETE' });
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedWeddings));
    }
    
    channel.postMessage({
      type: 'deleted',
      weddingId: id,
      clientName,
      userName
    });
    
    return updatedWeddings;
  },

  subscribe(callback: (msg: any) => void) {
    channel.onmessage = (event) => callback(event.data);
  }
};
