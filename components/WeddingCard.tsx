
import React from 'react';
import { Wedding } from '../types';
import { getGoogleCalendarUrl, downloadIcsFile } from '../utils/calendar';
import { Calendar, MapPin, Music, FileText, Trash2, ExternalLink, PlayCircle } from 'lucide-react';

interface WeddingCardProps {
  wedding: Wedding;
  onDelete: (id: string) => void;
  onSelect: (wedding: Wedding) => void;
  onToggleStatus: (id: string) => void;
}

const WeddingCard: React.FC<WeddingCardProps> = ({ wedding, onDelete, onSelect, onToggleStatus }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-all group">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-bold text-slate-800">{wedding.clientName}</h3>
          <div className="flex items-center text-slate-500 mt-1 space-x-4 text-sm">
            <span className="flex items-center"><Calendar size={14} className="mr-1" /> {wedding.date}</span>
            <span className="flex items-center font-medium text-amber-600">{wedding.startTime} - {wedding.endTime}</span>
          </div>
        </div>
        <button 
          onClick={() => onToggleStatus(wedding.id)}
          className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
            wedding.status === 'confirmed' ? 'bg-green-100 text-green-700' : 
            wedding.status === 'completed' ? 'bg-slate-100 text-slate-500' : 'bg-amber-100 text-amber-700'
          }`}
        >
          {wedding.status}
        </button>
      </div>

      <div className="space-y-2 mb-6">
        <div className="flex items-center text-slate-600 text-sm">
          <MapPin size={16} className="mr-2 text-slate-400" />
          {wedding.location}
        </div>
        
        <div className="flex flex-col gap-1">
          {wedding.chordSheetUrl && (
            <a 
              href={wedding.chordSheetUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="flex items-center text-indigo-600 text-sm hover:underline"
            >
              <FileText size={16} className="mr-2 text-indigo-400" />
              Link de Cifras <ExternalLink size={12} className="ml-1" />
            </a>
          )}
          {wedding.playlistUrl && (
            <a 
              href={wedding.playlistUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="flex items-center text-emerald-600 text-sm hover:underline"
            >
              <PlayCircle size={16} className="mr-2 text-emerald-400" />
              Link da Playlist <ExternalLink size={12} className="ml-1" />
            </a>
          )}
        </div>

        <div className="flex items-center text-slate-600 text-sm pt-1">
          <Music size={16} className="mr-2 text-slate-400" />
          {wedding.playlist.length} músicas detalhadas
        </div>
      </div>

      <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-50">
        <button 
          onClick={() => onSelect(wedding)}
          className="flex-1 px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-medium hover:bg-slate-800 transition-colors"
        >
          Ver Repertório
        </button>
        <div className="flex gap-2">
          <a 
            href={getGoogleCalendarUrl(wedding)} 
            target="_blank" 
            rel="noopener noreferrer"
            title="Google Calendar"
            className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors text-slate-600"
          >
            <img src="https://www.gstatic.com/calendar/images/dynamiclogo_2020q4/calendar_31_2x.png" className="w-5 h-5" alt="Google" />
          </a>
          <button 
            onClick={() => downloadIcsFile(wedding)}
            title="Apple/iCloud Calendar"
            className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors text-slate-600"
          >
            <Calendar size={20} />
          </button>
          <button 
            onClick={() => onDelete(wedding.id)}
            className="p-2 border border-red-100 rounded-xl hover:bg-red-50 text-red-500 transition-colors"
          >
            <Trash2 size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default WeddingCard;
