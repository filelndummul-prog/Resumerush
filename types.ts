export enum ResumeQuality {
  GOOD = 'GOOD',
  BAD = 'BAD'
}

export interface ResumeData {
  id: string;
  name: string;
  title: string;
  email: string;
  summary: string;
  experience: string[];
  education: string;
  skills: string[];
  quality: ResumeQuality;
  reason: string; // Why it is good or bad
}

export interface GameState {
  score: number;
  timeLeft: number;
  isGameOver: boolean;
  isPlaying: boolean;
  results: {
    resumeId: string;
    correct: boolean;
  }[];
}