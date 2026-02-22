'use client';

import { ProcessingState } from '@/types';
import styles from './ProcessingStatus.module.css';

interface ProcessingStatusProps {
    state: ProcessingState;
}

const stepLabels: Record<ProcessingState['step'], string> = {
    idle: '待機中',
    uploading: '画像を読み込み中...',
    preprocessing: '前処理中...',
    ocr: 'OCR解析中...',
    detecting: '楽器を検出中...',
    splitting: '五線譜を分割中...',
    generating: 'パート譜を生成中...',
    complete: '完了！',
    error: 'エラーが発生しました',
};

const stepIcons: Record<ProcessingState['step'], string> = {
    idle: '⏸️',
    uploading: '📤',
    preprocessing: '🔧',
    ocr: '🔍',
    detecting: '🎵',
    splitting: '✂️',
    generating: '📄',
    complete: '✅',
    error: '❌',
};

export default function ProcessingStatus({ state }: ProcessingStatusProps) {
    if (state.step === 'idle') return null;

    const isProcessing = !['idle', 'complete', 'error'].includes(state.step);

    return (
        <div className={`${styles.statusContainer} ${state.step === 'error' ? styles.error : ''} ${state.step === 'complete' ? styles.complete : ''}`}>
            <div className={styles.statusHeader}>
                <span className={styles.icon}>{stepIcons[state.step]}</span>
                <span className={styles.label}>{stepLabels[state.step]}</span>
            </div>

            {isProcessing && (
                <div className={styles.progressContainer}>
                    <div className={styles.progressTrack}>
                        <div
                            className={styles.progressBar}
                            style={{ width: `${state.progress}%` }}
                        />
                    </div>
                    <span className={styles.progressText}>{state.progress}%</span>
                </div>
            )}

            {state.message && (
                <p className={styles.message}>{state.message}</p>
            )}
        </div>
    );
}
