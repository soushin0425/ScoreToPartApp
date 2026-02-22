import * as pdfjsLib from 'pdfjs-dist';

// PDF.js ワーカーの設定（publicディレクトリからローカルで読み込む）
if (typeof window !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
}

/**
 * PDFファイルを各ページのCanvas画像に変換する
 */
export async function pdfToCanvases(
    file: File,
    scale: number = 2.0,
    onProgress?: (current: number, total: number) => void
): Promise<HTMLCanvasElement[]> {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const canvases: HTMLCanvasElement[] = [];

    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale });

        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d')!;

        await page.render({ canvasContext: ctx, viewport, canvas } as never).promise;
        canvases.push(canvas);

        if (onProgress) {
            onProgress(i, pdf.numPages);
        }
    }

    return canvases;
}

/**
 * 複数のCanvasを縦に結合して1枚にする
 */
export function mergeCanvasesVertically(canvases: HTMLCanvasElement[]): HTMLCanvasElement {
    if (canvases.length === 0) {
        const empty = document.createElement('canvas');
        empty.width = 100;
        empty.height = 100;
        return empty;
    }

    if (canvases.length === 1) return canvases[0];

    const maxWidth = Math.max(...canvases.map(c => c.width));
    const totalHeight = canvases.reduce((sum, c) => sum + c.height, 0);

    const merged = document.createElement('canvas');
    merged.width = maxWidth;
    merged.height = totalHeight;
    const ctx = merged.getContext('2d')!;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, merged.width, merged.height);

    let y = 0;
    for (const canvas of canvases) {
        ctx.drawImage(canvas, 0, y);
        y += canvas.height;
    }

    return merged;
}
