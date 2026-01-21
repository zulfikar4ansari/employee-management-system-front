import { useEffect, useMemo, useRef, useState } from "react";
import * as tf from "@tensorflow/tfjs";
import * as faceapi from "face-api.js";
import { v4 as uuidv4 } from "uuid";
import axiosClient from "../api/axiosClient";

export default function FaceAttendanceModal({
  open,
  onClose,
  action = "IN", // "IN" | "OUT"
  onSuccess,
}) {
  const videoRef = useRef(null);
  const modelsLoadedRef = useRef(false);

  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [status, setStatus] = useState("");
  const [detecting, setDetecting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [embeddingPreview, setEmbeddingPreview] = useState("");

  const endpoint = useMemo(() => {
    return action === "OUT"
      ? "/attendance/mark-out-face"
      : "/attendance/mark-in-face";
  }, [action]);

  const resetState = () => {
    setStatus("");
    setDetecting(false);
    setSaving(false);
    setEmbeddingPreview("");
  };

  const withTimeout = (promise, ms = 20000) =>
    Promise.race([
      promise,
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Face detection timeout")), ms)
      ),
    ]);

  const waitForVideoReady = async () => {
    const video = videoRef.current;
    if (!video) return false;

    if (video.readyState >= 2 && video.videoWidth > 0) return true;

    return new Promise((resolve) => {
      video.onloadeddata = () => resolve(true);
      setTimeout(() => resolve(false), 5000);
    });
  };

  const stopCamera = () => {
    const video = videoRef.current;
    if (!video || !video.srcObject) return;

    const tracks = video.srcObject.getTracks();
    tracks.forEach((t) => t.stop());

    video.srcObject = null;
    setCameraOn(false);
  };

  // -----------------------------
  // Load Face Models ONCE
  // -----------------------------
  const loadModels = async () => {
    try {
      if (modelsLoadedRef.current) return;
      modelsLoadedRef.current = true;

      setStatus("Preparing TensorFlow...");

      try {
        await tf.setBackend("webgl");
        await tf.ready();
      } catch {
        await tf.setBackend("cpu");
        await tf.ready();
      }

      setStatus("Loading face models...");

      await faceapi.nets.tinyFaceDetector.loadFromUri("/models");
      await faceapi.nets.faceLandmark68Net.loadFromUri("/models");
      await faceapi.nets.faceRecognitionNet.loadFromUri("/models");

      setModelsLoaded(true);
      setStatus("Models loaded ✅");
    } catch (err) {
      console.error(err);
      setStatus(
        "Failed to load face models. Check /public/models files and URLs."
      );
    }
  };

  // -----------------------------
  // Start Camera
  // -----------------------------
  const startCamera = async () => {
    try {
      const video = videoRef.current;
      if (!video) return;

      setStatus("Starting camera...");

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 320 },
          height: { ideal: 240 },
          frameRate: { ideal: 15 },
        },
        audio: false,
      });

      video.srcObject = stream;
      await video.play();

      setCameraOn(true);
      setStatus("Camera started ✅");
    } catch (err) {
      console.error(err);
      setStatus("Camera permission denied / camera not available.");
    }
  };

  // -----------------------------
  // Capture embedding
  // -----------------------------
  const captureEmbedding = async () => {
    if (!modelsLoaded) {
      setStatus("Models not loaded yet.");
      return null;
    }
    if (!cameraOn) {
      setStatus("Camera not started.");
      return null;
    }

    const video = videoRef.current;
    const ready = await waitForVideoReady();
    if (!ready) {
      setStatus("Camera not ready. Try again.");
      return null;
    }

    setDetecting(true);
    setStatus("Detecting face...");

    try {
      const opts = new faceapi.TinyFaceDetectorOptions({
        inputSize: 160,
        scoreThreshold: 0.4,
      });

      const detection = await withTimeout(
        faceapi
          .detectSingleFace(video, opts)
          .withFaceLandmarks()
          .withFaceDescriptor(),
        20000
      );

      if (!detection) {
        setStatus("No face detected. Keep face centered with good lighting.");
        return null;
      }

      const descriptor = detection.descriptor; // Float32Array(128)

      const arr = Array.from(descriptor);
      setEmbeddingPreview(JSON.stringify(arr.slice(0, 12)) + " ...");

      return arr;
    } catch (err) {
      console.error(err);
      setStatus("Face detection failed: " + (err?.message || "Unknown error"));
      return null;
    } finally {
      setDetecting(false);
    }
  };

  // -----------------------------
  // Submit attendance with face
  // -----------------------------
  const submitAttendance = async () => {
    if (saving || detecting) return;

    const embedding = await captureEmbedding();
    if (!embedding) return;

    try {
      setSaving(true);
      setStatus(`Verifying face + marking ${action}...`);

      const res = await axiosClient.post(
        endpoint,
        { embedding },
        {
          headers: {
            "Idempotency-Key": uuidv4(),
          },
        }
      );

      setStatus(`${action} marked successfully ✅`);

      // notify parent
      onSuccess?.(res.data);

      // close after short delay
      setTimeout(() => {
        stopCamera();
        onClose?.();
      }, 700);
    } catch (err) {
      console.error(err);
      const apiErr = err?.response?.data;
      setStatus(apiErr?.message || apiErr?.error || "Face verification failed");
    } finally {
      setSaving(false);
    }
  };

  // -----------------------------
  // Open/close modal behaviour
  // -----------------------------
  useEffect(() => {
    if (!open) return;

    resetState();
    loadModels();

    // start camera automatically after models load
    // (with small delay to avoid race)
    const t = setTimeout(() => {
      startCamera();
    }, 600);

    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // cleanup on unmount
  useEffect(() => {
    return () => stopCamera();
  }, []);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-3xl rounded-2xl bg-white shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="text-lg font-bold">
            Face Verification - Mark {action}
          </h2>
          <button
            onClick={() => {
              stopCamera();
              onClose?.();
            }}
            className="text-sm underline"
            disabled={saving || detecting}
          >
            Close
          </button>
        </div>

        {/* Body */}
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Camera */}
          <div>
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full rounded-xl border bg-black"
              style={{ height: 320, objectFit: "cover" }}
            />

            <div className="flex gap-3 mt-3">
              {!cameraOn ? (
                <button
                  onClick={startCamera}
                  disabled={!modelsLoaded || detecting || saving}
                  className="bg-black text-white px-4 py-2 rounded disabled:bg-slate-400"
                >
                  Start Camera
                </button>
              ) : (
                <button
                  onClick={stopCamera}
                  disabled={detecting || saving}
                  className="bg-slate-200 px-4 py-2 rounded disabled:opacity-60"
                >
                  Stop Camera
                </button>
              )}

              <button
                onClick={submitAttendance}
                disabled={!modelsLoaded || !cameraOn || detecting || saving}
                className="bg-green-600 text-white px-4 py-2 rounded disabled:bg-green-300"
              >
                {saving
                  ? "Saving..."
                  : detecting
                  ? "Detecting..."
                  : `Mark ${action}`}
              </button>
            </div>

            <p className="text-xs text-slate-500 mt-2">
              Tips: Keep face centered, avoid mask/cap, ensure good lighting.
            </p>
          </div>

          {/* Status */}
          <div>
            <div className="rounded-xl border bg-slate-50 p-4">
              <h3 className="font-semibold mb-2">Status</h3>
              <p className="text-sm text-slate-700">{status}</p>

              <div className="mt-3 text-xs text-slate-600 space-y-1">
                <div>Models Loaded: {modelsLoaded ? "YES" : "NO"}</div>
                <div>Camera On: {cameraOn ? "YES" : "NO"}</div>
                <div>TF Backend: {tf.getBackend?.() || "unknown"}</div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border bg-slate-50 p-4">
              <h3 className="font-semibold mb-2">Embedding Preview</h3>
              <pre className="text-xs whitespace-pre-wrap break-all">
                {embeddingPreview || "Not captured yet"}
              </pre>
            </div>

            <div className="mt-4 text-xs text-slate-600">
              <p className="font-semibold mb-1">Model Files Must Exist:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>/models/tiny_face_detector_model-weights_manifest.json</li>
                <li>/models/face_landmark_68_model-weights_manifest.json</li>
                <li>/models/face_recognition_model-weights_manifest.json</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t flex justify-end">
          <button
            onClick={() => {
              stopCamera();
              onClose?.();
            }}
            className="bg-slate-200 px-4 py-2 rounded"
            disabled={saving || detecting}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
