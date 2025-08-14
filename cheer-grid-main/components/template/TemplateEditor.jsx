"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { detectFaces, initializePico } from "@/utils/faceDetector";
import {
  detectTransparentArea,
  validatePNGFile,
} from "@/utils/transparentAreaDetector";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import * as fabric from "fabric";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AddTextToCanvas, exportAsPng } from "@/utils/fabriceutils";
import { Download, Loader2, TypeOutline, Star, ArrowLeft } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useEditorStore } from "@/store/store";
import { useRouter } from 'next/navigation';

const TemplateEditor = ({ selectedTemplate }) => {
  const router = useRouter();
  const fabricCanvas = useRef(null);
  const [templateFile, setTemplateFile] = useState(null);
  const [targetFile, setTargetFile] = useState(null);
  const [templateImage, setTemplateImage] = useState(null);
  const [targetImage, setTargetImage] = useState(null);
  const [faces, setFaces] = useState([]);
  const [editElements, setEditElements] = useState([]);
  const [transparentArea, setTransparentArea] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAligned, setIsAligned] = useState(false);
  const [faceDetectorReady, setFaceDetectorReady] = useState(false);
  const [showBorders, setShowBorders] = useState(false);

  const [transform, setTransform] = useState({
    x: 0,
    y: 0,
    scale: 1,
    rotation: 0,
    flipX: false,
    flipY: false,
  });
  
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const autoAlignButtonRef = useRef(null);

  // MISSING FUNCTION 1: Initialize Fabric Canvas
  const initializeFabricCanvas = useCallback(() => {
    if (canvasRef.current && !fabricCanvas.current) {
      fabricCanvas.current = new fabric.Canvas(canvasRef.current, {
        width: 800,
        height: 600,
        backgroundColor: '#ffffff'
      });
      console.log('Fabric canvas initialized');
    }
  }, []);

  // MISSING FUNCTION 2: Render Template Only on Canvas
  const renderTemplateOnly = useCallback(() => {
    if (!templateImage || !fabricCanvas.current) return;
    
    const canvas = fabricCanvas.current;
    canvas.clear();
    
    // Add template image to canvas
    const imgInstance = new fabric.Image(templateImage, {
      left: 0,
      top: 0,
      scaleX: canvas.width / templateImage.width,
      scaleY: canvas.height / templateImage.height,
      selectable: false,
      evented: false,
      name: 'template'
    });
    
    canvas.add(imgInstance);
    canvas.renderAll();
    console.log('Template rendered on canvas');
  }, [templateImage]);

  // MISSING FUNCTION 3: Render Full Canvas with Both Images
  const renderCanvas = useCallback(() => {
    if (!templateImage || !targetImage || !fabricCanvas.current) return;
    
    const canvas = fabricCanvas.current;
    canvas.clear();
    
    // Add template as background
    const templateInstance = new fabric.Image(templateImage, {
      left: 0,
      top: 0,
      scaleX: canvas.width / templateImage.width,
      scaleY: canvas.height / templateImage.height,
      selectable: false,
      evented: false,
      name: 'template'
    });
    
    // Add target image (user's photo)
    const targetInstance = new fabric.Image(targetImage, {
      left: 100,
      top: 100,
      scaleX: 0.5,
      scaleY: 0.5,
      selectable: true,
      hasControls: true,
      hasBorders: true,
      name: 'target'
    });
    
    canvas.add(templateInstance);
    canvas.add(targetInstance);
    canvas.renderAll();
    console.log('Full canvas rendered with template and target image');
  }, [templateImage, targetImage]);

  // MISSING FUNCTION 4: Auto Align Face
  const handleAutoAlign = useCallback(async () => {
    if (!faces.length || !transparentArea || !fabricCanvas.current || !targetImage) {
      toast.error("Missing requirements for auto-alignment");
      return;
    }
    
    setIsProcessing(true);
    
    try {
      const canvas = fabricCanvas.current;
      const face = faces[0]; // Use first detected face
      
      // Find the target image object on canvas
      const targetObject = canvas.getObjects().find(obj => obj.name === 'target');
      
      if (targetObject && transparentArea) {
        // Calculate alignment based on transparent area and face position
        const alignX = transparentArea.centerX - (face.x + face.width / 2);
        const alignY = transparentArea.centerY - (face.y + face.height / 2);
        
        // Apply alignment
        targetObject.set({
          left: alignX,
          top: alignY,
          scaleX: transparentArea.width / (face.width * 2),
          scaleY: transparentArea.height / (face.height * 2)
        });
        
        canvas.renderAll();
        setIsAligned(true);
        toast.success("Face aligned successfully!");
      }
    } catch (error) {
      console.error("Auto-align failed:", error);
      toast.error("Face alignment failed");
    } finally {
      setIsProcessing(false);
    }
  }, [faces, transparentArea, targetImage]);

  // Initialize canvas when component mounts
  useEffect(() => {
    initializeFabricCanvas();
    
    return () => {
      if (fabricCanvas.current) {
        fabricCanvas.current.dispose();
        fabricCanvas.current = null;
      }
    };
  }, [initializeFabricCanvas]);

  // Auto-load template when selectedTemplate prop is provided
  useEffect(() => {
    if (selectedTemplate?.image) {
      console.log('Loading selected template:', selectedTemplate.name);
      loadTemplateFromUrl(selectedTemplate.image, selectedTemplate.name);
    }
  }, [selectedTemplate]);

  // Initialize face detector
  useEffect(() => {
    const initializeFaceDetector = async () => {
      if (typeof window !== 'undefined') {
        try {
          console.log("Initializing face detection system...");
          await initializePico();
          setFaceDetectorReady(true);
          console.log("Face detection system ready");
        } catch (error) {
          console.log(`Failed to initialize face detector: ${error.message}`);
          setFaceDetectorReady(false);
        }
      }
    };
    initializeFaceDetector();
  }, []);

  // Render template when it loads
  useEffect(() => {
    if (templateImage && fabricCanvas.current) {
      renderTemplateOnly();
    }
  }, [templateImage, renderTemplateOnly]);

  // Render full canvas when both images are ready
  useEffect(() => {
    if (templateImage && targetImage && fabricCanvas.current) {
      renderCanvas();
    }
  }, [templateImage, targetImage, renderCanvas]);

  // Function to load template from URL
  const loadTemplateFromUrl = async (imageUrl, templateName = 'Selected Template') => {
    try {
      setIsProcessing(true);
      console.log('Loading template image from:', imageUrl);
      
      const img = new Image();
      img.crossOrigin = "anonymous";
      
      img.onload = async () => {
        console.log('Template image loaded successfully');
        setTemplateImage(img);
        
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
              setTransparentArea(transparentAreaData);
              console.log('Transparent area detected successfully');
              toast.success('Template loaded successfully! Now upload your target image.');
            } catch (error) {
              console.log(`Transparent area detection failed: ${error.message}`);
              toast.success('Template loaded! You can now upload your target image.');
            }
          }
        }, 'image/png');
      };
      
      img.onerror = () => {
        console.error("Failed to load template image from URL");
        toast.error("Failed to load selected template");
        setIsProcessing(false);
      };
      
      img.src = imageUrl;
    } catch (error) {
      console.log(`Template loading failed: ${error.message}`);
      toast.error("Failed to load template");
      setIsProcessing(false);
    } finally {
      setTimeout(() => setIsProcessing(false), 1000);
    }
  };

  const handleTemplateUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    try {
      validatePNGFile(file);
      setTemplateFile(file);
      
      const img = new Image();
      img.onload = () => {
        setTemplateImage(img);
        console.log("Template image loaded successfully");
      };
      img.src = URL.createObjectURL(file);
      
      setIsProcessing(true);
      const transparentAreaData = await detectTransparentArea(file);
      setTransparentArea(transparentAreaData);
      console.log("Transparent area detected");
      toast.success("Template uploaded successfully!");
    } catch (error) {
      console.log(`Template upload failed: ${error.message}`);
      toast.error(error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTargetFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (!faceDetectorReady) {
      toast.warning("Face detection system is still loading. Please wait...");
      return;
    }

    try {
      setTargetFile(file);
      const img = new Image();
      img.onload = () => {
        setTargetImage(img);
        console.log("Target image loaded successfully");

        // Auto-trigger alignment if conditions are met
        if (faces.length > 0 && templateImage && transparentArea) {
          setTimeout(() => {
            if (autoAlignButtonRef.current) {
              autoAlignButtonRef.current.click();
            }
          }, 500);
        }
      };

      img.src = URL.createObjectURL(file);
      
      // Detect faces
      setIsProcessing(true);
      console.log("Detecting faces...");
      const detectedFaces = await detectFaces(file, (progress) => {
        console.log(progress);
      });
      
      setFaces(detectedFaces);
      if (detectedFaces.length > 0) {
        console.log(`Detected ${detectedFaces.length} face(s)`);
        toast.success(`Found ${detectedFaces.length} face(s) in your image!`);
        
        // Auto-trigger alignment
        if (templateImage && transparentArea) {
          setTimeout(() => {
            if (autoAlignButtonRef.current) {
              autoAlignButtonRef.current.click();
            }
          }, 500);
        }
      } else {
        toast.warning("No faces detected in the image");
      }
    } catch (error) {
      console.log(`Target upload failed: ${error.message}`);
      toast.error("Failed to process target image");
    } finally {
      setIsProcessing(false);
    }
  };

  const addText = async () => {
    await AddTextToCanvas(fabricCanvas.current, "Add Text");
  };
  
  const downloadCanva = () => {
    if (!fabricCanvas.current) {
      toast.error("Please upload template and target image first");
      return;
    }
    exportAsPng(fabricCanvas.current, `${selectedTemplate?.name || 'template'}.png`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with Back Button */}
      <div className="bg-white border-b px-4 py-3">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <Button 
            variant="ghost" 
            onClick={() => router.back()}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Templates
          </Button>
          {selectedTemplate && (
            <div className="text-center">
              <h1 className="text-lg font-semibold">{selectedTemplate.name}</h1>
              <p className="text-sm text-gray-500">{selectedTemplate.category} template</p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-65px)]">
        {/* Sidebar */}
        <div className="lg:col-span-3 bg-white border-r">
          <div className="p-6 space-y-6">
            {/* Selected Template Display */}
            {selectedTemplate && (
              <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold text-purple-800">Selected Template</h3>
                  {selectedTemplate.premium && (
                    <Badge className="bg-yellow-500 text-black text-xs">
                      <Star className="w-3 h-3 mr-1" />
                      Pro
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-purple-600 mb-3">{selectedTemplate.description}</p>
                <img 
                  src={selectedTemplate.image} 
                  alt={selectedTemplate.name}
                  className="w-full h-24 object-cover rounded border"
                />
                <div className="mt-3 text-xs text-purple-600 bg-purple-100 p-2 rounded">
                  ✨ Template loaded automatically! Upload your photo below.
                </div>
              </div>
            )}
            
            {/* File Uploads */}
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Template Image</Label>
                <Input 
                  type="file" 
                  onChange={handleTemplateUpload}
                  accept="image/*"
                  className="mt-1"
                />
                {selectedTemplate && (
                  <p className="text-xs text-gray-500 mt-1">
                    Upload a different template to replace the selected one
                  </p>
                )}
              </div>
              
              <div>
                <Label className="text-sm font-medium">Target Image (Your Photo)</Label>
                <Input 
                  type="file" 
                  onChange={handleTargetFileUpload}
                  accept="image/*"
                  className="mt-1"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Upload the photo you want to place in the template
                </p>
              </div>
            </div>
            
            {/* Action Buttons */}
            {templateFile && targetFile && faces.length > 0 && transparentArea && (
              <div className="space-y-3">
                <Button
                  ref={autoAlignButtonRef}
                  onClick={handleAutoAlign}
                  disabled={isProcessing}
                  className="w-full"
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
                
                <Button 
                  onClick={addText}
                  variant="outline"
                  className="w-full"
                >
                  <TypeOutline className="w-4 h-4 mr-2" />
                  Add Text
                </Button>
                
                <Button 
                  onClick={downloadCanva}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download Template
                </Button>
              </div>
            )}
            
            {/* Current Template Preview */}
            {templateImage && (
              <>
                <Separator />
                <div>
                  <h4 className="font-medium mb-2">Template Preview</h4>
                  <img 
                    src={templateImage.src} 
                    alt="Template"
                    className="w-full rounded border"
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Main Canvas Area */}
        <div className="lg:col-span-9 p-6 bg-gray-100">
          {templateImage ? (
            <div className="flex items-center justify-center h-full">
              <canvas 
                ref={canvasRef} 
                className="border border-gray-300 rounded-lg shadow-lg bg-white max-w-full max-h-full"
              />
            </div>
          ) : !isProcessing ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <h1 className="text-3xl font-bold text-gray-700 mb-4">
                  Choose a template to get started
                </h1>
                <p className="text-gray-500">
                  Select a template from the categories or upload your own
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-purple-600" />
                <p className="text-lg">Processing your template...</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TemplateEditor;
