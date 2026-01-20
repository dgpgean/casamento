
import React, { useEffect, useState } from 'react';
import { Bell, X, Info, CheckCircle, AlertCircle, User } from 'lucide-react';

export interface Toast {
  id: string;
  message: string;
  userName: string;
  type: 'info' | 'success' | 'warning';
}

export const NotificationSystem: React.FC<{ toasts: Toast[], removeToast: (id: string) => void }> = ({ toasts, removeToast }) => {
  return (
    <div className="fixed top-20 right-6 z-[100] flex flex-col gap-3 w-80 pointer-events-none">
      {toasts.map((toast) => (
        <div 
          key={toast.id}
          className="bg-white border border-slate-100 shadow-2xl rounded-2xl p-4 flex items-start gap-3 animate-in slide-in-from-right fade-in duration-300 pointer-events-auto"
        >
          <div className={`p-2 rounded-full ${
            toast.type === 'success' ? 'bg-emerald-100 text-emerald-600' : 
            toast.type === 'warning' ? 'bg-amber-100 text-amber-600' : 'bg-indigo-100 text-indigo-600'
          }`}>
            {toast.type === 'success' ? <CheckCircle size={18} /> : 
             toast.type === 'warning' ? <AlertCircle size={18} /> : <Info size={18} />}
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-slate-800">{toast.message}</p>
            <div className="flex items-center mt-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <User size={10} className="mr-1" /> Alterado por {toast.userName}
            </div>
          </div>
          <button 
            onClick={() => removeToast(toast.id)}
            className="text-slate-300 hover:text-slate-500 transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};
