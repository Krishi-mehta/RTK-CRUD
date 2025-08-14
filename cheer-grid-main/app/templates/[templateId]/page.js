// app/templates/[templateId]/page.js
"use client";
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getTemplateById, getTemplatesByCategory, getAllTemplates } from '@/lib/templates';
import { toast } from "sonner";
import TemplateViewer from '@/components/template/TemplateViewer';
import { Loader2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TemplatePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [allCategoryTemplates, setAllCategoryTemplates] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const templateId = params.templateId;
  const category = searchParams.get('category') || 'all';

  useEffect(() => {
    if (templateId) {
      try {
        setIsLoading(true);
        
        // Get all templates for the category
        const categoryTemplates = category === 'all' 
          ? getAllTemplates() 
          : getTemplatesByCategory(category);
        
        setAllCategoryTemplates(categoryTemplates);
        
        // Find current template and its index
        const template = getTemplateById(parseInt(templateId));
        if (template) {
          const templateIndex = categoryTemplates.findIndex(t => t.id === template.id);
          setCurrentIndex(templateIndex >= 0 ? templateIndex : 0);
          setSelectedTemplate({ ...template, category });
          toast.success(`${template.name} loaded successfully!`);
        } else {
          toast.error('Template not found');
          router.push('/templates');
        }
      } catch (error) {
        console.error('Error loading template:', error);
        toast.error('Failed to load template');
        router.push('/templates');
      } finally {
        setIsLoading(false);
      }
    }
  }, [templateId, category, router]);

  // Navigate to previous template
  const goToPrevious = () => {
    if (currentIndex > 0) {
      const prevTemplate = allCategoryTemplates[currentIndex - 1];
      router.push(`/templates/${prevTemplate.id}?category=${category}`);
    }
  };

  // Navigate to next template
  const goToNext = () => {
    if (currentIndex < allCategoryTemplates.length - 1) {
      const nextTemplate = allCategoryTemplates[currentIndex + 1];
      router.push(`/templates/${nextTemplate.id}?category=${category}`);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-purple-600" />
          <p className="text-lg text-gray-600">Loading template...</p>
        </div>
      </div>
    );
  }

  if (!selectedTemplate) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md mx-auto p-6">
          <h1 className="text-2xl font-bold text-gray-700 mb-4">Template Not Found</h1>
          <p className="text-gray-500 mb-6">The template you're looking for doesn't exist.</p>
          <Button 
            onClick={() => router.push('/templates')}
            className="bg-purple-600 hover:bg-purple-700"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Templates
          </Button>
        </div>
      </div>
    );
  }

  return (
    <TemplateViewer 
      selectedTemplate={selectedTemplate}
      currentIndex={currentIndex}
      totalTemplates={allCategoryTemplates.length}
      onPrevious={goToPrevious}
      onNext={goToNext}
      onBack={() => router.push('/templates')}
      canGoPrevious={currentIndex > 0}
      canGoNext={currentIndex < allCategoryTemplates.length - 1}
    />
  );
}
