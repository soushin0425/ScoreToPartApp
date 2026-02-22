import { InstrumentInfo, DetectedText, DetectedInstrument } from '@/types';

/** 楽器略称辞書 */
export const INSTRUMENT_DICTIONARY: InstrumentInfo[] = [
    // 木管楽器
    { abbreviation: 'Fl.', fullName: 'Flute', fullNameJa: 'フルート' },
    { abbreviation: 'Picc.', fullName: 'Piccolo', fullNameJa: 'ピッコロ' },
    { abbreviation: 'Ob.', fullName: 'Oboe', fullNameJa: 'オーボエ' },
    { abbreviation: 'E.H.', fullName: 'English Horn', fullNameJa: 'イングリッシュホルン' },
    { abbreviation: 'Cl.', fullName: 'Clarinet', fullNameJa: 'クラリネット' },
    { abbreviation: 'B.Cl.', fullName: 'Bass Clarinet', fullNameJa: 'バスクラリネット' },
    { abbreviation: 'Fg.', fullName: 'Fagotto', fullNameJa: 'ファゴット' },
    { abbreviation: 'Bsn.', fullName: 'Bassoon', fullNameJa: 'ファゴット' },
    { abbreviation: 'C.Fg.', fullName: 'Contrafagotto', fullNameJa: 'コントラファゴット' },

    // 金管楽器
    { abbreviation: 'Hn.', fullName: 'Horn', fullNameJa: 'ホルン' },
    { abbreviation: 'Hr.', fullName: 'Horn', fullNameJa: 'ホルン' },
    { abbreviation: 'Cor.', fullName: 'Horn', fullNameJa: 'ホルン' },
    { abbreviation: 'Tp.', fullName: 'Trumpet', fullNameJa: 'トランペット' },
    { abbreviation: 'Tpt.', fullName: 'Trumpet', fullNameJa: 'トランペット' },
    { abbreviation: 'Trp.', fullName: 'Trumpet', fullNameJa: 'トランペット' },
    { abbreviation: 'Tb.', fullName: 'Trombone', fullNameJa: 'トロンボーン' },
    { abbreviation: 'Tbn.', fullName: 'Trombone', fullNameJa: 'トロンボーン' },
    { abbreviation: 'Trb.', fullName: 'Trombone', fullNameJa: 'トロンボーン' },
    { abbreviation: 'Tu.', fullName: 'Tuba', fullNameJa: 'テューバ' },
    { abbreviation: 'Tba.', fullName: 'Tuba', fullNameJa: 'テューバ' },

    // 打楽器
    { abbreviation: 'Perc.', fullName: 'Percussion', fullNameJa: 'パーカッション' },
    { abbreviation: 'Timp.', fullName: 'Timpani', fullNameJa: 'ティンパニ' },
    { abbreviation: 'S.D.', fullName: 'Snare Drum', fullNameJa: 'スネアドラム' },
    { abbreviation: 'B.D.', fullName: 'Bass Drum', fullNameJa: 'バスドラム' },
    { abbreviation: 'Cym.', fullName: 'Cymbals', fullNameJa: 'シンバル' },
    { abbreviation: 'Tri.', fullName: 'Triangle', fullNameJa: 'トライアングル' },
    { abbreviation: 'Glk.', fullName: 'Glockenspiel', fullNameJa: 'グロッケンシュピール' },
    { abbreviation: 'Xyl.', fullName: 'Xylophone', fullNameJa: 'シロフォン' },

    // 鍵盤楽器
    { abbreviation: 'Pf.', fullName: 'Piano', fullNameJa: 'ピアノ' },
    { abbreviation: 'Cel.', fullName: 'Celesta', fullNameJa: 'チェレスタ' },
    { abbreviation: 'Org.', fullName: 'Organ', fullNameJa: 'オルガン' },

    // ハープ
    { abbreviation: 'Hp.', fullName: 'Harp', fullNameJa: 'ハープ' },

    // 弦楽器
    { abbreviation: 'Vn.', fullName: 'Violin', fullNameJa: 'ヴァイオリン' },
    { abbreviation: 'Vl.', fullName: 'Violin', fullNameJa: 'ヴァイオリン' },
    { abbreviation: 'Vln.', fullName: 'Violin', fullNameJa: 'ヴァイオリン' },
    { abbreviation: 'Va.', fullName: 'Viola', fullNameJa: 'ヴィオラ' },
    { abbreviation: 'Vla.', fullName: 'Viola', fullNameJa: 'ヴィオラ' },
    { abbreviation: 'Vc.', fullName: 'Violoncello', fullNameJa: 'チェロ' },
    { abbreviation: 'Vlc.', fullName: 'Violoncello', fullNameJa: 'チェロ' },
    { abbreviation: 'Cb.', fullName: 'Contrabass', fullNameJa: 'コントラバス' },
    { abbreviation: 'D.B.', fullName: 'Double Bass', fullNameJa: 'コントラバス' },

    // 声楽
    { abbreviation: 'S.', fullName: 'Soprano', fullNameJa: 'ソプラノ' },
    { abbreviation: 'A.', fullName: 'Alto', fullNameJa: 'アルト' },
    { abbreviation: 'T.', fullName: 'Tenor', fullNameJa: 'テノール' },
    { abbreviation: 'B.', fullName: 'Bass', fullNameJa: 'バス' },
    { abbreviation: 'Sop.', fullName: 'Soprano', fullNameJa: 'ソプラノ' },
    { abbreviation: 'Alt.', fullName: 'Alto', fullNameJa: 'アルト' },
    { abbreviation: 'Ten.', fullName: 'Tenor', fullNameJa: 'テノール' },
    { abbreviation: 'Bar.', fullName: 'Baritone', fullNameJa: 'バリトン' },

    // サクソフォン
    { abbreviation: 'S.Sax.', fullName: 'Soprano Saxophone', fullNameJa: 'ソプラノサックス' },
    { abbreviation: 'A.Sax.', fullName: 'Alto Saxophone', fullNameJa: 'アルトサックス' },
    { abbreviation: 'T.Sax.', fullName: 'Tenor Saxophone', fullNameJa: 'テナーサックス' },
    { abbreviation: 'B.Sax.', fullName: 'Baritone Saxophone', fullNameJa: 'バリトンサックス' },
];

/**
 * OCRの誤読を補正するための追加パターン
 * OCRはフォントや画質によって誤読しやすい文字がある
 */
const OCR_CORRECTIONS: [RegExp, string][] = [
    [/vi[o0]l[il1]n/i, 'violin'],
    [/v[il1][o0]la/i, 'viola'],
    [/v[il1][o0]l[o0]nc[e3]ll[o0]/i, 'violoncello'],
    [/c[e3]ll[o0]/i, 'cello'],
    [/fl[u\u00fc]t[e3]/i, 'flute'],
    [/[o0]b[o0][e3]/i, 'oboe'],
    [/clar[il1]n[e3]t/i, 'clarinet'],
    [/tr[u\u00fc]mp[e3]t/i, 'trumpet'],
    [/tr[o0]mb[o0]n[e3]/i, 'trombone'],
    [/c[o0]ntrabass/i, 'contrabass'],
    [/d[o0]ubl[e3]\s*bass/i, 'double bass'],
    // 略称の誤読パターン
    [/^v[il1]\.?$/i, 'vl.'],
    [/^v[il1]a\.?$/i, 'vla.'],
    [/^vc\.?$/i, 'vc.'],
    [/^f[il1]\.?$/i, 'fl.'],
    [/^[o0]b\.?$/i, 'ob.'],
    [/^c[il1]\.?$/i, 'cl.'],
];

/**
 * テキストを正規化
 */
function normalizeText(text: string): string {
    return text
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();
}

/**
 * OCR誤読を補正する
 */
function correctOCRText(text: string): string {
    const lower = text.toLowerCase().trim();
    for (const [pattern, replacement] of OCR_CORRECTIONS) {
        if (pattern.test(lower)) {
            return replacement;
        }
    }
    return lower;
}

/**
 * OCR検出テキストから楽器を特定する（改善版）
 */
export function matchInstrument(text: string): InstrumentInfo | null {
    if (text.trim().length < 2) return null;

    const corrected = correctOCRText(text);
    const normalized = normalizeText(corrected);

    // 1. 正式名称の完全一致 / 含有チェック
    for (const instrument of INSTRUMENT_DICTIONARY) {
        const fullLower = instrument.fullName.toLowerCase();
        if (normalized === fullLower || normalized.includes(fullLower) || fullLower.includes(normalized)) {
            return instrument;
        }
    }

    // 2. 略称の完全一致チェック（ドットなしでも対応）
    for (const instrument of INSTRUMENT_DICTIONARY) {
        const abbrLower = instrument.abbreviation.toLowerCase().replace(/\./g, '');
        const normNoDot = normalized.replace(/\./g, '');
        if (normNoDot === abbrLower) {
            return instrument;
        }
    }

    // 3. 略称の部分一致チェック
    for (const instrument of INSTRUMENT_DICTIONARY) {
        const abbrLower = instrument.abbreviation.toLowerCase();
        if (normalized.includes(abbrLower) || normalized.includes(abbrLower.replace(/\./g, ''))) {
            return instrument;
        }
    }

    // 4. ファジーマッチング（類似度ベース）
    let bestMatch: InstrumentInfo | null = null;
    let bestScore = 0;

    for (const instrument of INSTRUMENT_DICTIONARY) {
        const fullLower = instrument.fullName.toLowerCase();
        const score = similarity(normalized, fullLower);
        if (score > bestScore && score >= 0.7) {
            bestScore = score;
            bestMatch = instrument;
        }
    }

    return bestMatch;
}

/**
 * 類似度スコアを計算（レーベンシュタイン距離ベース）
 */
function similarity(a: string, b: string): number {
    const maxLen = Math.max(a.length, b.length);
    if (maxLen === 0) return 1;

    const matrix: number[][] = [];
    for (let i = 0; i <= a.length; i++) {
        matrix[i] = [i];
    }
    for (let j = 0; j <= b.length; j++) {
        matrix[0][j] = j;
    }

    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            matrix[i][j] = Math.min(
                matrix[i - 1][j] + 1,
                matrix[i][j - 1] + 1,
                matrix[i - 1][j - 1] + cost
            );
        }
    }

    return 1 - matrix[a.length][b.length] / maxLen;
}

/**
 * OCR検出結果から楽器リストを作成する（改善版）
 * 重複を排除し、信頼度最高のものを採用
 */
export function detectInstruments(detectedTexts: DetectedText[]): DetectedInstrument[] {
    const instruments: DetectedInstrument[] = [];

    for (const detected of detectedTexts) {
        // 信頼度の閾値を下げる（楽譜画像はOCR精度が低いため）
        const instrument = matchInstrument(detected.text);
        if (instrument && detected.confidence > 10) {
            instruments.push({
                instrument,
                y: detected.bbox.y0,
                rawText: detected.text,
                confidence: detected.confidence,
            });
        }
    }

    // 同じ楽器名+近いY座標の重複を排除
    const deduplicated: DetectedInstrument[] = [];
    for (const inst of instruments) {
        const isDuplicate = deduplicated.some(
            d => d.instrument.fullName === inst.instrument.fullName &&
                Math.abs(d.y - inst.y) < 30
        );
        if (!isDuplicate) {
            deduplicated.push(inst);
        }
    }

    // Y座標でソート
    deduplicated.sort((a, b) => a.y - b.y);

    console.log('[Instruments] 検出された楽器:',
        deduplicated.map(d => `${d.instrument.fullName} (raw: "${d.rawText}", y:${d.y}, conf:${d.confidence.toFixed(1)})`));

    return deduplicated;
}
