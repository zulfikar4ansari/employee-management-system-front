import * as tf from "@tensorflow/tfjs";
import * as faceapi from "face-api.js";

import { useEffect, useRef, useState } from "react";

import { v4 as uuidv4 } from "uuid";
import axiosClient from "../api/axiosClient";
import { useNavigate, useParams } from "react-router-dom";

export default function AdminFaceEnroll() {
  const { employeeId } = useParams();
  const navigate = useNavigate();

  const videoRef = useRef(null);
  const modelsLoadedRef = useRef(false); // prevent double loading in dev

  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);

  const [status, setStatus] = useState("");
  const [embeddingPreview, setEmbeddingPreview] = useState("");

  const [detecting, setDetecting] = useState(false);
  const [saving, setSaving] = useState(false);

  // -----------------------------
  // Helpers
  // -----------------------------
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
      const handler = () => resolve(true);
      video.onloadeddata = handler;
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
    setStatus("Camera stopped.");
  };

  // -----------------------------
  // Load Face Models
  // -----------------------------
  const loadModels = async () => {
    try {
      if (modelsLoadedRef.current) return;
      modelsLoadedRef.current = true;

      setStatus("Preparing TensorFlow...");

      // ✅ Force backend init with explicit imports
      try {
        await tf.setBackend("webgl");
        await tf.ready();
      } catch (e) {
        console.warn("WebGL backend failed. Falling back to CPU.", e);
        await tf.setBackend("cpu");
        await tf.ready();
      }

      console.log("TFJS version:", tf?.version_core);
      console.log("TF Backend:", tf.getBackend());

      setStatus("Loading face models...");

      console.log("1) Loading tinyFaceDetector...");
      await faceapi.nets.tinyFaceDetector.loadFromUri("/models");
      console.log("✅ tinyFaceDetector loaded");

      console.log("2) Loading faceLandmark68Net...");
      await faceapi.nets.faceLandmark68Net.loadFromUri("/models");
      console.log("✅ landmark68 loaded");

      console.log("3) Loading faceRecognitionNet...");
      await faceapi.nets.faceRecognitionNet.loadFromUri("/models");
      console.log("✅ recognition loaded");

      setModelsLoaded(true);
      setStatus("Models loaded ✅");
    } catch (err) {
      console.error("❌ Model load error:", err);
      setStatus("Failed to load face models: " + (err?.message || "unknown error"));
    }
  };

  // -----------------------------
  // Camera
  // -----------------------------
  const startCamera = async () => {
    try {
      const video = videoRef.current;
      if (!video) return;

      setStatus("Starting camera...");

      // ✅ low-res stream -> faster detection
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
  // Face Detection (Embedding)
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
    if (!video) {
      setStatus("Camera video element not available.");
      return null;
    }

    const ready = await waitForVideoReady();
    if (!ready) {
      setStatus("Camera not ready. Please try again.");
      return null;
    }

    // ✅ matchDimensions AFTER ready
    faceapi.matchDimensions(video, { width: 320, height: 240 });

    setDetecting(true);

    try {
      setStatus("Detecting face...");

      // ✅ fastest detector settings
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

      console.log("Detection result:", detection);

      if (!detection) {
        setStatus("No face detected. Keep face centered and improve lighting.");
        return null;
      }

      const descriptor = detection.descriptor; // Float32Array (128)

      const templateJson = JSON.stringify({
        embedding: Array.from(descriptor),
        dim: descriptor.length,
      });

      setEmbeddingPreview(templateJson.slice(0, 300) + "...");
      setStatus("Face embedding captured ✅");

      return templateJson;
    } catch (err) {
      console.error("Detection error:", err);
      setStatus("Face detection failed: " + (err?.message || "Unknown error"));
      return null;
    } finally {
      setDetecting(false);
    }
  };

  // -----------------------------
  // Save to backend
  // -----------------------------
  const saveFaceTemplate = async () => {
    if (!employeeId) {
      setStatus("Invalid employeeId in URL.");
      return;
    }
    if (saving || detecting) return;

    const templateJson = await captureEmbedding();
    if (!templateJson) return;

    try {
      setSaving(true);
      setStatus("Saving face template to backend...");

      await axiosClient.post(
        `/admin/employees/${employeeId}/face`,
        {
          faceTemplate: templateJson,
          templateVersion: "face-api.js@0.22.2",
        },
        {
          headers: {
            "Idempotency-Key": uuidv4(),
          },
        }
      );

      setStatus("Face template saved successfully ✅");
    } catch (err) {
      console.error(err);
      const apiErr = err?.response?.data;
      setStatus(apiErr?.message || apiErr?.error || "Face enrollment failed.");
    } finally {
      setSaving(false);
    }
  };

  // -----------------------------
  // Effects
  // -----------------------------
  useEffect(() => {
    loadModels();
    return () => stopCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // -----------------------------
  // UI
  // -----------------------------
  return (
    <div className="p-6 bg-slate-100 min-h-screen">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow p-6">
        <div className="flex justify-between items-center mb-3">
          <h1 className="text-xl font-bold">Face Enrollment</h1>

          <button className="underline text-sm" onClick={() => navigate("/admin/employees")}>
            Back
          </button>
        </div>

        <p className="text-sm mb-4">
          Employee ID: <b>{employeeId}</b>
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Camera */}
          <div>
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full rounded-lg border bg-black"
              style={{ height: 340, objectFit: "cover" }}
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
                onClick={saveFaceTemplate}
                disabled={!modelsLoaded || !cameraOn || detecting || saving}
                className="bg-green-600 text-white px-4 py-2 rounded disabled:bg-green-300"
              >
                {saving ? "Saving..." : detecting ? "Detecting..." : "Save Face Template"}
              </button>
            </div>

            <p className="text-xs text-slate-500 mt-3">
              Tips: keep face centered, good light, no mask/cap.
            </p>
          </div>

          {/* Status */}
          <div>
            <div className="bg-slate-50 border rounded-lg p-4">
              <h2 className="font-semibold mb-2">Status</h2>
              <p className="text-sm text-slate-700">{status}</p>

              <div className="mt-2 text-xs text-slate-500 space-y-1">
                <div>Models Loaded: {modelsLoaded ? "YES" : "NO"}</div>
                <div>Camera On: {cameraOn ? "YES" : "NO"}</div>
                <div>TF Backend: {tf.getBackend?.() || "unknown"}</div>
              </div>
            </div>

            <div className="mt-4 bg-slate-50 border rounded-lg p-4">
              <h2 className="font-semibold mb-2">Embedding Preview</h2>
              <pre className="text-xs whitespace-pre-wrap break-all">
                {embeddingPreview || "No embedding captured yet."}
              </pre>
            </div>

            <div className="mt-4 text-xs text-slate-600">
              <p className="font-semibold">Model URL Checks:</p>
              <ul className="list-disc pl-5 mt-1">
                <li>
                  <code>/models/tiny_face_detector_model-weights_manifest.json</code>
                </li>
                <li>
                  <code>/models/face_landmark_68_model-weights_manifest.json</code>
                </li>
                <li>
                  <code>/models/face_recognition_model-weights_manifest.json</code>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* bottom */}
        <div className="mt-6 flex justify-end">
          <button className="bg-slate-200 px-4 py-2 rounded" onClick={() => navigate("/admin/employees")}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
