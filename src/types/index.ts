/** 楽器情報 */
export interface InstrumentInfo {
    abbreviation: string;
    fullName: string;
    fullNameJa: string;
}

/** OCRで検出されたテキスト */
export interface DetectedText {
    id: string;
    text: string;
    bbox: {
        x0: number;
        y0: number;
        x1: number;
        y1: number;
    };
    confidence: number;
}


/** 検出された楽器 */
export interface DetectedInstrument {
    instrument: InstrumentInfo;
    y: number;
    rawText: string;
    confidence: number;
}

/** 五線譜の行 */
export interface StaffLine {
    y: number;
    height: number;
    instrument?: InstrumentInfo;
}

/** 処理状態 */
export interface ProcessingState {
    step: 'idle' | 'uploading' | 'preprocessing' | 'ocr' | 'detecting' | 'splitting' | 'generating' | 'complete' | 'error';
    progress: number;
    message: string;
}

/** パート譜 */
export interface PartSheet {
    instrument: InstrumentInfo;
    lineImages: string[];
    combinedImage: string;
}
