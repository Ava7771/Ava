export enum GameStatus {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
  VICTORY = 'VICTORY',
}

export interface PlayerStats {
  health: number;
  sanity: number;
  inventory: string[];
  location: string;
}

export interface GameState {
  status: GameStatus;
  stats: PlayerStats;
  history: LogEntry[];
  lastImage?: string;
  isLoading: boolean;
}

export interface LogEntry {
  id: string;
  sender: 'system' | 'user' | 'gamemaster';
  text: string;
  timestamp: number;
  isImage?: boolean;
  imageUrl?: string;
}

export interface TurnResponse {
  narrative: string;
  statsUpdate: {
    healthChange: number;
    sanityChange: number;
    inventoryAdd?: string[];
    inventoryRemove?: string[];
    newLocation?: string;
  };
  gameOver?: boolean;
  victory?: boolean;
  visualPrompt?: string; // A prompt to generate an image of the scene
}

export enum ModelNames {
  TEXT_MODEL = 'gemini-2.5-flash',
  IMAGE_MODEL = 'gemini-2.5-flash-image',
}