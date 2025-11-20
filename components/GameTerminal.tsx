import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';
import { User, Terminal } from 'lucide-react';

interface GameTerminalProps {
  history: LogEntry[];
}

const GameTerminal: React.FC<GameTerminalProps> = ({ history }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-zinc-950 relative">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/dark-leather.png')] opacity-20 pointer-events-none"></div>
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scrollbar-hide">
        {history.map((entry) => (
          <div 
            key={entry.id} 
            className={`flex flex-col ${entry.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className={`max-w-[90%] md:max-w-[80%] rounded-lg p-3 md:p-4 relative
                ${entry.sender === 'user' 
                    ? 'bg-zinc-900 border border-zinc-700 text-zinc-200' 
                    : 'bg-transparent text-zinc-100 font-serif text-lg leading-relaxed'
                }
                ${entry.sender === 'gamemaster' ? 'border-l-2 border-blood-900 pl-4' : ''}
            `}>
                {entry.sender === 'gamemaster' && (
                    <div className="flex items-center gap-2 mb-2 text-blood-700 opacity-70 text-xs uppercase tracking-widest font-mono">
                        <Terminal size={12} />
                        <span>Nightmare Realm</span>
                    </div>
                )}
                
                {entry.isImage && entry.imageUrl ? (
                    <div className="rounded overflow-hidden border border-zinc-800 shadow-2xl shadow-black/50 mb-2">
                        <img src={entry.imageUrl} alt="Scene visualization" className="w-full h-auto object-cover max-h-64 md:max-h-96 animate-pulse-slow" />
                    </div>
                ) : null}

                <p className="whitespace-pre-wrap">{entry.text}</p>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export default GameTerminal;