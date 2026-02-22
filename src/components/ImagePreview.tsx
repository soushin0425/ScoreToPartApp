'use client';

import styles from './ImagePreview.module.css';

interface ImagePreviewProps {
    imageUrl: string;
    onReset: () => void;
    disabled?: boolean;
}

export default function ImagePreview({ imageUrl, onReset, disabled }: ImagePreviewProps) {
    return (
        <div className={styles.previewContainer}>
            <div className={styles.header}>
                <h3 className={styles.title}>📄 アップロード画像</h3>
                <button
                    className={styles.resetButton}
                    onClick={onReset}
                    disabled={disabled}
                    id="reset-button"
                >
                    別の画像を選択
                </button>
            </div>
            <div className={styles.imageWrapper}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={imageUrl}
                    alt="アップロードされたスコア画像"
                    className={styles.image}
                />
            </div>
        </div>
    );
}
