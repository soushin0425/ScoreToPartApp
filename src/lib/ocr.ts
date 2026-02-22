import { DetectedText } from '@/types';

const OCR_SERVICE_URL = process.env.NEXT_PUBLIC_OCR_URL || 'http://localhost:8765';

/** OCR結果 + デバッグ画像 */
export interface OcrResult {
    texts: DetectedText[];
    binarizedImage: string;
}

/**
 * 適応二値化処理（積分画像ベース）
 */
function adaptiveThreshold(
    data: Uint8ClampedArray,
    width: number,
    height: number,
    size: number = 20,
    c: number = 15
): Uint8ClampedArray {
    const output = new Uint8ClampedArray(data.length);
    const integral = new Int32Array(width * height);

    // 積分画像の作成
    for (let y = 0; y < height; y++) {
        let rowSum = 0;
        for (let x = 0; x < width; x++) {
            const idx = y * width + x;
            const r = data[idx * 4];
            const g = data[idx * 4 + 1];
            const b = data[idx * 4 + 2];
            const luminance = r * 0.299 + g * 0.587 + b * 0.114;
            rowSum += luminance;
            integral[idx] = (y === 0) ? rowSum : integral[(y - 1) * width + x] + rowSum;
        }
    }

    // 二値化
    const radius = Math.floor(size / 2);
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const x1 = Math.max(0, x - radius);
            const y1 = Math.max(0, y - radius);
            const x2 = Math.min(width - 1, x + radius);
            const y2 = Math.min(height - 1, y + radius);

            const count = (x2 - x1 + 1) * (y2 - y1 + 1);
            const sum = integral[y2 * width + x2]
                - (y1 > 0 ? integral[(y1 - 1) * width + x2] : 0)
                - (x1 > 0 ? integral[y2 * width + (x1 - 1)] : 0)
                + (y1 > 0 && x1 > 0 ? integral[(y1 - 1) * width + (x1 - 1)] : 0);

            const idx = (y * width + x) * 4;
            const luminance = data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114;
            const val = luminance < (sum / count) - c ? 0 : 255;

            output[idx] = val;
            output[idx + 1] = val;
            output[idx + 2] = val;
            output[idx + 3] = 255;
        }
    }
    return output;
}

/**
 * 前処理: 1.5倍拡大 + 適応二値化
 */
function preprocessForOCR(canvas: HTMLCanvasElement): { processedDataUrl: string; binarizedDataUrl: string } {
    const scale = 1.5;
    const scaledCanvas = document.createElement('canvas');
    scaledCanvas.width = Math.floor(canvas.width * scale);
    scaledCanvas.height = Math.floor(canvas.height * scale);
    const ctx = scaledCanvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(canvas, 0, 0, scaledCanvas.width, scaledCanvas.height);

    const imageData = ctx.getImageData(0, 0, scaledCanvas.width, scaledCanvas.height);
    const binarized = adaptiveThreshold(imageData.data, scaledCanvas.width, scaledCanvas.height);
    const binarizedImageData = ctx.createImageData(scaledCanvas.width, scaledCanvas.height);
    binarizedImageData.data.set(binarized);
    ctx.putImageData(binarizedImageData, 0, 0);

    const binarizedDataUrl = scaledCanvas.toDataURL('image/png');
    return { processedDataUrl: binarizedDataUrl, binarizedDataUrl };
}

/**
 * PaddleOCR APIサーバーにリクエストを送信してOCR処理を実行
 * 前処理として適応二値化を適用
 */
export async function performOCR(
    imageSource: string | HTMLCanvasElement,
    onProgress?: (progress: number) => void
): Promise<OcrResult> {
    onProgress?.(10);

    // Canvas に変換
    let sourceCanvas: HTMLCanvasElement;
    if (imageSource instanceof HTMLCanvasElement) {
        sourceCanvas = imageSource;
    } else {
        const img = new Image();
        img.src = imageSource;
        await new Promise((resolve) => { img.onload = resolve; });
        sourceCanvas = document.createElement('canvas');
        sourceCanvas.width = img.width;
        sourceCanvas.height = img.height;
        sourceCanvas.getContext('2d')!.drawImage(img, 0, 0);
    }

    onProgress?.(20);

    // 前処理（1.5倍拡大 + 適応二値化）
    const { processedDataUrl, binarizedDataUrl } = preprocessForOCR(sourceCanvas);
    const scale = 1.5;

    onProgress?.(30);

    try {
        // PaddleOCR APIに送信（前処理済み画像）
        const response = await fetch(`${OCR_SERVICE_URL}/ocr/base64`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image: processedDataUrl }),
        });

        onProgress?.(80);

        if (!response.ok) {
            throw new Error(`OCR API エラー: ${response.status}`);
        }

        const result = await response.json();

        if (result.error) {
            throw new Error(`OCR処理エラー: ${result.error}`);
        }

        // 座標をスケールで割り戻す
        const detectedTexts: DetectedText[] = (result.texts || []).map(
            (t: { text: string; bbox: { x0: number; y0: number; x1: number; y1: number }; confidence: number }, index: number) => ({
                id: `ocr-${Date.now()}-${index}`,
                text: t.text,
                bbox: {
                    x0: Math.round(t.bbox.x0 / scale),
                    y0: Math.round(t.bbox.y0 / scale),
                    x1: Math.round(t.bbox.x1 / scale),
                    y1: Math.round(t.bbox.y1 / scale),
                },
                confidence: t.confidence,
            })
        );


        onProgress?.(100);

        console.log('[PaddleOCR] 検出されたテキスト:',
            detectedTexts.map(t => `"${t.text}" (信頼度:${t.confidence.toFixed(1)}, y:${t.bbox.y0})`));

        return { texts: detectedTexts, binarizedImage: binarizedDataUrl };

    } catch (error) {
        if (error instanceof TypeError && error.message.includes('fetch')) {
            throw new Error(
                'OCRサービスに接続できません。docker compose up を実行してOCRサービスを起動してください。'
            );
        }
        throw error;
    }
}

/**
 * 画像の左側部分のみを切り出してOCR対象とする
 */
export function cropLeftRegion(
    canvas: HTMLCanvasElement,
    widthRatio: number = 0.15
): HTMLCanvasElement {
    const cropCanvas = document.createElement('canvas');
    const ctx = cropCanvas.getContext('2d')!;
    const cropWidth = Math.floor(canvas.width * widthRatio);

    cropCanvas.width = cropWidth;
    cropCanvas.height = canvas.height;

    ctx.drawImage(
        canvas,
        0, 0, cropWidth, canvas.height,
        0, 0, cropWidth, canvas.height
    );

    return cropCanvas;
}
