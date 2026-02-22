import { StaffLine, DetectedInstrument, InstrumentInfo } from '@/types';

/**
 * 画像をCanvasに読み込む
 */
export async function loadImageToCanvas(imageDataUrl: string): Promise<HTMLCanvasElement> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d')!;
            ctx.drawImage(img, 0, 0);
            resolve(canvas);
        };
        img.onerror = reject;
        img.src = imageDataUrl;
    });
}

/**
 * 五線譜の行を検出する
 * 水平方向の黒ピクセル密度を分析して五線譜の位置を特定
 */
export function detectStaffLines(canvas: HTMLCanvasElement): StaffLine[] {
    const ctx = canvas.getContext('2d')!;
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    const width = canvas.width;
    const height = canvas.height;

    // 各行の黒ピクセル密度を計算
    const rowDensity: number[] = new Array(height).fill(0);
    for (let y = 0; y < height; y++) {
        let blackCount = 0;
        for (let x = 0; x < width; x++) {
            const idx = (y * width + x) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            const luminance = r * 0.299 + g * 0.587 + b * 0.114;
            if (luminance < 128) {
                blackCount++;
            }
        }
        rowDensity[y] = blackCount / width;
    }

    // 五線の行を検出（密度が閾値以上の行をグループ化）
    const threshold = 0.15;
    const staffLines: StaffLine[] = [];
    let inStaff = false;
    let staffStart = 0;

    // スムージング（移動平均）
    const windowSize = 5;
    const smoothed = new Array(height).fill(0);
    for (let y = 0; y < height; y++) {
        let sum = 0;
        let count = 0;
        for (let dy = -windowSize; dy <= windowSize; dy++) {
            const ny = y + dy;
            if (ny >= 0 && ny < height) {
                sum += rowDensity[ny];
                count++;
            }
        }
        smoothed[y] = sum / count;
    }

    // 五線グループの検出
    // 五線は5本の線が等間隔で並ぶ → まず密度ピークのクラスタリング
    const peaks: number[] = [];
    for (let y = 1; y < height - 1; y++) {
        if (smoothed[y] > threshold &&
            smoothed[y] >= smoothed[y - 1] &&
            smoothed[y] >= smoothed[y + 1]) {
            peaks.push(y);
        }
    }

    if (peaks.length === 0) return [];

    // ピークをグループ化（近いピークは同じ五線グループに属する）
    const groups: number[][] = [];
    let currentGroup: number[] = [peaks[0]];

    for (let i = 1; i < peaks.length; i++) {
        const gap = peaks[i] - peaks[i - 1];
        // 五線間の距離（典型的には画像高の1-3%）
        const maxGap = Math.max(height * 0.03, 30);
        if (gap <= maxGap) {
            currentGroup.push(peaks[i]);
        } else {
            groups.push(currentGroup);
            currentGroup = [peaks[i]];
        }
    }
    groups.push(currentGroup);

    // 各グループから五線譜行を作成
    for (const group of groups) {
        const top = group[0];
        const bottom = group[group.length - 1];
        const lineHeight = bottom - top;

        // 最小高さチェック
        if (lineHeight < 10) continue;

        staffLines.push({
            y: top,
            height: lineHeight,
        });
    }

    console.log(`[StaffDetection] ${staffLines.length} 行の五線譜を検出`);
    return staffLines;
}

/**
 * 楽器を五線譜行にマッチングする
 * Y座標の近さに基づいて楽器と行を対応付ける
 */
export function matchInstrumentsToLines(
    staffLines: StaffLine[],
    instruments: DetectedInstrument[]
): StaffLine[] {
    const matched = staffLines.map(line => {
        // 最も近い楽器を探す
        let bestInstrument: InstrumentInfo | undefined;
        let bestDistance = Infinity;

        for (const inst of instruments) {
            const distance = Math.abs(inst.y - line.y);
            if (distance < bestDistance) {
                bestDistance = distance;
                bestInstrument = inst.instrument;
            }
        }

        // 距離が行の高さの2倍以内なら対応付け
        const maxDistance = Math.max(line.height * 2, 100);
        return {
            ...line,
            instrument: bestDistance <= maxDistance ? bestInstrument : undefined,
        };
    });

    return matched;
}

/**
 * 楽器ごとに行画像をグループ化する
 */
export function groupLinesByInstrument(
    canvas: HTMLCanvasElement,
    lines: StaffLine[]
): Map<string, { instrument: InstrumentInfo; canvases: HTMLCanvasElement[] }> {
    const groups = new Map<string, { instrument: InstrumentInfo; canvases: HTMLCanvasElement[] }>();
    const ctx = canvas.getContext('2d')!;

    for (const line of lines) {
        if (!line.instrument) continue;

        const key = line.instrument.fullName;
        if (!groups.has(key)) {
            groups.set(key, {
                instrument: line.instrument,
                canvases: [],
            });
        }

        // 行の上下にマージンを追加して切り出し
        // 以前の 0.3 では音符や加線が切れることがあったため、1.2 に拡大
        const margin = Math.floor(line.height * 1.2);
        const y = Math.max(0, line.y - margin);
        const h = Math.min(line.height + margin * 2, canvas.height - y);


        const lineCanvas = document.createElement('canvas');
        lineCanvas.width = canvas.width;
        lineCanvas.height = h;
        const lineCtx = lineCanvas.getContext('2d')!;
        lineCtx.drawImage(canvas, 0, y, canvas.width, h, 0, 0, canvas.width, h);

        groups.get(key)!.canvases.push(lineCanvas);
    }

    return groups;
}
