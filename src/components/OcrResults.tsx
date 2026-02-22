'use client';

import { useState, useMemo } from 'react';
import { DetectedText, InstrumentInfo } from '@/types';
import { matchInstrument } from '@/lib/instruments';
import styles from './OcrResults.module.css';

interface OcrResultsProps {
    texts: DetectedText[];
    imageUrl: string;
    binarizedImage: string | null;
    imageWidth: number;
    imageHeight: number;
    onRemoveText: (id: string) => void;
}

interface MatchedItem {
    detected: DetectedText;
    instrument: InstrumentInfo;
}

type ViewMode = 'original' | 'binarized';

export default function OcrResults({ texts, imageUrl, binarizedImage, imageWidth, imageHeight, onRemoveText }: OcrResultsProps) {

    const [viewMode, setViewMode] = useState<ViewMode>('original');

    const matched = useMemo(() => {
        const items: MatchedItem[] = [];
        for (const t of texts) {
            const instrument = matchInstrument(t.text);
            if (instrument) {
                items.push({ detected: t, instrument });
            }
        }
        return items;
    }, [texts]);

    // 同じ楽器名でグループ化（表示順序は最初の出現順）
    const grouped = useMemo(() => {
        const map = new Map<string, { instrument: InstrumentInfo; detections: DetectedText[] }>();
        for (const m of matched) {
            const key = m.instrument.fullName;
            if (!map.has(key)) {
                map.set(key, { instrument: m.instrument, detections: [] });
            }
            map.get(key)!.detections.push(m.detected);
        }
        return Array.from(map.values());
    }, [matched]);

    if (matched.length === 0) return null;

    const currentImage = viewMode === 'binarized' && binarizedImage ? binarizedImage : imageUrl;

    const confBadge = (conf: number) => (
        <span className={`${styles.confidence} ${conf >= 80 ? styles.high : conf >= 50 ? styles.mid : styles.low}`}>
            {conf.toFixed(1)}%
        </span>
    );

    return (
        <div className={styles.container}>
            <h3 className={styles.title}>🎵 検出された楽器（{grouped.length}種 / {matched.length}件）</h3>

            {/* タブ切り替え */}
            <div className={styles.tabContainer}>
                <button
                    className={`${styles.tabButton} ${viewMode === 'original' ? styles.activeTab : ''}`}
                    onClick={() => setViewMode('original')}
                >
                    元画像
                </button>
                <button
                    className={`${styles.tabButton} ${viewMode === 'binarized' ? styles.activeTab : ''}`}
                    disabled={!binarizedImage}
                    onClick={() => setViewMode('binarized')}
                >
                    適応二値化 (1.5×)
                </button>
            </div>

            {/* 画像上にバウンディングボックスをオーバーレイ */}
            <div className={styles.imageOverlayWrapper}>
                <div
                    className={styles.imageOverlay}
                    style={{ aspectRatio: `${imageWidth} / ${imageHeight}` }}
                >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={currentImage} alt="OCR対象画像" className={styles.overlayImage} />
                    {viewMode === 'original' && (
                        <svg
                            className={styles.overlaySvg}
                            viewBox={`0 0 ${imageWidth} ${imageHeight}`}
                            preserveAspectRatio="xMidYMid meet"
                        >
                            {matched.map((m, i) => (
                                <g key={m.detected.id} onClick={() => onRemoveText(m.detected.id)} className={styles.bboxGroup}>
                                    <title>クリックして削除: {m.detected.text}</title>
                                    <rect
                                        x={m.detected.bbox.x0}
                                        y={m.detected.bbox.y0}
                                        width={m.detected.bbox.x1 - m.detected.bbox.x0}
                                        height={m.detected.bbox.y1 - m.detected.bbox.y0}
                                        className={styles.bboxRect}
                                    />

                                    <text
                                        x={m.detected.bbox.x0}
                                        y={m.detected.bbox.y0 - 4}
                                        className={styles.bboxLabel}
                                        fontSize={Math.max(12, (m.detected.bbox.y1 - m.detected.bbox.y0) * 0.4)}
                                    >
                                        {m.instrument.abbreviation}
                                    </text>
                                </g>
                            ))}
                        </svg>
                    )}
                </div>
            </div>

            {/* 楽器一覧テーブル（同じ楽器名をまとめて表示） */}
            <div className={styles.tableWrapper}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>楽器名</th>
                            <th>略称</th>
                            <th>検出数</th>
                            <th>信頼度</th>
                        </tr>
                    </thead>
                    <tbody>
                        {grouped.map((g, i) => (
                            <tr key={i}>
                                <td className={styles.indexCell}>{i + 1}</td>
                                <td className={styles.textCell}>
                                    {g.instrument.fullName} / {g.instrument.fullNameJa}
                                </td>
                                <td className={styles.posCell}>{g.instrument.abbreviation}</td>
                                <td className={styles.posCell}>{g.detections.length}</td>
                                <td>
                                    <div className={styles.confidenceRow}>
                                        {g.detections.map((d, j) => (
                                            <span key={j}>{confBadge(d.confidence)}</span>
                                        ))}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
