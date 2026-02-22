'use client';

import { PartSheet } from '@/types';
import { downloadPartSheet, downloadAllPartSheets } from '@/lib/partGenerator';
import styles from './PartResult.module.css';

interface PartResultProps {
    partSheets: PartSheet[];
}

export default function PartResult({ partSheets }: PartResultProps) {
    if (partSheets.length === 0) return null;

    return (
        <div className={styles.resultContainer}>
            <div className={styles.header}>
                <h3 className={styles.title}>🎶 生成されたパート譜</h3>
                <div className={styles.headerActions}>
                    <span className={styles.count}>{partSheets.length} パート検出</span>
                    <button
                        className={styles.downloadAllButton}
                        onClick={() => downloadAllPartSheets(partSheets)}
                        id="download-all-button"
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 4V16M12 16L8 12M12 16L16 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M4 20H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                        すべてダウンロード
                    </button>
                </div>
            </div>

            <div className={styles.partsList}>
                {partSheets.map((sheet, index) => (
                    <div key={index} className={styles.partCard}>
                        <div className={styles.partHeader}>
                            <div className={styles.partInfo}>
                                <span className={styles.partName}>{sheet.instrument.fullName}</span>
                                <span className={styles.partNameJa}>{sheet.instrument.fullNameJa}</span>
                                <span className={styles.lineCount}>{sheet.lineImages.length} 行</span>
                            </div>
                            <button
                                className={styles.downloadButton}
                                onClick={() => downloadPartSheet(sheet)}
                                id={`download-button-${index}`}
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M12 4V16M12 16L8 12M12 16L16 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    <path d="M4 20H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                                </svg>
                                ダウンロード
                            </button>
                        </div>
                        {sheet.combinedImage && (
                            <div className={styles.partPreview}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={sheet.combinedImage}
                                    alt={`${sheet.instrument.fullName} パート譜`}
                                    className={styles.partImage}
                                />
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
