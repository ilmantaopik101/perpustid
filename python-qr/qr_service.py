
import io
import threading

import cv2
import qrcode

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel


app = FastAPI(title="Perpustid QR Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

scan_lock = threading.Lock()


class QRRequest(BaseModel):
    payload: str


@app.get("/health")
def health():
    return {
        "status": "running",
        "service": "Perpustid QR Service",
    }


@app.post("/generate")
def generate_qr(request: QRRequest):
    if not request.payload.strip():
        raise HTTPException(
            status_code=400,
            detail="QR payload tidak boleh kosong",
        )

    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=10,
        border=4,
    )

    qr.add_data(request.payload)
    qr.make(fit=True)

    image = qr.make_image(
        fill_color="black",
        back_color="white",
    )

    image_buffer = io.BytesIO()
    image.save(image_buffer, format="PNG")
    image_buffer.seek(0)

    return StreamingResponse(
        image_buffer,
        media_type="image/png",
    )


@app.post("/scan")
def scan_qr():
    if not scan_lock.acquire(blocking=False):
        raise HTTPException(
            status_code=409,
            detail="Scanner sedang digunakan",
        )

    camera = None

    try:
        camera = cv2.VideoCapture(0, cv2.CAP_DSHOW)

        if not camera.isOpened():
            raise HTTPException(
                status_code=500,
                detail="Kamera tidak dapat dibuka",
            )

        detector = cv2.QRCodeDetector()

        while True:
            success, frame = camera.read()

            if not success:
                continue

            data, points, _ = detector.detectAndDecode(frame)

            if points is not None:
                points = points.astype(int)

                for point in points[0]:
                    cv2.circle(
                        frame,
                        tuple(point),
                        5,
                        (0, 255, 0),
                        -1,
                    )

            cv2.putText(
                frame,
                "Perpustid QR Scanner",
                (20, 35),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.8,
                (255, 255, 255),
                2,
            )

            cv2.putText(
                frame,
                "Show QR Code | Press Q to cancel",
                (20, 70),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.6,
                (255, 255, 255),
                2,
            )

            cv2.imshow("Perpustid QR Scanner", frame)

            if data:
                return {
                    "success": True,
                    "payload": data,
                }

            if cv2.waitKey(1) & 0xFF == ord("q"):
                return {
                    "success": False,
                    "payload": None,
                    "message": "Scan dibatalkan",
                }

    finally:
        if camera is not None:
            camera.release()

        cv2.destroyAllWindows()
        scan_lock.release()
