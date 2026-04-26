import { useState, useRef } from "react";

export function useCamera() {
  const [streaming, setStreaming] = useState(false);
  const [capturedImages, setCapturedImages] = useState([]); // Array of { blob, url, name }
  const [error, setError] = useState(null);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const start = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setStreaming(true);
    } catch (err) {
      setError("Camera access denied or unavailable.");
    }
  };

  const stop = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    // Clean up all object URLs to free memory
    capturedImages.forEach((img) => URL.revokeObjectURL(img.url));
    setStreaming(false);
    setCapturedImages([]);
  };

  const capture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);

    canvas.toBlob(
      (blob) => {
        const name = `capture_${Date.now()}.jpg`;
        const url = URL.createObjectURL(blob);
        setCapturedImages((prev) => [...prev, { blob, url, name }]);
      },
      "image/jpeg",
      0.92
    );
  };

  const removeImage = (index) => {
    setCapturedImages((prev) => {
      const imgToRemove = prev[index];
      if (imgToRemove) URL.revokeObjectURL(imgToRemove.url);
      return prev.filter((_, i) => i !== index);
    });
  };

  const clearAll = () => {
    capturedImages.forEach((img) => URL.revokeObjectURL(img.url));
    setCapturedImages([]);
  };

  
  return {
    videoRef,
    canvasRef,
    streaming,
    capturedImages,
    setCapturedImages, // <--- MAKE SURE THIS IS HERE
    error,
    start,
    stop,
    capture,
    removeImage,
    clearAll,
  };
}