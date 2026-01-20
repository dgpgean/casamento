
import React, { useState } from 'react';
import { Song, WeddingTheme } from '../types';
import { suggestSongs } from '../services/geminiService';
import { Plus, Sparkles, Trash2, ExternalLink, Loader2, Music } from 'lucide-react';

interface PlaylistManagerProps {
  playlist: Song[];
  onUpdate: (playlist: Song[]) => void;
}

const PlaylistManager: React.FC<PlaylistManagerProps> = ({ playlist, onUpdate }) => {
  const [loading, setLoading] = useState(false);
  const [newSong, setNewSong] = useState({ title: '', artist: '' });
  const [theme, setTheme] = useState<WeddingTheme>('Pop/Rock');

  const addSong = (song: Omit<Song, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    onUpdate([...playlist, { ...song, id }]);
  };

  const removeSong = (id: string) => {
    onUpdate(playlist.filter(s => s.id !== id));
  };

  const handleSuggest = async () => {
    setLoading(true);
    try {
      const suggestions = await suggestSongs(theme);
      const formatted = suggestions.map((s: any) => ({
        id: Math.random().toString(36).substr(2, 9),
        title: s.title,
        artist: s.artist
      }));
      onUpdate([...playlist, ...formatted]);
    } catch (error) {
      console.error(error);
      alert("Erro ao sugerir músicas. Verifique sua conexão.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 items-end bg-slate-50 p-4 rounded-xl border border-slate-200">
        <div className="flex-1 space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase">Título da Música</label>
          <input 
            type="text" 
            value={newSong.title}
            onChange={e => setNewSong({ ...newSong, title: e.target.value })}
            placeholder="Ex: Perfect"
            className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
          />
        </div>
        <div className="flex-1 space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase">Artista</label>
          <input 
            type="text" 
            value={newSong.artist}
            onChange={e => setNewSong({ ...newSong, artist: e.target.value })}
            placeholder="Ex: Ed Sheeran"
            className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
          />
        </div>
        <button 
          onClick={() => {
            if (newSong.title && newSong.artist) {
              addSong(newSong);
              setNewSong({ title: '', artist: '' });
            }
          }}
          className="bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus />
        </button>
      </div>

      <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-6 rounded-2xl border border-amber-100 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-amber-100 text-amber-600 rounded-full">
            <Sparkles size={24} />
          </div>
          <div>
            <h4 className="font-bold text-amber-900">Sugestão de Repertório</h4>
            <p className="text-sm text-amber-700">Deixe a IA sugerir músicas baseadas no tema.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <select 
            value={theme}
            onChange={e => setTheme(e.target.value as WeddingTheme)}
            className="bg-white px-3 py-2 rounded-xl border border-amber-200 outline-none text-sm"
          >
            <option value="Classical">Erudito</option>
            <option value="Pop/Rock">Pop / Rock</option>
            <option value="Romantic">Romântico</option>
            <option value="Jazz">Jazz</option>
            <option value="Religious">Religioso</option>
            <option value="Party">Festa</option>
          </select>
          <button 
            onClick={handleSuggest}
            disabled={loading}
            className="flex items-center px-4 py-2 bg-amber-600 text-white rounded-xl font-medium hover:bg-amber-700 disabled:opacity-50 transition-all shadow-sm"
          >
            {loading ? <Loader2 className="animate-spin mr-2" /> : <Sparkles className="mr-2" size={18} />}
            Sugerir
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <h4 className="font-bold text-slate-700 flex items-center">
          <Music size={18} className="mr-2" /> 
          Lista de Músicas ({playlist.length})
        </h4>
        {playlist.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 italic">
            Nenhuma música adicionada ainda
          </div>
        ) : (
          <div className="grid gap-2">
            {playlist.map((song) => (
              <div key={song.id} className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-xl hover:border-indigo-100 transition-colors">
                <div>
                  <div className="font-bold text-slate-800">{song.title}</div>
                  <div className="text-sm text-slate-500">{song.artist}</div>
                </div>
                <div className="flex items-center gap-2">
                  <a 
                    href={`https://www.cifraclub.com.br/?q=${encodeURIComponent(song.title + ' ' + song.artist)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                    title="Buscar Cifra"
                  >
                    <ExternalLink size={18} />
                  </a>
                  <button 
                    onClick={() => removeSong(song.id)}
                    className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PlaylistManager;
