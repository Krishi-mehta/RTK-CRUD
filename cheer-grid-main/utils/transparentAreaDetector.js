/**
 * Detects transparent areas in a PNG image using Canvas API
 * @param {File} imageFile - PNG image file
 * @returns {Promise<Object>} - Largest transparent area with bounds and center
 */
export const detectTransparentArea = async (imageFile) => {
  return new Promise((resolve, reject) => {
    const img = new Image();

    img.onload = () => {
      try {
        // Create canvas to read pixel data
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        canvas.width = img.width;
        canvas.height = img.height;

        // Draw image to canvas
        ctx.drawImage(img, 0, 0);

        // Get image data
        const imageData = ctx.getImageData(0, 0, img.width, img.height);
        const { width, height, data } = imageData;

        // Create a 2D array to track transparent pixels
        const transparentMap = Array(height)
          .fill()
          .map(() => Array(width).fill(false));

        // Mark transparent pixels (alpha < 128)
        for (let y = 0; y < height; y++) {
          for (let x = 0; x < width; x++) {
            const idx = (width * y + x) * 4; // RGBA format (4 bytes per pixel)
            const alpha = data[idx + 3];
            transparentMap[y][x] = alpha < 128; // Consider semi-transparent as transparent
          }
        }

        // Find connected transparent regions using flood fill
        const visited = Array(height)
          .fill()
          .map(() => Array(width).fill(false));
        const regions = [];

        for (let y = 0; y < height; y++) {
          for (let x = 0; x < width; x++) {
            if (transparentMap[y][x] && !visited[y][x]) {
              const region = floodFill(
                transparentMap,
                visited,
                x,
                y,
                width,
                height
              );
              if (region.pixels.length > 100) {
                // Minimum area threshold
                regions.push(region);
              }
            }
          }
        }

        if (regions.length === 0) {
          reject(
            new Error(
              "No significant transparent areas found in template image"
            )
          );
          return;
        }

        // Find the largest region
        const largestRegion = regions.reduce((largest, current) =>
          current.pixels.length > largest.pixels.length ? current : largest
        );

        // Calculate bounding box and center
        const bounds = calculateBounds(largestRegion.pixels);
        const center = {
          x: bounds.x + bounds.width / 2,
          y: bounds.y + bounds.height / 2,
        };

        resolve({
          bounds,
          center,
          area: largestRegion.pixels.length,
          imageWidth: width,
          imageHeight: height,
          pixels: largestRegion.pixels,
        });
      } catch (error) {
        reject(new Error(`Failed to process PNG: ${error.message}`));
      }
    };

    img.onerror = () => {
      reject(new Error("Failed to load image file"));
    };

    // Load image from file
    img.src = URL.createObjectURL(imageFile);
  });
};

/**
 * Flood fill algorithm to find connected transparent regions
 */
const floodFill = (transparentMap, visited, startX, startY, width, height) => {
  const pixels = [];
  const stack = [{ x: startX, y: startY }];

  while (stack.length > 0) {
    const { x, y } = stack.pop();

    if (x < 0 || x >= width || y < 0 || y >= height) continue;
    if (visited[y][x] || !transparentMap[y][x]) continue;

    visited[y][x] = true;
    pixels.push({ x, y });

    // Add neighboring pixels
    stack.push(
      { x: x + 1, y },
      { x: x - 1, y },
      { x, y: y + 1 },
      { x, y: y - 1 }
    );
  }

  return { pixels };
};

/**
 * Calculate bounding box from a list of pixels
 */
const calculateBounds = (pixels) => {
  if (pixels.length === 0) {
    return { x: 0, y: 0, width: 0, height: 0 };
  }

  let minX = pixels[0].x;
  let maxX = pixels[0].x;
  let minY = pixels[0].y;
  let maxY = pixels[0].y;

  for (const pixel of pixels) {
    minX = Math.min(minX, pixel.x);
    maxX = Math.max(maxX, pixel.x);
    minY = Math.min(minY, pixel.y);
    maxY = Math.max(maxY, pixel.y);
  }

  return {
    x: minX,
    y: minY,
    width: maxX - minX + 1,
    height: maxY - minY + 1,
  };
};

/**
 * Validates if a file is a PNG image
 */
export const validatePNGFile = (file) => {
  if (!file) {
    throw new Error("No file provided");
  }

  if (!file.type.includes("png")) {
    throw new Error("Template must be a PNG image with transparency");
  }

  return true;
};
