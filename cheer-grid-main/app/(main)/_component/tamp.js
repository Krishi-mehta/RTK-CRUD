// const canvasElement = canvasRef.current;
//   if (!canvasElement || !targetImage || !templateImage) return;

//   if(fabricCanvas.current){
//     fabricCanvas.current.dispose();
//     fabricCanvas.current=null;
//   }
//   // Initialize Fabric.js canvas
//   const canvas = new fabric.Canvas(canvasElement, {
//     selection: false, // Disable default selection
//   });

//   // Calculate display dimensions based on template image (max 600px width)
//   const maxWidth = 600;
//   const templateAspectRatio = templateImage.width / templateImage.height;
//   const displayWidth = Math.min(templateImage.width, maxWidth);
//   const displayHeight = displayWidth / templateAspectRatio;

//   // Set canvas size to match template dimensions
//   canvas.setWidth(displayWidth);
//   canvas.setHeight(displayHeight);

//   // Clear existing objects
//   // canvas.clear();

//   // Draw the target image as a background object
//   const targetFabricImage = new fabric.Image(targetImage, {
//     selectable: false, // The target image isn't directly editable via mouse
//     originX: 'center',
//     originY: 'center',
//   });

//   // Scale target to fit canvas while maintaining aspect ratio
//   targetFabricImage.scaleToWidth(displayWidth);
//   if (targetFabricImage.height * targetFabricImage.scaleY > displayHeight) {
//     targetFabricImage.scaleToHeight(displayHeight);
//   }

//   // Apply transformations
//   targetFabricImage.set({
//     left: displayWidth / 2 + transform.x,
//     top: displayHeight / 2 + transform.y,
//     scaleX: targetFabricImage.scaleX * transform.scale * (transform.flipX ? -1 : 1),
//     scaleY: targetFabricImage.scaleY * transform.scale * (transform.flipY ? -1 : 1),
//     angle: transform.rotation,
//   });

//   canvas.add(targetFabricImage);

//   // Draw the template image on top
//   const templateFabricImage = new fabric.Image(templateImage, {
//     left: 0,
//     top: 0,
//     selectable: false,
//     evented: false, // Prevents interaction with this layer
//     scaleX: displayWidth / templateImage.width,
//     scaleY: displayHeight / templateImage.height,
//   });

//   // Add the template to the canvas
//   canvas.add(templateFabricImage);

//   // Draw edit elements (text, emojis, images)
//   editElements.forEach((element) => {
//     let fabricObject;

//     if (element.type === "text") {
//       const textProperties = {
//         left: element.x,
//         top: element.y,
//         fill: element.color,
//         fontSize: element.fontSize,
//         fontFamily: element.fontFamily,
//         fontStyle: element.fontStyle,
//         fontWeight: element.fontWeight,
//         textAlign: element.textAlign,
//         letterSpacing: element.letterSpacing,
//         // Transformations
//         angle: element.rotation,
//         selectable: true, // Make text elements interactive
//       };

//       // Add stroke if needed
//       if (element.strokeWidth > 0) {
//         textProperties.stroke = element.strokeColor;
//         textProperties.strokeWidth = element.strokeWidth;
//       }

//       fabricObject = new fabric.Text(element.content, textProperties);

//       // Handle background and border
//       if (element.backgroundColor !== "transparent" || element.borderWidth > 0) {
//         const rect = new fabric.Rect({
//           width: fabricObject.getScaledWidth() + element.padding * 2,
//           height: fabricObject.getScaledHeight() + element.padding * 2,
//           fill: element.backgroundColor,
//           stroke: element.borderColor,
//           strokeWidth: element.borderWidth,
//           rx: element.borderRadius,
//           ry: element.borderRadius,
//           originX: 'center',
//           originY: 'center',
//           selectable: false,
//         });

//         // Group the rectangle and text
//         fabricObject = new fabric.Group([rect, fabricObject], {
//           left: element.x,
//           top: element.y,
//           angle: element.rotation,
//         });
//       }
//     } else if (element.type === "emoji") {
//       fabricObject = new fabric.Text(element.content, {
//         left: element.x,
//         top: element.y,
//         fontSize: element.fontSize,
//         fontFamily: 'Arial',
//         textAlign: 'center',
//         angle: element.rotation,
//         selectable: true,
//       });
//     } else if (element.type === "image" && element.content) {
//       fabricObject = new fabric.Image(element.content, {
//         left: element.x,
//         top: element.y,
//         width: element.width,
//         height: element.height,
//         opacity: element.opacity,
//         angle: element.rotation,
//         originX: 'center',
//         originY: 'center',
//         selectable: true,
//       });
//     }

//     if (fabricObject) {
//       fabricCanvas.add(fabricObject);
//     }
//   });

//   // Select the active element if in editing mode
//   // if (editingMode && selectedElement) {
//   //   const activeObject = fabricCanvas.getObjects().find(obj => obj.id === selectedElement);
//   //   if (activeObject) {
//   //     fabricCanvas.setActiveObject(activeObject);
//   //   }
//   // }

//   // Debugging elements (e.g., transparent area, face bounds)
//   if (transparentArea && isAligned && showBorders) {
//     const templateScaleX = displayWidth / templateImage.width;
//     const templateScaleY = displayHeight / templateImage.height;

//     // Transparent area outline
//     const transparentAreaRect = new fabric.Rect({
//       left: transparentArea.bounds.x * templateScaleX,
//       top: transparentArea.bounds.y * templateScaleY,
//       width: transparentArea.bounds.width * templateScaleX,
//       height: transparentArea.bounds.height * templateScaleY,
//       stroke: '#ff0000',
//       strokeWidth: 2,
//       strokeDashArray: [5, 5],
//       fill: '',
//       selectable: false,
//       evented: false,
//     });
//     canvas.add(transparentAreaRect);

//     // Face bounding box
//     if (faces.length > 0) {
//       const face = faces[0];
//       const targetScale = Math.min(displayWidth / targetImage.width, displayHeight / targetImage.height);
//       const canvasCenterX = displayWidth / 2;
//       const canvasCenterY = displayHeight / 2;

//       // ... (The complex face transformation logic remains largely the same)
//       const faceDisplayCenterX_beforeTransform = face.centerX * targetScale;
//       const faceDisplayCenterY_beforeTransform = face.centerY * targetScale;
//       const faceDisplayWidth_beforeTransform = face.width * targetScale;
//       const faceDisplayHeight_beforeTransform = face.height * targetScale;
//       const offsetX = faceDisplayCenterX_beforeTransform - canvasCenterX;
//       const offsetY = faceDisplayCenterY_beforeTransform - canvasCenterY;
//       let transformedOffsetX = offsetX * transform.scale;
//       let transformedOffsetY = offsetY * transform.scale;
//       if (transform.flipX) transformedOffsetX = -transformedOffsetX;
//       if (transform.flipY) transformedOffsetY = -transformedOffsetY;
//       const finalFaceCenterX = canvasCenterX + transformedOffsetX + transform.x;
//       const finalFaceCenterY = canvasCenterY + transformedOffsetY + transform.y;
//       const finalFaceWidth = faceDisplayWidth_beforeTransform * transform.scale;
//       const finalFaceHeight = faceDisplayHeight_beforeTransform * transform.scale;
//       // ...

//       const faceRect = new fabric.Rect({
//         left: finalFaceCenterX - finalFaceWidth / 2,
//         top: finalFaceCenterY - finalFaceHeight / 2,
//         width: finalFaceWidth,
//         height: finalFaceHeight,
//         stroke: '#00ff00',
//         strokeWidth: 2,
//         strokeDashArray: [3, 3],
//         fill: '',
//         selectable: false,
//         evented: false,
//       });
//       canvas.add(faceRect);

//       const faceCircle = new fabric.Circle({
//         left: finalFaceCenterX,
//         top: finalFaceCenterY,
//         radius: Math.max(finalFaceWidth, finalFaceHeight) / 2,
//         stroke: '#00ff00',
//         strokeWidth: 2,
//         fill: '',
//         originX: 'center',
//         originY: 'center',
//         selectable: false,
//         evented: false,
//       });
//       canvas.add(faceCircle);

//       const faceCenterPoint = new fabric.Circle({
//         left: finalFaceCenterX,
//         top: finalFaceCenterY,
//         radius: 3,
//         fill: '#00ff00',
//         originX: 'center',
//         originY: 'center',
//         selectable: false,
//         evented: false,
//       });
//       canvas.add(faceCenterPoint);
//     }
//   }

//   // Render the canvas
// canvas.renderAll();
//   fabricCanvas.current=canvas;


const renderCanvas = useCallback(() => {
  const canvasElement = canvasRef.current;
  if (!canvasElement || !targetImage || !templateImage || !fabricCanvas) return;

  // Clear the fabric canvas
  if(fabricCanvas.current){
    fabricCanvas.current.dispose();
    fabricCanvas.current=null;
  }
  // Initialize Fabric.js canvas
    const canvas = new fabric.Canvas(canvasElement, {
      selection: false, // Disable default selection
    });

  // Calculate display dimensions based on template image (max 600px width)
  const maxWidth = 600;
  const templateAspectRatio = templateImage.width / templateImage.height;

  let displayWidth = Math.min(templateImage.width, maxWidth);
  let displayHeight = displayWidth / templateAspectRatio;

  // Set canvas size
   canvas.setWidth(displayWidth);
  canvas.setHeight(displayHeight);

  // Calculate target image display dimensions while preserving aspect ratio
  const targetAspectRatio = targetImage.width / targetImage.height;
  let targetDisplayWidth, targetDisplayHeight;

  // Scale target to fit canvas while maintaining aspect ratio
  const scaleX = displayWidth / targetImage.width;
  const scaleY = displayHeight / targetImage.height;
  const targetScale = Math.min(scaleX, scaleY);

  targetDisplayWidth = targetImage.width * targetScale;
  targetDisplayHeight = targetImage.height * targetScale;

  // Create target image object using Fabric.js 6.7.0 syntax
  fabric.FabricImage.fromURL(targetImage.src).then((targetImageObj) => {
    // Set image dimensions and position
    targetImageObj.set({
      left: displayWidth / 2 + transform.x,
      top: displayHeight / 2 + transform.y,
      width: targetDisplayWidth,
      height: targetDisplayHeight,
      scaleX: transform.scale * (transform.flipX ? -1 : 1),
      scaleY: transform.scale * (transform.flipY ? -1 : 1),
      angle: transform.rotation,
      originX: 'center',
      originY: 'center',
      selectable: false
    });

    // Add target image to canvas
    canvas.add(targetImageObj);

    // Create template image object
    fabric.FabricImage.fromURL(templateImage.src).then((templateImageObj) => {
      // Set template image dimensions to match canvas
      templateImageObj.set({
        left: 0,
        top: 0,
        width: displayWidth,
        height: displayHeight,
        scaleX: 1,
        scaleY: 1,
        originX: 'left',
        originY: 'top',
        selectable: false
      });

      // Add template image on top (higher z-index)
      canvas.add(templateImageObj);

      // Draw debug elements if enabled
      if (transparentArea && isAligned && showBorders) {
        const templateScaleX = displayWidth / templateImage.width;
        const templateScaleY = displayHeight / templateImage.height;

        // Create transparent area outline rectangle
        const transparentAreaRect = new fabric.Rect({
          left: transparentArea.bounds.x * templateScaleX,
          top: transparentArea.bounds.y * templateScaleY,
          width: transparentArea.bounds.width * templateScaleX,
          height: transparentArea.bounds.height * templateScaleY,
          fill: 'transparent',
          stroke: '#ff0000',
          strokeWidth: 2,
          strokeDashArray: [5, 5],
          selectable: false
        });

        fabricCanvas.add(transparentAreaRect);

        // Draw face bounding elements if faces exist
        if (faces.length > 0 && showBorders) {
          const face = faces[0];

          // Calculate target image scale (preserving aspect ratio)
          const targetScaleX = displayWidth / targetImage.width;
          const targetScaleY = displayHeight / targetImage.height;
          const targetScale = Math.min(targetScaleX, targetScaleY);

          // Face coordinates in original image space
          const faceOriginalCenterX = face.centerX;
          const faceOriginalCenterY = face.centerY;
          const faceOriginalWidth = face.width;
          const faceOriginalHeight = face.height;

          // Convert face center from original image space to display space (before transform)
          const faceDisplayCenterX_beforeTransform = faceOriginalCenterX * targetScale;
          const faceDisplayCenterY_beforeTransform = faceOriginalCenterY * targetScale;

          // Convert face size from original image space to display space
          const faceDisplayWidth_beforeTransform = faceOriginalWidth * targetScale;
          const faceDisplayHeight_beforeTransform = faceOriginalHeight * targetScale;

          // Apply the current transform to get final position
          const canvasCenterX = displayWidth / 2;
          const canvasCenterY = displayHeight / 2;

          // Calculate offset from canvas center to face center (before transform)
          const offsetX = faceDisplayCenterX_beforeTransform - canvasCenterX;
          const offsetY = faceDisplayCenterY_beforeTransform - canvasCenterY;

          // Apply transform: scale, rotation, flip, and translation
          let transformedOffsetX = offsetX * transform.scale;
          let transformedOffsetY = offsetY * transform.scale;

          // Apply flip
          if (transform.flipX) transformedOffsetX = -transformedOffsetX;
          if (transform.flipY) transformedOffsetY = -transformedOffsetY;

          // Final face center position
          const finalFaceCenterX = canvasCenterX + transformedOffsetX + transform.x;
          const finalFaceCenterY = canvasCenterY + transformedOffsetY + transform.y;

          // Final face dimensions (scaled)
          const finalFaceWidth = faceDisplayWidth_beforeTransform * transform.scale;
          const finalFaceHeight = faceDisplayHeight_beforeTransform * transform.scale;

          // Create face bounding rectangle
          const faceRect = new fabric.Rect({
            left: finalFaceCenterX - finalFaceWidth / 2,
            top: finalFaceCenterY - finalFaceHeight / 2,
            width: finalFaceWidth,
            height: finalFaceHeight,
            fill: 'transparent',
            stroke: '#00ff00',
            strokeWidth: 2,
            strokeDashArray: [3, 3],
            selectable: false
          });

          fabricCanvas.add(faceRect);

          // Create face bounding circle
          const faceRadius = Math.max(finalFaceWidth, finalFaceHeight) / 2;
          const faceCircle = new fabric.Circle({
            left: finalFaceCenterX - faceRadius,
            top: finalFaceCenterY - faceRadius,
            radius: faceRadius,
            fill: 'transparent',
            stroke: '#00ff00',
            strokeWidth: 2,
            strokeDashArray: [3, 3],
            selectable: false
          });

          canvas.add(faceCircle);

          // Create center point
          const centerPoint = new fabric.Circle({
            left: finalFaceCenterX - 3,
            top: finalFaceCenterY - 3,
            radius: 3,
            fill: '#00ff00',
            selectable: false
          });

          canvas.add(centerPoint);

          // Debug logging
          console.log("Face marking debug:", {
            original: {
              centerX: faceOriginalCenterX,
              centerY: faceOriginalCenterY,
              width: faceOriginalWidth,
              height: faceOriginalHeight,
            },
            displayBeforeTransform: {
              centerX: faceDisplayCenterX_beforeTransform,
              centerY: faceDisplayCenterY_beforeTransform,
              width: faceDisplayWidth_beforeTransform,
              height: faceDisplayHeight_beforeTransform,
            },
            transform: transform,
            final: {
              centerX: finalFaceCenterX,
              centerY: finalFaceCenterY,
              width: finalFaceWidth,
              height: finalFaceHeight,
            },
          });
        }
      }

      // Render the canvas
      canvas.renderAll();
    fabricCanvas.current = canvas;
    });
  });

}, [
  targetImage,
  templateImage,
  transform,
  transparentArea,
  isAligned,
  faces,
  showBorders,
  fabricCanvas
]);