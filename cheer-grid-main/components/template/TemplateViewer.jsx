"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { detectFaces, initializePico } from "@/utils/faceDetector";
import { detectTransparentArea, validatePNGFile } from "@/utils/transparentAreaDetector";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import * as fabric from "fabric";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AddTextToCanvas, exportAsPng } from "@/utils/fabriceutils";
import { 
  Download, 
  Loader2, 
  TypeOutline, 
  Star, 
  ArrowLeft, 
  ChevronLeft, 
  ChevronRight,
  ImageIcon
} from "lucide-react";
import { Separator } from "@/components/ui/separator";

const TemplateViewer = ({ 
  selectedTemplate, 
  currentIndex, 
  totalTemplates,
  onPrevious, 
  onNext, 
  onBack,
  canGoPrevious,
  canGoNext 
}) => {
  // State variables
  const fabricCanvas = useRef(null);
  const [templateFile, setTemplateFile] = useState(null);
  const [targetFile, setTargetFile] = useState(null);
  const [templateImage, setTemplateImage] = useState(null);
  const [targetImage, setTargetImage] = useState(null);
  const [faces, setFaces] = useState([]);
  const [transparentArea, setTransparentArea] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAligned, setIsAligned] = useState(false);
  const [faceDetectorReady, setFaceDetectorReady] = useState(false);

  const [transform, setTransform] = useState({
    x: 0,
    y: 0,
    scale: 1,
    rotation: 0,
    flipX: false,
    flipY: false,
  });
  
  const canvasRef = useRef(null);
  const autoAlignButtonRef = useRef(null);

  // Initialize canvas once and keep it stable
  const initializeCanvas = useCallback(() => {
    if (canvasRef.current && !fabricCanvas.current) {
      try {
        fabricCanvas.current = new fabric.Canvas(canvasRef.current, {
          selection: false,
          backgroundColor: '#ffffff'
        });
        console.log('Fabric canvas initialized successfully');
      } catch (error) {
        console.error('Failed to initialize fabric canvas:', error);
      }
    }
  }, []);

  // Initialize canvas once on component mount
  useEffect(() => {
    initializeCanvas();
    
    // Cleanup on unmount
    return () => {
      if (fabricCanvas.current) {
        fabricCanvas.current.dispose();
        fabricCanvas.current = null;
      }
    };
  }, [initializeCanvas]);

  // Auto-load template when selectedTemplate changes
  useEffect(() => {
    if (selectedTemplate?.image) {
      console.log('Auto-loading selected template:', selectedTemplate.name);
      // Reset states
      setTargetFile(null);
      setTargetImage(null);
      setFaces([]);
      setTransparentArea(null);
      setIsAligned(false);
      setTransform({
        x: 0,
        y: 0,
        scale: 1,
        rotation: 0,
        flipX: false,
        flipY: false,
      });
      
      loadTemplateFromUrl(selectedTemplate.image, selectedTemplate.name);
    }
  }, [selectedTemplate]);

  // Function to load template from URL
  const loadTemplateFromUrl = useCallback(async (imageUrl, templateName = 'Selected Template') => {
    try {
      setIsProcessing(true);
      console.log('Loading template image from:', imageUrl);
      
      const img = new Image();
      img.crossOrigin = "anonymous";
      
      img.onload = async () => {
        console.log('Template image loaded successfully', img.width, 'x', img.height);
        setTemplateImage(img);
        
        // Convert to blob for transparent area detection
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        
        canvas.toBlob(async (blob) => {
          if (blob) {
            const file = new File([blob], `${templateName}.png`, { type: 'image/png' });
            setTemplateFile(file);
            
            try {
              const transparentAreaData = await detectTransparentArea(file);
              console.log("transparentAreaData", transparentAreaData);
              setTransparentArea(transparentAreaData);
              console.log(
                `Found transparent area: ${transparentAreaData.bounds.width}x${transparentAreaData.bounds.height} at (${transparentAreaData.bounds.x}, ${transparentAreaData.bounds.y})`
              );
              toast.success('Template loaded successfully! Upload your photo to start editing.');
            } catch (error) {
              console.log(`Transparent area detection failed: ${error.message}`);
              toast.success('Template loaded! You can now upload your photo.');
            }
          }
        }, 'image/png');
        
        setIsProcessing(false);
      };
      
      img.onerror = (error) => {
        console.error("Failed to load template image from URL:", error);
        toast.error("Failed to load selected template");
        setIsProcessing(false);
      };
      
      img.src = imageUrl;
    } catch (error) {
      console.log(`Template loading failed: ${error.message}`);
      toast.error("Failed to load template");
      setIsProcessing(false);
    }
  }, []);

  // Initialize face detector
  useEffect(() => {
    const initializeFaceDetector = async () => {
      if (typeof window !== 'undefined') {
        try {
          console.log("Initializing face detection system...");
          await initializePico();
          setFaceDetectorReady(true);
          console.log("Face detection system ready");
          toast.success("Face detection ready!");
        } catch (error) {
          console.log(`Failed to initialize face detector: ${error.message}`);
          setFaceDetectorReady(false);
          toast.error("Face detection initialization failed");
        }
      }
    };
    initializeFaceDetector();
  }, []);

  // FIXED: Use your original working render functions (using new fabric.Image instead of fromURL)
  const renderTemplateOnly = useCallback(() => {
    const canvasElement = canvasRef.current;
    if (!canvasElement || !templateImage) return;
    
    // Dispose existing canvas
    if (fabricCanvas.current) {
      fabricCanvas.current.dispose();
      fabricCanvas.current = null;
    }

    // Create new canvas with proper sizing
    const canvas = new fabric.Canvas(canvasElement, {
      backgroundColor: 'white'
    });
    
    // Calculate proper canvas dimensions
    const maxWidth = 600;
    const maxHeight = 500;
    
    let displayWidth, displayHeight;
    const aspectRatio = templateImage.width / templateImage.height;
    
    if (templateImage.width > templateImage.height) {
      displayWidth = Math.min(templateImage.width, maxWidth);
      displayHeight = displayWidth / aspectRatio;
      if (displayHeight > maxHeight) {
        displayHeight = maxHeight;
        displayWidth = displayHeight * aspectRatio;
      }
    } else {
      displayHeight = Math.min(templateImage.height, maxHeight);
      displayWidth = displayHeight * aspectRatio;
      if (displayWidth > maxWidth) {
        displayWidth = maxWidth;
        displayHeight = displayWidth / aspectRatio;
      }
    }

    // Set canvas dimensions
    canvas.setWidth(displayWidth);
    canvas.setHeight(displayHeight);
    
    // Calculate scale factor
    const scaleFactor = displayWidth / templateImage.width;
    
    // Create and add template image using your original working method
    const fabricImage = new fabric.Image(templateImage, {
      left: 0,
      top: 0,
      scaleX: scaleFactor,
      scaleY: scaleFactor,
      selectable: false,
      evented: false,
    });

    canvas.add(fabricImage);
    fabricCanvas.current = canvas;
    canvas.renderAll();
    
    console.log(`Template rendered: ${displayWidth}x${displayHeight}, scale: ${scaleFactor}`);
    toast.success(`${selectedTemplate?.name || 'Template'} loaded on canvas!`);
  }, [templateImage, selectedTemplate]);

  const renderCanvas = useCallback(() => {
    const canvasElement = canvasRef.current;
    if (!canvasElement || !targetImage || !templateImage) return;

    // Dispose existing canvas
    if (fabricCanvas.current) {
      fabricCanvas.current.dispose();
      fabricCanvas.current = null;
    }

    const canvas = new fabric.Canvas(canvasElement, {
      selection: false,
      backgroundColor: 'white'
    });

    // Calculate proper canvas dimensions
    const maxWidth = 600;
    const maxHeight = 500;
    
    let displayWidth, displayHeight;
    const aspectRatio = templateImage.width / templateImage.height;
    
    if (templateImage.width > templateImage.height) {
      displayWidth = Math.min(templateImage.width, maxWidth);
      displayHeight = displayWidth / aspectRatio;
      if (displayHeight > maxHeight) {
        displayHeight = maxHeight;
        displayWidth = displayHeight * aspectRatio;
      }
    } else {
      displayHeight = Math.min(templateImage.height, maxHeight);
      displayWidth = displayHeight * aspectRatio;
      if (displayWidth > maxWidth) {
        displayWidth = maxWidth;
        displayHeight = displayWidth / aspectRatio;
      }
    }

    canvas.setWidth(displayWidth);
    canvas.setHeight(displayHeight);

    // Target image (your original working method)
    const targetFabricImage = new fabric.Image(targetImage, {
      selectable: false,
      originX: "center",
      originY: "center",
    });

    targetFabricImage.scaleToWidth(displayWidth);
    if (targetFabricImage.height * targetFabricImage.scaleY > displayHeight) {
      targetFabricImage.scaleToHeight(displayHeight);
    }

    targetFabricImage.set({
      left: displayWidth / 2 + transform.x,
      top: displayHeight / 2 + transform.y,
      scaleX: targetFabricImage.scaleX * transform.scale * (transform.flipX ? -1 : 1),
      scaleY: targetFabricImage.scaleY * transform.scale * (transform.flipY ? -1 : 1),
      angle: transform.rotation,
    });

    canvas.add(targetFabricImage);

    // Template image (on top) - your original working method
    const templateFabricImage = new fabric.Image(templateImage, {
      left: 0,
      top: 0,
      selectable: false,
      evented: false,
      scaleX: displayWidth / templateImage.width,
      scaleY: displayHeight / templateImage.height,
    });

    canvas.add(templateFabricImage);
    canvas.renderAll();
    fabricCanvas.current = canvas;
    
    console.log(`Full canvas rendered: ${displayWidth}x${displayHeight}`);
  }, [targetImage, templateImage, transform]);

  // Canvas rendering effects - your original working approach
  useEffect(() => {
    try {
      if (targetImage && templateImage) {
        console.log("Rendering canvas with target and template images...");
        renderCanvas();
      } else if (templateImage && !targetImage) {
        console.log("Rendering template only...");
        renderTemplateOnly();
      }
    } catch (error) {
      console.error("Canvas rendering error:", error);
    }
  }, [targetImage, templateImage, transform, renderCanvas, renderTemplateOnly]);

  // Target file upload handler
  const handleTargetFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (!faceDetectorReady) {
      toast.warning("Face detection system is still initializing. Please wait...");
      return;
    }

    try {
      setTargetFile(file);
      setIsProcessing(true);
      
      const img = new Image();
      img.onload = async () => {
        setTargetImage(img);
        console.log("Target image loaded successfully");
        toast.success("Photo uploaded successfully!");

        try {
          console.log("Detecting faces in target image...");
          const detectedFaces = await detectFaces(file, (progress) => {
            console.log(progress);
          });
          
          console.log("detectedFaces", detectedFaces);
          setFaces(detectedFaces);
          
          if (detectedFaces.length > 0) {
            console.log(`Detected ${detectedFaces.length} face(s)`);
            toast.success(`Found ${detectedFaces.length} face(s) in your photo!`);
            
            if (templateImage && transparentArea) {
              setTimeout(() => {
                if (autoAlignButtonRef.current) {
                  console.log("Auto-clicking align button...");
                  autoAlignButtonRef.current.click();
                }
              }, 500);
            }
          } else {
            console.log("No faces detected in target image");
            toast.warning("No faces detected. You can still position manually.");
          }
        } catch (faceError) {
          console.error("Face detection failed:", faceError);
          toast.error("Face detection failed, but you can still position manually");
        }
        
        setIsProcessing(false);
      };

      img.onerror = () => {
        toast.error("Failed to load target image");
        setIsProcessing(false);
      };

      img.src = URL.createObjectURL(file);
    } catch (error) {
      console.log(`Target upload failed: ${error.message}`);
      toast.error("Failed to process target image");
      setIsProcessing(false);
    }
  };

  // Auto-align function
  const handleAutoAlign = useCallback(() => {
    if (!faces.length || !transparentArea || !targetImage || !templateImage) {
      toast.error("Missing required data for alignment");
      return;
    }
    
    const face = faces[0];
    const canvas = fabricCanvas.current;

    if (!canvas) {
      toast.error("Canvas not ready");
      return;
    }
    
    setIsProcessing(true);
    
    console.log("Starting face alignment...");
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    
    const targetScaleX = canvasWidth / targetImage.width;
    const targetScaleY = canvasHeight / targetImage.height;
    const targetScale = Math.min(targetScaleX, targetScaleY);

    const templateScale = Math.min(
      canvasWidth / templateImage.width,
      canvasHeight / templateImage.height
    );

    const faceCanvasWidth = face.width * targetScale;
    const faceCanvasHeight = face.height * targetScale;
    const transparentCanvasWidth = transparentArea.bounds.width * templateScale;
    const transparentCanvasHeight = transparentArea.bounds.height * templateScale;

    const marginPercent = 0.1;
    const usablePercent = 1 - marginPercent * 2;
    const availableWidth = transparentCanvasWidth * usablePercent;
    const availableHeight = transparentCanvasHeight * usablePercent;

    const scaleToFitX = availableWidth / faceCanvasWidth;
    const scaleToFitY = availableHeight / faceCanvasHeight;
    const scaleToFit = Math.min(scaleToFitX, scaleToFitY);
    const baseScale = Math.min(Math.max(scaleToFit, 0.1), 5.0);
    const reductionFactor = 0.75;
    const finalScale = baseScale * reductionFactor;

    // Calculate transform
    const faceCenterCanvasX = face.centerX * targetScale;
    const faceCenterCanvasY = face.centerY * targetScale;
    const transparentCenterImageX = transparentArea.bounds.x + transparentArea.bounds.width / 2;
    const transparentCenterImageY = transparentArea.bounds.y + transparentArea.bounds.height / 2;
    const transparentCenterCanvasX = transparentCenterImageX * templateScale;
    const transparentCenterCanvasY = transparentCenterImageY * templateScale;

    const transformX = transparentCenterCanvasX - faceCenterCanvasX;
    const transformY = transparentCenterCanvasY - faceCenterCanvasY;

    setTransform({
      x: transformX,
      y: transformY,
      scale: finalScale,
      rotation: 0,
      flipX: false,
      flipY: false,
    });

    setIsAligned(true);
    toast.success("Face aligned successfully!");
    setIsProcessing(false);
    
    setTimeout(() => {
      if (canvasRef.current) {
        canvasRef.current.focus();
      }
    }, 100);
  }, [faces, transparentArea, targetImage, templateImage]);

  const addText = async () => {
    if (!fabricCanvas.current) {
      toast.error("Canvas not ready. Please wait for template to load.");
      return;
    }
    try {
      await AddTextToCanvas(fabricCanvas.current, "Add Text");
      toast.success("Text added successfully!");
    } catch (error) {
      console.error("Failed to add text:", error);
      toast.error("Failed to add text");
    }
  };
  
  const downloadCanvas = () => {
    if (!fabricCanvas.current) {
      toast.error("Please upload template and target image first");
      return;
    }
    try {
      exportAsPng(fabricCanvas.current, `${selectedTemplate?.name || 'template'}.png`);
      toast.success("Template downloaded successfully!");
    } catch (error) {
      console.error("Download failed:", error);
      toast.error("Failed to download template");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Header */}
      <div className="bg-white border-b px-4 py-3">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              onClick={onBack}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Templates
            </Button>
            
            {totalTemplates > 1 && (
              <div className="flex items-center gap-2 bg-purple-50 p-2 rounded-lg border">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onPrevious}
                  disabled={!canGoPrevious}
                  className="p-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                
                <span className="text-sm text-gray-600 px-3 font-medium">
                  {currentIndex + 1} of {totalTemplates}
                </span>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onNext}
                  disabled={!canGoNext}
                  className="p-2"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
          
          {selectedTemplate && (
            <div className="text-center">
              <h1 className="text-lg font-semibold">{selectedTemplate.name}</h1>
              <p className="text-sm text-gray-500">{selectedTemplate.category} template</p>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 md:grid-cols-12">
        {/* Sidebar */}
        <div className="grid col-span-1 md:col-span-3 border-r">
          <div className="flex flex-col gap-2 p-4 top-0 left-0">
            
            {/* Current Template Display */}
            {selectedTemplate && (
              <div className="mb-4 p-3 bg-purple-50 rounded-lg border border-purple-200">
                <h3 className="font-semibold text-purple-800 mb-2 flex items-center gap-2">
                  <span>Current Template</span>
                  {selectedTemplate.premium && (
                    <Badge className="bg-yellow-500 text-black text-xs">
                      <Star className="w-3 h-3 mr-1" />
                      Pro
                    </Badge>
                  )}
                </h3>
                <p className="text-sm text-purple-600 font-medium">{selectedTemplate.name}</p>
                <img 
                  src={selectedTemplate.image} 
                  alt={selectedTemplate.name}
                  className="w-full h-20 object-cover rounded border mt-2"
                />
                <div className="mt-2 text-xs text-purple-600 bg-purple-100 p-2 rounded">
                  <ImageIcon className="w-3 h-3 inline mr-1" />
                  Template {currentIndex + 1} of {totalTemplates} loaded automatically!
                </div>
              </div>
            )}
            
            <div>
              <Label>Upload Your Photo</Label>
              <Input type="file" onChange={handleTargetFileUpload} accept="image/*" />
              <p className="text-xs text-gray-500 mt-1">
                Upload the photo you want to place in the template
              </p>
            </div>
            
            {/* Action Buttons */}
            {templateFile && targetFile && faces.length > 0 && transparentArea && (
              <div className="flex flex-col gap-2">
                <Button
                  ref={autoAlignButtonRef}
                  onClick={handleAutoAlign}
                  disabled={isProcessing}
                  className="cursor-pointer"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    "🎯 Auto Align Face"
                  )}
                </Button>
              </div>
            )}
            
            {fabricCanvas.current && (
              <div className="flex flex-col gap-2">
                <Button className="cursor-pointer" onClick={addText}>
                  <TypeOutline className="w-4 h-4 mr-2" />
                  Add Text
                </Button>
                <Button className="cursor-pointer" onClick={downloadCanvas}>
                  <Download className="w-4 h-4 mr-2" />
                  Download Template
                </Button>
              </div>
            )}
            
            {/* Template Preview */}
            {templateFile && templateImage && (
              <>
                <Separator />
                <div className="flex flex-col justify-start">
                  <h4 className="font-medium mb-2">Template Preview</h4>
                  <img 
                    src={templateImage.src} 
                    alt="Template preview"
                    className="w-full h-auto rounded border"
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Canvas Area */}
        <div className="col-span-1 md:col-span-9 p-4">
          {!templateFile && !selectedTemplate && (
            <div className="flex items-center justify-center h-96">
              <h1 className="text-center text-3xl text-gray-500">
                Choose a template to get started
              </h1>
            </div>
          )}
          
          {isProcessing && (
            <div className="flex items-center justify-center h-96">
              <div className="text-center">
                <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-purple-600" />
                <p className="text-lg">Processing...</p>
              </div>
            </div>
          )}
          
          {/* Canvas Container */}
          <div className="flex justify-center items-start">
            <div className="canvas-wrapper bg-white rounded-lg shadow-lg p-4">
              <canvas 
                ref={canvasRef}
                className="border rounded"
                style={{ maxWidth: '100%', height: 'auto' }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplateViewer;
