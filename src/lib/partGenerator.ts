import { PartSheet, InstrumentInfo } from '@/types';

/**
 * 複数の行画像を縦方向に結合して1枚のパート譜を作成する
 */
export function combineLineImages(
    canvases: HTMLCanvasElement[],
    gap: number = 20,
    padding: number = 40
): HTMLCanvasElement {
    if (canvases.length === 0) {
        const empty = document.createElement('canvas');
        empty.width = 100;
        empty.height = 100;
        return empty;
    }

    // 最大幅を取得
    const maxWidth = Math.max(...canvases.map(c => c.width));
    // 合計高さ = 各行の高さ + 行間のギャップ + 上下パディング
    const totalHeight = canvases.reduce((sum, c) => sum + c.height, 0) +
        gap * (canvases.length - 1) +
        padding * 2;

    const combinedCanvas = document.createElement('canvas');
    combinedCanvas.width = maxWidth + padding * 2;
    combinedCanvas.height = totalHeight;

    const ctx = combinedCanvas.getContext('2d')!;

    // 白で塗りつぶし
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, combinedCanvas.width, combinedCanvas.height);

    // 各行を描画
    let currentY = padding;
    for (const canvas of canvases) {
        ctx.drawImage(canvas, padding, currentY);
        currentY += canvas.height + gap;
    }

    return combinedCanvas;
}

/**
 * パート譜を生成する
 */
export function generatePartSheets(
    groups: Map<string, { instrument: InstrumentInfo; canvases: HTMLCanvasElement[] }>
): PartSheet[] {
    const partSheets: PartSheet[] = [];

    for (const [, group] of groups) {
        const lineImages = group.canvases.map(c => c.toDataURL('image/png'));
        const combinedCanvas = combineLineImages(group.canvases);
        const combinedImage = combinedCanvas.toDataURL('image/png');

        partSheets.push({
            instrument: group.instrument,
            lineImages,
            combinedImage,
        });
    }

    return partSheets;
}

/**
 * パート譜画像をダウンロードする
 */
export function downloadPartSheet(partSheet: PartSheet): void {
    if (!partSheet.combinedImage) return;

    const link = document.createElement('a');
    link.download = `${partSheet.instrument.fullName}_part.png`;
    link.href = partSheet.combinedImage;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

/**
 * 全パート譜を一括ダウンロードする
 */
export function downloadAllPartSheets(partSheets: PartSheet[]): void {
    partSheets.forEach((sheet, index) => {
        setTimeout(() => {
            downloadPartSheet(sheet);
        }, index * 500); // 連続ダウンロードを避けるため少し遅延
    });
}
