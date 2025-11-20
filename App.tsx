import React, { useState, useEffect, useCallback } from 'react';
import { GameState, GameStatus, LogEntry, PlayerStats } from './types';
import { startGame, processTurn, generateHorrorImage } from './services/geminiService';
import StatsPanel from './components/StatsPanel';
import GameTerminal from './components/GameTerminal';
import { Eye, Send, AlertTriangle, Loader2 } from 'lucide-react';

const INITIAL_STATS: PlayerStats = {
  health: 100,
  sanity: 100,
  inventory: ['Flashlight (Weak)'],
  location: 'Unknown'
};

const App: React.FC = () => {
  const [apiKey, setApiKey] = useState<string>(process.env.API_KEY || '');
  const [input, setInput] = useState('');
  const [gameState, setGameState] = useState<GameState>({
    status: GameStatus.IDLE,
    stats: INITIAL_STATS,
    history: [],
    isLoading: false,
  });
  const [showKeyModal, setShowKeyModal] = useState<boolean>(!process.env.API_KEY);
  const [visualizing, setVisualizing] = useState(false);

  // Helper to add log
  const addLog = (text: string, sender: 'system' | 'user' | 'gamemaster', imageUrl?: string) => {
    setGameState(prev => ({
      ...prev,
      history: [...prev.history, {
        id: Date.now().toString() + Math.random(),
        sender,
        text,
        timestamp: Date.now(),
        isImage: !!imageUrl,
        imageUrl
      }]
    }));
  };

  const handleStartGame = async () => {
    if (!apiKey) {
        alert("API Key required");
        return;
    }
    setShowKeyModal(false);
    setGameState(prev => ({ ...prev, status: GameStatus.PLAYING, isLoading: true }));

    try {
      const response = await startGame(apiKey);
      
      setGameState(prev => ({
        ...prev,
        isLoading: false,
        stats: {
          ...prev.stats,
          health: Math.min(100, Math.max(0, prev.stats.health + response.statsUpdate.healthChange)),
          sanity: Math.min(100, Math.max(0, prev.stats.sanity + response.statsUpdate.sanityChange)),
          inventory: response.statsUpdate.inventoryAdd 
            ? [...prev.stats.inventory, ...response.statsUpdate.inventoryAdd] 
            : prev.stats.inventory,
          location: response.statsUpdate.newLocation || prev.stats.location,
        },
        lastImage: response.visualPrompt
      }));

      addLog(response.narrative, 'gamemaster');
      
      // Auto visualize the start if prompt exists
      if (response.visualPrompt) {
        handleVisualize(response.visualPrompt);
      }

    } catch (e) {
      console.error(e);
      addLog("Connection to the Nightmare Realm failed. Check your API Key.", 'system');
      setGameState(prev => ({ ...prev, isLoading: false, status: GameStatus.IDLE }));
    }
  };

  const handleAction = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || gameState.isLoading) return;

    const action = input;
    setInput('');
    addLog(action, 'user');
    setGameState(prev => ({ ...prev, isLoading: true }));

    try {
      // Prepare history for context
      const historyTexts = gameState.history
        .filter(h => h.sender !== 'system')
        .map(h => `${h.sender === 'user' ? 'Player' : 'GM'}: ${h.text}`);

      const response = await processTurn(apiKey, historyTexts, action);

      // Inventory Logic
      let newInventory = [...gameState.stats.inventory];
      if (response.statsUpdate.inventoryAdd) {
        newInventory = [...newInventory, ...response.statsUpdate.inventoryAdd];
      }
      if (response.statsUpdate.inventoryRemove) {
        newInventory = newInventory.filter(item => !response.statsUpdate.inventoryRemove?.includes(item));
      }

      setGameState(prev => ({
        ...prev,
        isLoading: false,
        stats: {
          health: Math.min(100, Math.max(0, prev.stats.health + response.statsUpdate.healthChange)),
          sanity: Math.min(100, Math.max(0, prev.stats.sanity + response.statsUpdate.sanityChange)),
          inventory: newInventory,
          location: response.statsUpdate.newLocation || prev.stats.location,
        },
        status: response.gameOver ? GameStatus.GAME_OVER : (response.victory ? GameStatus.VICTORY : GameStatus.PLAYING),
        lastImage: response.visualPrompt
      }));

      addLog(response.narrative, 'gamemaster');

    } catch (e) {
      console.error(e);
      addLog("The voices are silent... (API Error)", 'system');
      setGameState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const handleVisualize = useCallback(async (prompt?: string) => {
    const p = prompt || gameState.lastImage;
    if (!p || visualizing) return;

    setVisualizing(true);
    const base64Image = await generateHorrorImage(apiKey, p);
    setVisualizing(false);

    if (base64Image) {
        addLog("The darkness shifts...", 'system', base64Image);
    } else {
        addLog("It is too dark to see...", 'system');
    }
  }, [apiKey, gameState.lastImage, visualizing]);

  // --- Renders ---

  if (showKeyModal && gameState.status === GameStatus.IDLE) {
    return (
      <div className="min-h-screen bg-black text-zinc-300 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 p-8 rounded-xl shadow-2xl shadow-blood-950/20">
          <h1 className="text-3xl font-serif text-blood-600 mb-2 tracking-tighter">NIGHTMARE REALM</h1>
          <p className="text-sm text-zinc-500 mb-6">Enter your Gemini API Key to begin the simulation.</p>
          <input
            type="password"
            placeholder="API Key"
            className="w-full bg-black border border-zinc-700 p-3 rounded text-white focus:border-blood-600 outline-none mb-4"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
          />
          <button
            onClick={handleStartGame}
            className="w-full bg-blood-900 hover:bg-blood-700 text-white p-3 rounded font-bold tracking-widest transition-colors"
          >
            ENTER THE VOID
          </button>
          <p className="mt-4 text-xs text-zinc-600 text-center">
            Powered by Google Gemini 2.5 Flash & Imagen.
            Warning: Contains horror themes.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-black text-zinc-200 font-sans overflow-hidden">
      {/* Header */}
      <header className="h-14 border-b border-zinc-800 bg-zinc-950 flex items-center justify-between px-4 z-10">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-blood-600 rounded-full animate-pulse"></div>
          <h1 className="font-serif text-xl tracking-widest text-zinc-100">NIGHTMARE REALM</h1>
        </div>
        {gameState.status === GameStatus.GAME_OVER && <span className="text-blood-500 font-bold uppercase">Deceased</span>}
        {gameState.status === GameStatus.VICTORY && <span className="text-yellow-500 font-bold uppercase">Survived</span>}
      </header>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Main Game Area */}
        <div className="flex-1 flex flex-col relative">
            
            {gameState.status === GameStatus.IDLE && !showKeyModal && (
                 <div className="flex-1 flex items-center justify-center flex-col">
                     <Loader2 className="animate-spin text-blood-600 mb-4" size={48} />
                     <p className="font-mono text-zinc-500 animate-pulse">Initializing Simulation...</p>
                 </div>
            )}

            {(gameState.status === GameStatus.PLAYING || gameState.status === GameStatus.GAME_OVER || gameState.status === GameStatus.VICTORY) && (
                <GameTerminal history={gameState.history} />
            )}

            {/* Input Area */}
            <div className="p-4 bg-zinc-950 border-t border-zinc-800">
                <form onSubmit={handleAction} className="relative flex gap-2 max-w-4xl mx-auto">
                    <input 
                        type="text" 
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={gameState.status === GameStatus.PLAYING ? "What do you do? (e.g., 'Open the door', 'Hide')" : "Game Over"}
                        className="flex-1 bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 focus:outline-none focus:border-zinc-500 transition-colors placeholder:text-zinc-600"
                        disabled={gameState.status !== GameStatus.PLAYING || gameState.isLoading}
                        autoFocus
                    />
                    <button 
                        type="submit"
                        disabled={gameState.status !== GameStatus.PLAYING || gameState.isLoading || !input.trim()}
                        className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 p-3 rounded-lg disabled:opacity-50 transition-colors"
                    >
                        {gameState.isLoading ? <Loader2 className="animate-spin" /> : <Send size={20} />}
                    </button>
                    
                    {gameState.lastImage && gameState.status === GameStatus.PLAYING && (
                         <button 
                            type="button"
                            onClick={() => handleVisualize()}
                            disabled={visualizing || gameState.isLoading}
                            title="Visualize Scene (Costs Tokens)"
                            className="bg-blood-950/50 border border-blood-900/50 hover:bg-blood-900/50 text-blood-500 p-3 rounded-lg disabled:opacity-50 transition-colors"
                        >
                             {visualizing ? <Loader2 className="animate-spin" /> : <Eye size={20} />}
                        </button>
                    )}
                </form>
            </div>
        </div>

        {/* Stats Sidebar (Right on Desktop, Bottom on Mobile - handled by flex-col md:flex-row) */}
        <StatsPanel stats={gameState.stats} />
      </div>

      {/* Ambient Overlay Effects */}
      <div className="pointer-events-none fixed inset-0 z-50 opacity-10 bg-[radial-gradient(circle_at_center,_transparent_0%,_#000_100%)]"></div>
    </div>
  );
};

export default App;