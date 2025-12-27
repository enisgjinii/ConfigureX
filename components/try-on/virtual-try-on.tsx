import React, { useEffect, useRef, useState } from "react";
import Webcam from "react-webcam";
// Remove static imports to avoid build errors with CJS modules
// import { Pose, POSE_CONNECTIONS, Results } from '@mediapipe/pose';
// import { Camera } from '@mediapipe/camera_utils';

interface VirtualTryOnProps {
  onPoseUpdate: (data: {
    x: number;
    y: number;
    scale: number;
    rotation: number;
  }) => void;
  onError?: (error: any) => void;
}

export function VirtualTryOn({ onPoseUpdate, onError }: VirtualTryOnProps) {
  const webcamRef = useRef<Webcam>(null);
  const [isCameraReady, setIsCameraReady] = useState(false);

  useEffect(() => {
    let pose: any = null;
    let camera: any = null;

    const init = async () => {
      try {
        // Dynamically import MediaPipe modules
        const PoseModule = await import("@mediapipe/pose");
        const CameraModule = await import("@mediapipe/camera_utils");

        const Pose = PoseModule.Pose;
        const Camera = CameraModule.Camera;

        pose = new Pose({
          locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;
          },
        });

        pose.setOptions({
          modelComplexity: 1,
          smoothLandmarks: true,
          enableSegmentation: false,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        pose.onResults(onResults);

        if (
          typeof webcamRef.current !== "undefined" &&
          webcamRef.current !== null &&
          webcamRef.current.video
        ) {
          camera = new Camera(webcamRef.current.video, {
            onFrame: async () => {
              if (webcamRef.current?.video) {
                await pose.send({ image: webcamRef.current.video });
              }
            },
            width: 1280,
            height: 720,
          });
          camera.start();
        }
      } catch (err) {
        console.error("Failed to load MediaPipe", err);
        onError?.(err);
      }
    };

    const onResults = (results: any) => {
      if (!results.poseLandmarks) return;
      setIsCameraReady(true);

      const landmarks = results.poseLandmarks;

      // Landmarks: 11 = left shoulder, 12 = right shoulder
      const leftShoulder = landmarks[11];
      const rightShoulder = landmarks[12];

      if (
        leftShoulder.visibility &&
        leftShoulder.visibility > 0.5 &&
        rightShoulder.visibility &&
        rightShoulder.visibility > 0.5
      ) {
        // Calculate center point (chest)
        const centerX = (leftShoulder.x + rightShoulder.x) / 2;
        const centerY = (leftShoulder.y + rightShoulder.y) / 2;

        // Calculate shoulder width for scale
        const dx = leftShoulder.x - rightShoulder.x;
        const dy = leftShoulder.y - rightShoulder.y;
        const shoulderWidth = Math.sqrt(dx * dx + dy * dy);

        // Simple rotation estimation (roll)
        const rotation = Math.atan2(dy, dx);

        onPoseUpdate({
          x: (0.5 - centerX) * 4,
          y: (0.5 - centerY) * 4,
          scale: shoulderWidth * 5,
          rotation: -rotation,
        });
      }
    };

    init();

    return () => {
      if (pose) pose.close();
      if (camera) {
        // camera.stop();
      }
    };
  }, [onPoseUpdate, onError]);

  return (
    <div className="absolute inset-0 z-0 overflow-hidden bg-black">
      <Webcam
        ref={webcamRef}
        mirrored
        className="absolute inset-0 w-full h-full object-cover"
        videoConstraints={{
          width: 1280,
          height: 720,
          facingMode: "user",
        }}
      />
      {!isCameraReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-10">
          <div className="text-white text-center">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p>Starting Camera & AI...</p>
          </div>
        </div>
      )}
    </div>
  );
}
