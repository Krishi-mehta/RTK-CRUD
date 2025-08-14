// app/editor/[designId]/page.js
"use client";
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from "sonner";
import { Loader2, ArrowLeft, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import TemplateEditor from '@/components/template/TemplateEditor';
import { useEditorStore } from "@/store/store";

export default function EditorPage() {
  const params = useParams();               // Gets {designId: "design123"}
  const router = useRouter();
  const { getDesignById, updateDesign } = useEditorStore();
  const [currentDesign, setCurrentDesign] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const designId = params.designId;         // "design123" from URL /editor/design123

  useEffect(() => {
    if (designId) {
      try {
        setIsLoading(true);
        // Get design from your store/API
        const design = getDesignById(designId);
        if (design) {
          setCurrentDesign(design);
          toast.success(`Design "${design.name}" loaded!`);
        } else {
          toast.error('Design not found');
          router.push('/');
        }
      } catch (error) {
        console.error('Error loading design:', error);
        toast.error('Failed to load design');
        router.push('/');
      } finally {
        setIsLoading(false);
      }
    }
  }, [designId, getDesignById, router]);

  const handleSaveDesign = async () => {
    if (!currentDesign) return;
    
    try {
      setIsSaving(true);
      await updateDesign(designId, currentDesign);
      toast.success('Design saved successfully!');
    } catch (error) {
      console.error('Error saving design:', error);
      toast.error('Failed to save design');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-purple-600" />
          <p className="text-lg text-gray-600">Loading design...</p>
        </div>
      </div>
    );
  }

  if (!currentDesign) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md mx-auto p-6">
          <h1 className="text-2xl font-bold text-gray-700 mb-4">Design Not Found</h1>
          <p className="text-gray-500 mb-6">The design doesn't exist or has been deleted.</p>
          <Button 
            onClick={() => router.back()}
            className="bg-purple-600 hover:bg-purple-700"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header for Editor */}
      <div className="bg-white border-b px-4 py-3">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              onClick={() => router.back()}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-lg font-semibold">{currentDesign.name}</h1>
              <p className="text-sm text-gray-500">Design ID: {designId}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Badge variant="outline">{currentDesign.category}</Badge>
            <Button 
              onClick={handleSaveDesign}
              disabled={isSaving}
              className="bg-green-600 hover:bg-green-700"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Design
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      <TemplateEditor 
        selectedTemplate={{
          ...currentDesign.template,
          name: currentDesign.name,
          category: currentDesign.category
        }}
        designData={currentDesign}
        isEditMode={true}
      />
    </div>
  );
}
