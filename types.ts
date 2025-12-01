export enum ScreenState {
  HOME = 'HOME',
  CAMERA = 'CAMERA',
  CROP = 'CROP',
  ANALYZING = 'ANALYZING',
  RESULT = 'RESULT',
  ERROR = 'ERROR'
}

export interface MathSolution {
  questionText: string;
  solutionType: 'Step-by-Step' | 'Multiple Choice' | 'General';
  finalAnswer: string;
  steps: string[];
  explanation: string;
}

export interface ScanHistoryItem {
  id: string;
  timestamp: number;
  imageUrl: string; // Base64
  solution: MathSolution;
}

export interface CameraError {
  type: 'PERMISSION' | 'DEVICE' | 'UNKNOWN';
  message: string;
}

export interface Area {
  width: number;
  height: number;
  x: number;
  y: number;
}