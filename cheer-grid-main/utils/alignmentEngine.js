/**
 * Alignment Engine - Handles precise alignment of detected faces within geometric shapes
 */

/**
 * Calculates the optimal scaling factor to fit a face within a shape
 * @param {Object} face - Face detection object with width/height
 * @param {Object} shape - Shape configuration with width/height
 * @param {number} padding - Padding factor (0-1) to leave space around face
 * @returns {number} Optimal scale factor
 */
export const calculateOptimalScale = (face, shape, padding = 0.1) => {
  if (!face || !shape) {
    throw new Error("Face and shape objects are required");
  }

  // Calculate available space (accounting for padding)
  const availableWidth = shape.width * (1 - padding * 2);
  const availableHeight = shape.height * (1 - padding * 2);

  // Calculate scale factors for both dimensions
  const scaleX = availableWidth / face.width;
  const scaleY = availableHeight / face.height;

  // Use the smaller scale to ensure face fits within shape
  return Math.min(scaleX, scaleY, 1); // Don't scale up beyond original size
};

/**
 * Calculates the position offset to center a face within a shape
 * @param {Object} face - Face detection object
 * @param {Object} shape - Shape configuration
 * @param {number} scale - Scale factor to apply
 * @returns {Object} Offset coordinates {x, y}
 */
export const calculateCenterOffset = (face, shape, scale) => {
  const scaledFaceWidth = face.width * scale;
  const scaledFaceHeight = face.height * scale;

  const offsetX = (shape.width - scaledFaceWidth) / 2;
  const offsetY = (shape.height - scaledFaceHeight) / 2;

  return {
    x: Math.round(offsetX),
    y: Math.round(offsetY),
  };
};

/**
 * Creates alignment configuration for positioning a face within a shape
 * @param {Object} face - Detected face object
 * @param {Object} shape - Target shape configuration
 * @param {Object} options - Alignment options
 * @returns {Object} Complete alignment configuration
 */
export const createAlignmentConfig = (face, shape, options = {}) => {
  const {
    padding = 0.1,
    maintainAspectRatio = true,
    centerAlignment = true,
  } = options;

  // Calculate optimal scaling and reduce by 10% for better visual appearance
  const baseScale = calculateOptimalScale(face, shape, padding);
  const scale = baseScale * 0.9; // Scale down by 10%

  // Calculate positioning
  const offset = centerAlignment
    ? calculateCenterOffset(face, shape, scale)
    : { x: 0, y: 0 };

  // Calculate final dimensions
  const finalWidth = Math.round(face.width * scale);
  const finalHeight = Math.round(face.height * scale);

  return {
    face: {
      id: face.id,
      originalWidth: face.width,
      originalHeight: face.height,
      x: face.x,
      y: face.y,
      centerX: face.centerX,
      centerY: face.centerY,
    },
    shape: {
      id: shape.id,
      type: shape.type,
      width: shape.width,
      height: shape.height,
    },
    transform: {
      scale,
      offsetX: offset.x,
      offsetY: offset.y,
      finalWidth,
      finalHeight,
    },
    options: {
      padding,
      maintainAspectRatio,
      centerAlignment,
    },
  };
};

/**
 * Applies alignment to a face image element within a shape container
 * @param {HTMLElement} faceElement - The face image element
 * @param {Object} alignmentConfig - Alignment configuration
 * @returns {Object} Applied transformation details
 */
export const applyAlignment = (faceElement, alignmentConfig) => {
  if (!faceElement || !alignmentConfig) {
    throw new Error("Face element and alignment config are required");
  }

  const { transform } = alignmentConfig;

  // Apply CSS transformations
  faceElement.style.cssText = `
    position: absolute;
    left: ${transform.offsetX}px;
    top: ${transform.offsetY}px;
    width: ${transform.finalWidth}px;
    height: ${transform.finalHeight}px;
    object-fit: cover;
    z-index: 5;
    border-radius: inherit;
  `;

  return {
    applied: true,
    transform: transform,
    timestamp: Date.now(),
  };
};

/**
 * Creates a face image element from uploaded file and face detection
 * @param {File} imageFile - Original uploaded image file
 * @param {Object} face - Face detection object
 * @returns {Promise<HTMLElement>} Promise resolving to face image element
 */
export const createFaceImageElement = async (imageFile, face) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        // Create canvas to extract face region
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        // Set canvas size to face dimensions
        canvas.width = face.width;
        canvas.height = face.height;

        // Draw the face region from the original image
        ctx.drawImage(
          img,
          face.x,
          face.y,
          face.width,
          face.height, // source rectangle
          0,
          0,
          face.width,
          face.height // destination rectangle
        );

        // Create image element from canvas
        const faceImg = document.createElement("img");
        faceImg.src = canvas.toDataURL();
        faceImg.alt = `Detected face ${face.id}`;
        faceImg.className = "aligned-face";

        resolve(faceImg);
      } catch (error) {
        reject(error);
      }
    };

    img.onerror = () => {
      reject(new Error("Failed to load image for face extraction"));
    };

    // Load the original image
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
 * Validates alignment configuration
 * @param {Object} config - Alignment configuration to validate
 * @returns {boolean} True if valid configuration
 */
export const validateAlignmentConfig = (config) => {
  return (
    config &&
    config.face &&
    config.shape &&
    config.transform &&
    typeof config.transform.scale === "number" &&
    typeof config.transform.offsetX === "number" &&
    typeof config.transform.offsetY === "number"
  );
};

/**
 * Removes aligned face from a shape container
 * @param {HTMLElement} shapeContainer - Shape container element
 * @returns {boolean} True if face was removed
 */
export const removeAlignedFace = (shapeContainer) => {
  const alignedFace = shapeContainer.querySelector(".aligned-face");
  if (alignedFace) {
    alignedFace.remove();
    return true;
  }
  return false;
};
