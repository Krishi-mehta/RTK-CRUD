// "use client";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { detectFaces, initializePico } from "@/utils/faceDetector";
// import {
//   detectTransparentArea,
//   validatePNGFile,
// } from "@/utils/transparentAreaDetector";
// import React, { useCallback, useEffect, useRef, useState } from "react";
// import { toast } from "sonner";
// import * as fabric from "fabric";
// import { Button } from "@/components/ui/button";
// import { AddTextToCanvas, exportAsPng } from "@/utils/fabriceutils";
// import { Download, Loader2, TypeOutline, Star } from "lucide-react";
// import { Separator } from "@/components/ui/separator";
// import { useEditorStore } from "@/store/store";
// import { useSearchParams } from 'next/navigation';
// import { getTemplateById } from '@/lib/templates';

// const Template = () => {
//   // Get URL parameters
//   const searchParams = useSearchParams();
//   const templateId = searchParams.get('templateId');
//   const category = searchParams.get('category');
//   const templateUrl = searchParams.get('templateUrl');

//   const fabricCanvas = useRef(null);
//   const [templateFile, setTemplateFile] = useState(null);
//   const [targetFile, setTargetFile] = useState(null);
//   const [templateImage, setTemplateImage] = useState(null);
//   const [targetImage, setTargetImage] = useState(null);
//   const [faces, setFaces] = useState([]);
//   const [editElements, setEditElements] = useState([]);
//   const [transparentArea, setTransparentArea] = useState(null);
//   const [isProcessing, setIsProcessing] = useState(false);
//   const [isAligned, setIsAligned] = useState(false);
//   const [faceDetectorReady, setFaceDetectorReady] = useState(false);
//   const [showBorders, setShowBorders] = useState(false);
//   const [selectedTemplate, setSelectedTemplate] = useState(null);

//   const [transform, setTransform] = useState({
//     x: 0,
//     y: 0,
//     scale: 1,
//     rotation: 0,
//     flipX: false,
//     flipY: false,
//   });
  
//   const canvasRef = useRef(null);
//   const containerRef = useRef(null);
//   const autoAlignButtonRef = useRef(null);

//   // Auto-load template from URL parameters
//   useEffect(() => {
//     if (templateId && templateUrl) {
//       console.log('Loading template from URL:', templateUrl);
//       const template = getTemplateById(parseInt(templateId));
//       if (template) {
//         setSelectedTemplate(template);
//         loadTemplateFromUrl(decodeURIComponent(templateUrl), template.name);
//       }
//     }
//   }, [templateId, templateUrl]);

//   // Initialize face detector
//   useEffect(() => {
//     const initializeFaceDetector = async () => {
//       try {
//         console.log("Initializing face detection system...");
//         await initializePico();
//         setFaceDetectorReady(true);
//         console.log("Face detection system ready");
//       } catch (error) {
//         console.log(`Failed to initialize face detector: ${error.message}`);
//         setFaceDetectorReady(false);
//       }
//     };
//     initializeFaceDetector();
//   }, []);

//   // Function to load template from URL
//   const loadTemplateFromUrl = async (imageUrl, templateName = 'Selected Template') => {
//     try {
//       setIsProcessing(true);
//       console.log('Loading template image from:', imageUrl);
      
//       // Create image element
//       const img = new Image();
//       img.crossOrigin = "anonymous"; // Handle CORS for external images
      
//       img.onload = async () => {
//         console.log('Template image loaded successfully');
//         setTemplateImage(img);
        
//         // Convert image to blob for transparent area detection
//         const canvas = document.createElement('canvas');
//         const ctx = canvas.getContext('2d');
//         canvas.width = img.width;
//         canvas.height = img.height;
//         ctx.drawImage(img, 0, 0);
        
//         canvas.toBlob(async (blob) => {
//           if (blob) {
//             // Create a File object from blob
//             const file = new File([blob], `${templateName}.png`, { type: 'image/png' });
//             setTemplateFile(file);
            
//             try {
//               // Detect transparent area
//               const transparentAreaData = await detectTransparentArea(file);
//               setTransparentArea(transparentAreaData);
//               console.log('Transparent area detected successfully');
//               toast.success('Template loaded successfully! Now upload your target image.');
//             } catch (error) {
//               console.log(`Transparent area detection failed: ${error.message}`);
//               // Continue without transparent area for simple templates
//               toast.success('Template loaded! You can now upload your target image.');
//             }
//           }
//         }, 'image/png');
//       };
      
//       img.onerror = () => {
//         console.error("Failed to load template image from URL");
//         toast.error("Failed to load selected template");
//         setIsProcessing(false);
//       };
      
//       img.src = imageUrl;
//     } catch (error) {
//       console.log(`Template loading failed: ${error.message}`);
//       toast.error("Failed to load template");
//       setIsProcessing(false);
//     } finally {
//       setTimeout(() => setIsProcessing(false), 1000);
//     }
//   };

//   const handleTemplateUpload = async (e) => {
//     const file = e.target.files[0];
//     if (!file) return;
    
//     // Clear selected template when manually uploading
//     setSelectedTemplate(null);
    
//     try {
//       validatePNGFile(file);
//       setTemplateFile(file);
//       // Load template image
//       const img = new Image();
//       img.onload = () => {
//         setTemplateImage(img);
//         console.log("Template image loaded successfully");
//       };
//       img.src = URL.createObjectURL(file);
//       setIsProcessing(true);
//       const transparentAreaData = await detectTransparentArea(file);
//       setTransparentArea(transparentAreaData);
//       console.log("Transparent area detected");
//       toast.success("Template uploaded successfully!");
//     } catch (error) {
//       console.log(`Template upload failed: ${error.message}`);
//       toast.error(error.message);
//     } finally {
//       setIsProcessing(false);
//     }
//   };

//   const handleTargetFileUpload = async (e) => {
//     const file = e.target.files[0];
//     if (!file) return;
    
//     if (!faceDetectorReady) {
//       toast.warning("Face detection system is still loading. Please wait...");
//       return;
//     }

//     try {
//       setTargetFile(file);
//       const img = new Image();
//       img.onload = () => {
//         setTargetImage(img);
//         console.log("Target image loaded successfully");

//         // Auto-trigger alignment if conditions are met
//         if (faces.length > 0 && templateImage && transparentArea) {
//           setTimeout(() => {
//             if (autoAlignButtonRef.current) {
//               autoAlignButtonRef.current.click();
//             }
//           }, 500);
//         }
//       };

//       img.src = URL.createObjectURL(file);
      
//       // Detect faces
//       setIsProcessing(true);
//       console.log("Detecting faces...");
//       const detectedFaces = await detectFaces(file, (progress) => {
//         console.log(progress);
//       });
      
//       setFaces(detectedFaces);
//       if (detectedFaces.length > 0) {
//         console.log(`Detected ${detectedFaces.length} face(s)`);
//         toast.success(`Found ${detectedFaces.length} face(s) in your image!`);
        
//         // Auto-trigger alignment
//         if (templateImage && transparentArea) {
//           setTimeout(() => {
//             if (autoAlignButtonRef.current) {
//               autoAlignButtonRef.current.click();
//             }
//           }, 500);
//         }
//       } else {
//         toast.warning("No faces detected in the image");
//       }
//     } catch (error) {
//       console.log(`Target upload failed: ${error.message}`);
//       toast.error("Failed to process target image");
//     } finally {
//       setIsProcessing(false);
//     }
//   };

//   // [Include all your existing functions: handleAutoAlign, renderTemplateOnly, renderCanvas, etc.]
//   // ... (Keep all your existing code for these functions)

//   const addText = async () => {
//     await AddTextToCanvas(fabricCanvas.current, "Add Text");
//   };
  
//   const downloadCanva = () => {
//     if (!fabricCanvas.current) {
//       toast.error("Please upload template and target image first");
//       return;
//     }
//     exportAsPng(fabricCanvas.current, "template.png");
//   };

//   return (
//     <div className="grid grid-cols-1 md:grid-cols-12 min-h-screen">
//       {/* Sidebar */}
//       <div className="grid col-span-1 md:col-span-3 border-r bg-gray-50">
//         <div className="flex flex-col gap-4 p-4">
//           {/* Selected Template Display */}
//           {selectedTemplate && (
//             <div className="mb-4 p-4 bg-purple-50 rounded-lg border border-purple-200">
//               <h3 className="font-semibold text-purple-800 mb-2 flex items-center gap-2">
//                 <span>Selected Template</span>
//                 {selectedTemplate.premium && (
//                   <Badge className="bg-yellow-500 text-black text-xs">
//                     <Star className="w-3 h-3 mr-1" />
//                     Pro
//                   </Badge>
//                 )}
//               </h3>
//               <p className="text-sm text-purple-600 font-medium">{selectedTemplate.name}</p>
//               <p className="text-xs text-purple-500 mt-1">{selectedTemplate.description}</p>
              
//               {/* Template Preview */}
//               <div className="mt-3">
//                 <img 
//                   src={selectedTemplate.image} 
//                   alt={selectedTemplate.name}
//                   className="w-full h-32 object-cover rounded border"
//                 />
//               </div>
              
//               <div className="mt-3 text-xs text-purple-600 bg-purple-100 p-2 rounded">
//                 ✨ Template loaded automatically! Upload your target image below to get started.
//               </div>
//             </div>
//           )}
          
//           {/* File Uploads */}
//           <div className="space-y-4">
//             <div>
//               <Label className="text-sm font-medium">Template Image</Label>
//               <Input 
//                 type="file" 
//                 onChange={handleTemplateUpload}
//                 accept="image/*"
//                 className="mt-1"
//               />
//               {selectedTemplate && (
//                 <p className="text-xs text-gray-500 mt-1">
//                   Upload a different template to replace the selected one
//                 </p>
//               )}
//             </div>
            
//             <div>
//               <Label className="text-sm font-medium">Target Image (Your Photo)</Label>
//               <Input 
//                 type="file" 
//                 onChange={handleTargetFileUpload}
//                 accept="image/*"
//                 className="mt-1"
//               />
//               <p className="text-xs text-gray-500 mt-1">
//                 Upload the photo you want to place in the template
//               </p>
//             </div>
//           </div>
          
//           {/* Action Buttons */}
//           {templateFile && targetFile && faces.length > 0 && transparentArea && (
//             <div className="flex flex-col gap-2">
//               <Button
//                 ref={autoAlignButtonRef}
//                 onClick={handleAutoAlign}
//                 disabled={isProcessing}
//                 className="w-full"
//               >
//                 {isProcessing ? (
//                   <>
//                     <Loader2 className="w-4 h-4 mr-2 animate-spin" />
//                     Processing...
//                   </>
//                 ) : (
//                   "🎯 Auto Align Face"
//                 )}
//               </Button>
              
//               <Button 
//                 onClick={addText}
//                 variant="outline"
//                 className="w-full"
//               >
//                 <TypeOutline className="w-4 h-4 mr-2" />
//                 Add Text
//               </Button>
              
//               <Button 
//                 onClick={downloadCanva}
//                 className="w-full bg-green-600 hover:bg-green-700"
//               >
//                 <Download className="w-4 h-4 mr-2" />
//                 Download Template
//               </Button>
//             </div>
//           )}
          
//           {/* Current Template Preview */}
//           {templateImage && (
//             <>
//               <Separator />
//               <div className="flex flex-col">
//                 <h4 className="font-medium mb-2">Current Template</h4>
//                 <img 
//                   src={templateImage.src} 
//                   alt="Current template"
//                   className="w-full h-40 object-cover rounded border"
//                 />
//               </div>
//             </>
//           )}
//         </div>
//       </div>

//       {/* Main Canvas Area */}
//       <div className="grid col-span-1 md:col-span-9 p-4 bg-gray-100 min-h-screen">
//         {!templateFile && !selectedTemplate && (
//           <div className="flex items-center justify-center h-full">
//             <div className="text-center">
//               <h1 className="text-3xl font-bold text-gray-700 mb-4">
//                 Choose a template to get started
//               </h1>
//               <p className="text-gray-500">
//                 Select a template from the categories or upload your own
//               </p>
//             </div>
//           </div>
//         )}
        
//         {isProcessing && (
//           <div className="flex items-center justify-center h-full">
//             <div className="text-center">
//               <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-purple-600" />
//               <p className="text-lg">Processing your template...</p>
//             </div>
//           </div>
//         )}
        
//         {/* Canvas Container */}
//         <div className="flex items-center justify-center h-full">
//           <canvas ref={canvasRef} className="border border-gray-300 rounded-lg shadow-lg bg-white" />
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Template;
