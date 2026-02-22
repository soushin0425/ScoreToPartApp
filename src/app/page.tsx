'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';

import UploadArea from '@/components/UploadArea';
import ImagePreview from '@/components/ImagePreview';
import ProcessingStatus from '@/components/ProcessingStatus';
import PartResult from '@/components/PartResult';
import OcrResults from '@/components/OcrResults';
import { ProcessingState, PartSheet, DetectedText } from '@/types';
import { performOCR, cropLeftRegion, OcrResult } from '@/lib/ocr';
import { loadImageToCanvas, detectStaffLines, matchInstrumentsToLines, groupLinesByInstrument } from '@/lib/imageProcessor';
import { detectInstruments } from '@/lib/instruments';
import { generatePartSheets } from '@/lib/partGenerator';
import CameraCapture from '@/components/CameraCapture';
import styles from './page.module.css';


export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [processingState, setProcessingState] = useState<ProcessingState>({
    step: 'idle',
    progress: 0,
    message: '',
  });
  const [partSheets, setPartSheets] = useState<PartSheet[]>([]);
  const [rawOcrTexts, setRawOcrTexts] = useState<DetectedText[]>([]);
  const [removedTextIds, setRemovedTextIds] = useState<string[]>([]);
  const [binarizedImage, setBinarizedImage] = useState<string | null>(null);
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number }>({ width: 0, height: 0 });
  const [currentCanvas, setCurrentCanvas] = useState<HTMLCanvasElement | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);


  const ocrTexts = useMemo(() => {
    return rawOcrTexts.filter(t => !removedTextIds.includes(t.id));
  }, [rawOcrTexts, removedTextIds]);


  useEffect(() => {
    setMounted(true);
  }, []);

  const runPartitioning = useCallback(async (canvas: HTMLCanvasElement, activeOcrTexts: DetectedText[]) => {
    if (activeOcrTexts.length === 0) {
      setPartSheets([]);
      return;
    }

    try {
      // 楽器検出
      setProcessingState({ step: 'detecting', progress: 65, message: '楽器を特定しています...' });
      const detectedInstruments = detectInstruments(activeOcrTexts);

      if (detectedInstruments.length === 0) {
        setProcessingState({
          step: 'error',
          progress: 0,
          message: '楽器の略称を検出できませんでした。画像の明るさやコントラストを調整して、もう一度お試しください。画像の左端に楽器名が明確に写っていることをご確認ください。',
        });
        return;
      }

      const instrumentNames = detectedInstruments
        .map(d => `${d.instrument.fullName} (${d.instrument.fullNameJa})`)
        .join(', ');
      setProcessingState({
        step: 'detecting',
        progress: 70,
        message: `検出された楽器: ${instrumentNames}`,
      });

      // 五線譜行の検出
      setProcessingState({ step: 'splitting', progress: 75, message: '五線譜の行を検出しています...' });
      const staffLines = detectStaffLines(canvas);

      if (staffLines.length === 0) {
        setProcessingState({
          step: 'error',
          progress: 0,
          message: '五線譜の行を検出できませんでした。画像が鮮明であることを確認してください。',
        });
        return;
      }

      // 楽器と行のマッチング
      setProcessingState({ step: 'splitting', progress: 80, message: `${staffLines.length} 行を検出。楽器と対応付けしています...` });
      const matchedLines = matchInstrumentsToLines(staffLines, detectedInstruments);

      // 楽器ごとにグループ化
      setProcessingState({ step: 'generating', progress: 85, message: 'パート譜を生成しています...' });
      const groups = groupLinesByInstrument(canvas, matchedLines);

      // パート譜生成
      setProcessingState({ step: 'generating', progress: 90, message: 'パート譜画像を結合しています...' });
      const sheets = generatePartSheets(groups);

      if (sheets.length === 0) {
        setProcessingState({
          step: 'error',
          progress: 0,
          message: '楽器と五線譜行の対応付けができませんでした。楽器名が五線譜の行と同じ高さに表示されている画像をお使いください。',
        });
        return;
      }

      setPartSheets(sheets);
      setProcessingState({
        step: 'complete',
        progress: 100,
        message: `${sheets.length} パートの譜面を生成しました！`,
      });
    } catch (error) {
      console.error('Partitioning error:', error);
      setProcessingState({
        step: 'error',
        progress: 0,
        message: `分割処理中にエラーが発生しました: ${error instanceof Error ? error.message : '不明なエラー'}`,
      });
    }
  }, []);

  const processCanvas = useCallback(async (canvas: HTMLCanvasElement) => {
    setCurrentCanvas(canvas);
    setImageDimensions({ width: canvas.width, height: canvas.height });

    // 左側領域のみを切り出してOCR対象にする
    setProcessingState({ step: 'preprocessing', progress: 20, message: '画像を前処理しています...' });
    const leftRegion = cropLeftRegion(canvas, 0.25);

    //  OCR実行（左領域）
    setProcessingState({ step: 'ocr', progress: 30, message: '左領域テキストを解析中...' });
    const leftResult = await performOCR(leftRegion, (progress) => {
      setProcessingState({
        step: 'ocr',
        progress: 30 + Math.round(progress * 0.15),
        message: `OCR解析中（左領域）... ${progress}%`,
      });
    });

    // 全体画像のOCR実行（表示用）
    setProcessingState({ step: 'ocr', progress: 50, message: '全体テキストを解析中...' });
    const allResult = await performOCR(canvas, (progress) => {
      setProcessingState({
        step: 'ocr',
        progress: 50 + Math.round(progress * 0.15),
        message: `OCR解析中（全体）... ${progress}%`,
      });
    });
    setRawOcrTexts(allResult.texts);
    setBinarizedImage(allResult.binarizedImage);

    // 左領域のOCR結果を使って最初の抽出を行う
    await runPartitioning(canvas, leftResult.texts);
  }, [runPartitioning]);

  const processImage = useCallback(async (imageDataUrl: string) => {
    try {
      setProcessingState({ step: 'uploading', progress: 10, message: '画像を読み込んでいます...' });
      const canvas = await loadImageToCanvas(imageDataUrl);
      await processCanvas(canvas);
    } catch (error) {
      console.error('Processing error:', error);
      setProcessingState({
        step: 'error',
        progress: 0,
        message: `処理中にエラーが発生しました: ${error instanceof Error ? error.message : '不明なエラー'}`,
      });
    }
  }, [processCanvas]);

  const handleCameraCapture = useCallback((dataUrl: string) => {
    setIsCameraOpen(false);
    setUploadedImage(dataUrl);
    processImage(dataUrl);
  }, [processImage]);

  const handleRemoveText = useCallback((id: string) => {
    setRemovedTextIds(prev => [...prev, id]);
  }, []);

  // removedTextIds が更新されたら再抽出を実行
  useEffect(() => {
    if (currentCanvas && rawOcrTexts.length > 0) {
      runPartitioning(currentCanvas, ocrTexts);
    }
  }, [removedTextIds, currentCanvas, rawOcrTexts.length, ocrTexts, runPartitioning]);




  const processPdf = useCallback(async (file: File) => {
    try {
      setProcessingState({ step: 'uploading', progress: 5, message: 'PDFを読み込んでいます...' });

      // Dynamic import to avoid SSR issues with pdfjs-dist
      const { pdfToCanvases, mergeCanvasesVertically } = await import('@/lib/pdfProcessor');

      setProcessingState({ step: 'uploading', progress: 10, message: 'PDFページを変換中...' });
      const pageCanvases = await pdfToCanvases(file, 2.0, (current, total) => {
        setProcessingState({
          step: 'uploading',
          progress: 10 + Math.round((current / total) * 10),
          message: `PDFページを変換中... (${current}/${total})`,
        });
      });

      // 全ページを1枚のCanvasに結合
      const mergedCanvas = mergeCanvasesVertically(pageCanvases);

      // プレビュー用のdata URLを作成
      setUploadedImage(mergedCanvas.toDataURL('image/png'));

      await processCanvas(mergedCanvas);
    } catch (error) {
      console.error('PDF processing error:', error);
      setProcessingState({
        step: 'error',
        progress: 0,
        message: `PDF処理中にエラーが発生しました: ${error instanceof Error ? error.message : '不明なエラー'}`,
      });
    }
  }, [processCanvas]);

  const handleFileUpload = useCallback((file: File, dataUrl?: string) => {
    setPartSheets([]);
    setRawOcrTexts([]);
    setRemovedTextIds([]);
    setBinarizedImage(null);
    setCurrentCanvas(null);


    if (file.type === 'application/pdf') {
      processPdf(file);
    } else if (dataUrl) {
      setUploadedImage(dataUrl);
      processImage(dataUrl);
    }
  }, [processImage, processPdf]);

  const handleReset = useCallback(() => {
    setUploadedImage(null);
    setPartSheets([]);
    setRawOcrTexts([]);
    setRemovedTextIds([]);
    setBinarizedImage(null);
    setImageDimensions({ width: 0, height: 0 });
    setCurrentCanvas(null);
    setProcessingState({ step: 'idle', progress: 0, message: '' });
  }, []);


  const isProcessing = !['idle', 'complete', 'error'].includes(processingState.step);

  if (!mounted) {
    return (
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headerContent}>
            <div className={styles.logoContainer}>
              <span className={styles.logoIcon}>🎼</span>
              <h1 className={styles.appTitle}>Score to Part</h1>
            </div>
            <p className={styles.appDescription}>
              スコア（総譜）の画像をアップロードして、楽器ごとのパート譜を自動生成
            </p>
          </div>
        </header>
        <main className={styles.main} />
        <footer className={styles.footer}>
          <p>Score to Part App — 楽譜を自動でパート分けするツール</p>
        </footer>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.logoContainer}>
            <span className={styles.logoIcon}>🎼</span>
            <h1 className={styles.appTitle}>Score to Part</h1>
          </div>
          <p className={styles.appDescription}>
            スコア（総譜）の画像やPDFをアップロードして、楽器ごとのパート譜を自動生成
          </p>
        </div>
      </header>

      <main className={styles.main}>
        {!uploadedImage && processingState.step === 'idle' ? (
          <UploadArea
            onFileUpload={handleFileUpload}
            disabled={isProcessing}
            onOpenCamera={() => setIsCameraOpen(true)}
          />
        ) : (

          <div className={styles.workArea}>
            {uploadedImage && (
              <ImagePreview
                imageUrl={uploadedImage}
                onReset={handleReset}
                disabled={isProcessing}
              />
            )}
            <ProcessingStatus state={processingState} />
            {ocrTexts.length > 0 && uploadedImage && (
              <OcrResults
                texts={ocrTexts}
                imageUrl={uploadedImage}
                binarizedImage={binarizedImage}
                imageWidth={imageDimensions.width}
                imageHeight={imageDimensions.height}
                onRemoveText={handleRemoveText}
              />
            )}

            <PartResult partSheets={partSheets} />
          </div>
        )}

        {isCameraOpen && (
          <CameraCapture
            onCapture={handleCameraCapture}
            onClose={() => setIsCameraOpen(false)}
          />
        )}
      </main>


      <footer className={styles.footer}>
        <p>Score to Part App — 楽譜を自動でパート分けするツール</p>
      </footer>
    </div>
  );
}
