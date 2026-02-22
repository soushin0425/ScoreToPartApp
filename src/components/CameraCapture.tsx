'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import styles from './CameraCapture.module.css';

interface CameraCaptureProps {
    onCapture: (dataUrl: string) => void;
    onClose: () => void;
}

export default function CameraCapture({ onCapture, onClose }: CameraCaptureProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const startCamera = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment' }, // バックカメラ優先
                audio: false
            });
            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
        } catch (err) {
            console.error('Camera access error:', err);
            setError('カメラにアクセスできませんでした。権限を確認してください。');
        } finally {
            setIsLoading(false);
        }
    }, []);

    const stopCamera = useCallback(() => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
    }, [stream]);

    useEffect(() => {
        startCamera();
        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    const handleCapture = useCallback(() => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                const dataUrl = canvas.toDataURL('image/png');
                stopCamera();
                onCapture(dataUrl);
            }
        }
    }, [onCapture, stopCamera]);

    return (
        <div className={styles.overlay}>
            <div className={styles.container}>
                <div className={styles.header}>
                    <h3 className={styles.title}>カメラで撮影</h3>
                    <button className={styles.closeButton} onClick={() => { stopCamera(); onClose(); }}>
                        ✕
                    </button>
                </div>

                <div className={styles.viewfinder}>
                    {isLoading && <div className={styles.loading}>カメラを起動中...</div>}
                    {error && <div className={styles.error}>{error}</div>}
                    <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        className={styles.video}
                        onCanPlay={() => setIsLoading(false)}
                    />
                    <canvas ref={canvasRef} style={{ display: 'none' }} />
                </div>

                <div className={styles.controls}>
                    <button
                        className={styles.captureButton}
                        onClick={handleCapture}
                        disabled={isLoading || !!error}
                    >
                        <div className={styles.captureInner} />
                    </button>
                </div>
            </div>
        </div>
    );
}
