
export interface ExtractedData {
  json: any;
  rawResponse: string;
}

export interface AppState {
  file: File | null;
  status: 'idle' | 'processing' | 'success' | 'error';
  result: ExtractedData | null;
  error: string | null;
}

export interface ProcessingMessage {
  text: string;
  delay: number;
}
