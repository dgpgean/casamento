
export interface Song {
  id: string;
  title: string;
  artist: string;
  chordUrl?: string;
  spotifyUrl?: string;
}

export interface Wedding {
  id: string;
  clientName: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  chordSheetUrl?: string;
  playlistUrl?: string;
  playlist: Song[];
  notes: string;
  status: 'pending' | 'confirmed' | 'completed';
  lastModifiedBy?: string;
  updatedAt: number;
}

export interface Activity {
  id: string;
  userName: string;
  action: 'created' | 'updated' | 'deleted' | 'status_change';
  targetName: string;
  timestamp: number;
}

export type WeddingTheme = 'Classical' | 'Pop/Rock' | 'Romantic' | 'Jazz' | 'Religious' | 'Party';
