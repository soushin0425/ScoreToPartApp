"""EasyOCR FastAPI Server - 楽譜画像からテキストを検出するAPIサーバー"""

import base64
import io
from typing import List, Dict, Any

from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from PIL import Image
import numpy as np
import easyocr
import uvicorn

app = FastAPI(title="EasyOCR Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# EasyOCR初期化（起動時に一度だけロード）
print("EasyOCR を初期化中...")
reader = easyocr.Reader(["en"], gpu=False)
print("EasyOCR 初期化完了")


def run_ocr(img_array: np.ndarray) -> List[Dict[str, Any]]:
    """EasyOCRで画像を解析し、結果を統一フォーマットで返す"""
    results = reader.readtext(img_array)
    detected_texts: List[Dict[str, Any]] = []

    for bbox_points, text, confidence in results:
        # bbox_points: [[x1,y1],[x2,y2],[x3,y3],[x4,y4]]
        x_coords = [p[0] for p in bbox_points]
        y_coords = [p[1] for p in bbox_points]

        detected_texts.append({
            "text": text,
            "bbox": {
                "x0": int(min(x_coords)),
                "y0": int(min(y_coords)),
                "x1": int(max(x_coords)),
                "y1": int(max(y_coords)),
            },
            "confidence": round(float(confidence) * 100, 1),
        })

    return detected_texts


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.post("/ocr")
async def perform_ocr(image: UploadFile = File(...)):
    """画像ファイルを受け取りOCRを実行"""
    try:
        contents = await image.read()
        img = Image.open(io.BytesIO(contents)).convert("RGB")
        img_array = np.array(img)

        detected_texts = run_ocr(img_array)

        print(f"[OCR] 検出テキスト数: {len(detected_texts)}")
        for t in detected_texts:
            print(f'  "{t["text"]}" (conf: {t["confidence"]}, y: {t["bbox"]["y0"]})')

        return JSONResponse(content={"texts": detected_texts})

    except Exception as e:
        print(f"[OCR Error] {e}")
        return JSONResponse(content={"error": str(e), "texts": []}, status_code=500)


@app.post("/ocr/base64")
async def perform_ocr_base64(data: dict):
    """Base64エンコードされた画像を受け取りOCRを実行"""
    try:
        image_data = data.get("image", "")
        if "," in image_data:
            image_data = image_data.split(",", 1)[1]

        img_bytes = base64.b64decode(image_data)
        img = Image.open(io.BytesIO(img_bytes)).convert("RGB")
        img_array = np.array(img)

        detected_texts = run_ocr(img_array)

        print(f"[OCR] 検出テキスト数: {len(detected_texts)}")
        for t in detected_texts:
            print(f'  "{t["text"]}" (conf: {t["confidence"]}, y: {t["bbox"]["y0"]})')

        return JSONResponse(content={"texts": detected_texts})

    except Exception as e:
        print(f"[OCR Error] {e}")
        return JSONResponse(content={"error": str(e), "texts": []}, status_code=500)


if __name__ == "__main__":
    import os
    port = int(os.environ.get("PORT", 8765))
    uvicorn.run(app, host="0.0.0.0", port=port)

