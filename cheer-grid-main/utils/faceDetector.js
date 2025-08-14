/**
 * Face Detector - Uses @vladmandic/face-api for face detection
 */

import * as faceapi from "@vladmandic/face-api";

let faceApiInitialized = false;

/**
 * Initializes @vladmandic/face-api library
 * @returns {Promise} Promise that resolves when face-api is loaded and initialized
 */
export const initializePico = async () => {
  if (faceApiInitialized) {
    return Promise.resolve();
  }

  try {
    console.log("Initializing @vladmandic/face-api...");

    // Load the TinyFaceDetector model from public directory
    const modelPath = "/model/";

    console.log("Loading TinyFaceDetector model...");
    await faceapi.nets.tinyFaceDetector.loadFromUri(modelPath);

    console.log("TinyFaceDetector model loaded successfully");

    faceApiInitialized = true;
    console.log("@vladmandic/face-api initialized successfully");

    return Promise.resolve();
  } catch (error) {
    console.error("Failed to initialize @vladmandic/face-api:", error);
    throw error;
  }
};

// No additional helper functions needed for face-api.js

// All face detection logic is handled by face-api.js

/**
 * Detects faces in an uploaded image using face-api.js
 * @param {File} imageFile - The uploaded image file
 * @param {Function} onProgress - Callback for progress updates
 * @returns {Promise<Array>} Promise that resolves to array of detected faces
 */
export const detectFaces = async (imageFile, onProgress = () => {}) => {
  if (!faceApiInitialized) {
    throw new Error(
      "face-api.js not initialized. Call initializePico() first."
    );
  }

  onProgress("Loading image...");

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = async () => {
      try {
        onProgress("Processing image with @vladmandic/face-api...");

        // Create canvas and draw image
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        // Resize image if too large for performance
        const maxSize = 800;
        let { width, height } = img;
        const originalWidth = img.width;
        const originalHeight = img.height;

        if (width > maxSize || height > maxSize) {
          const scale = Math.min(maxSize / width, maxSize / height);
          width *= scale;
          height *= scale;
        }

        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);

        onProgress("Detecting faces with TinyFaceDetector...");

        // Detect faces using @vladmandic/face-api TinyFaceDetector
        const detections = await faceapi.detectAllFaces(
          canvas,
          new faceapi.TinyFaceDetectorOptions({
            inputSize: 416,
            scoreThreshold: 0.3, // Lower threshold for better detection
          })
        );

        onProgress(`Found ${detections.length} faces. Processing...`);

        // Debug logging (commented out for production)
        // console.log("Canvas dimensions:", width, "x", height);
        // console.log("Original image dimensions:", originalWidth, "x", originalHeight);
        // console.log("Raw detections:", detections);

        // Convert detections to our face objects format
        const faces = detections.map((detection, index) => {
          const box = detection.box;

          // Debug each detection (commented out for production)
          // console.log(`Detection ${index}:`, { box: box, score: detection.score });

          // Scale coordinates back to original image size
          const scaleX = originalWidth / width;
          const scaleY = originalHeight / height;

          // Calculate face bounds in original image coordinates
          const x = box.x * scaleX;
          const y = box.y * scaleY;
          const faceWidth = box.width * scaleX;
          const faceHeight = box.height * scaleY;

          // Calculate face center
          const centerX = x + faceWidth / 2;
          const centerY = y + faceHeight / 2;

          const faceObj = {
            id: `face-${index}`,
            x: Math.max(0, Math.round(x)),
            y: Math.max(0, Math.round(y)),
            width: Math.round(faceWidth),
            height: Math.round(faceHeight),
            centerX: Math.round(centerX),
            centerY: Math.round(centerY),
            confidence: detection.score,
            originalImage: {
              width: originalWidth,
              height: originalHeight,
              scaledWidth: width,
              scaledHeight: height,
            },
          };

          // console.log(`Processed face ${index}:`, faceObj);
          return faceObj;
        });

        onProgress(`Face detection complete. Found ${faces.length} faces.`);
        resolve(faces);
      } catch (error) {
        console.error("Face detection error:", error);
        reject(error);
      }
    };

    img.onerror = () => {
      reject(new Error("Failed to load image"));
    };

    // Load the image
    const reader = new FileReader();
    reader.onload = (e) => {
      img.src = e.target.result;
    };
    reader.onerror = () => {
      reject(new Error("Failed to read image file"));
    };
    reader.readAsDataURL(imageFile);
  });
};

/**
 * Validates if a file is a supported image type
 * @param {File} file - The file to validate
 * @returns {boolean} True if supported image type
 */
export const isValidImageFile = (file) => {
  const supportedTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/gif",
    "image/webp",
  ];
  return file && supportedTypes.includes(file.type);
};

/**
 * Gets the status of face-api.js initialization
 * @returns {boolean} True if face-api.js is initialized
 */
export const isPicoInitialized = () => faceApiInitialized;

/**
 * Simple fallback face detection for demo purposes when pico.js fails
 * This creates a mock face detection in the center of the image
 * @param {File} imageFile - The uploaded image file
 * @param {Function} onProgress - Callback for progress updates
 * @returns {Promise<Array>} Promise that resolves to array of mock detected faces
 */
export const mockFaceDetection = async (imageFile, onProgress = () => {}) => {
  onProgress("Using fallback face detection...");

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      onProgress("Creating mock face detection...");

      // Create a mock face in the center of the image
      const centerX = img.width / 2;
      const centerY = img.height / 2;
      const faceSize = Math.min(img.width, img.height) * 0.3; // 30% of smaller dimension

      const mockFace = {
        id: "mock-face-1",
        x: centerX - faceSize / 2,
        y: centerY - faceSize / 2,
        width: faceSize,
        height: faceSize,
        centerX: centerX,
        centerY: centerY,
        confidence: 0.8, // Mock confidence
        originalImage: {
          width: img.width,
          height: img.height,
          scaledWidth: img.width,
          scaledHeight: img.height,
        },
      };

      onProgress("Mock face detection complete.");
      resolve([mockFace]);
    };

    img.onerror = () => {
      resolve([]);
    };

    const reader = new FileReader();
    reader.onload = (e) => {
      img.src = e.target.result;
    };
    reader.readAsDataURL(imageFile);
  });
};
