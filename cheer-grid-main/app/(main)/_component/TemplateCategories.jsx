// app/(main)/_component/TemplateCategories.jsx
"use client";
import { useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Star, Gift, Plus } from "lucide-react";
import { getAllCategories, getTemplatesByCategory } from '@/lib/templates';
import TemplateCard from '@/components/template/TemplateCard';
import CustomTemplateUpload from '@/components/CustomTemplateUpload';
import CustomTemplateManager from '@/components/CustomTemplateManager';
import { toast } from "sonner";

const TemplateCategories = () => {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false);
  const [isCustomUploadOpen, setIsCustomUploadOpen] = useState(false);
  const [showCustomManager, setShowCustomManager] = useState(false);
  const [categories, setCategories] = useState(getAllCategories());

  // FIXED: Proper category click handling
  const handleCategoryClick = useCallback((category) => {
    console.log('Category clicked:', category.id); // Debug log
    
    // Handle custom template category - show custom manager
    if (category.id === 'custom') {
      setShowCustomManager(true);
      return;
    }
    
    // Handle regular categories (birthday, anniversary, etc.) - show template dialog
    setSelectedCategory(category);
    setIsTemplateDialogOpen(true);
  }, []);

  const handleTemplateSelect = useCallback((template) => {
    setIsTemplateDialogOpen(false);
    router.push(`/templates/${template.id}?category=${selectedCategory.id}`);
  }, [router, selectedCategory]);

  const handleTemplateAdded = useCallback((newTemplate, categoryId) => {
    // Refresh categories to show updated counts
    setCategories(getAllCategories());
    toast.success("Template added successfully!");
  }, []);

  const currentTemplates = useMemo(() => {
    return selectedCategory ? getTemplatesByCategory(selectedCategory.id) : [];
  }, [selectedCategory]);

  // FIXED: Reset states when returning from custom manager
  const handleBackFromCustomManager = useCallback(() => {
    setShowCustomManager(false);
    setIsCustomUploadOpen(false);
    // Refresh categories in case new ones were added
    setCategories(getAllCategories());
  }, []);

  // Show Custom Template Manager
  if (showCustomManager) {
    return (
      <div>
        {/* Back Button for Custom Manager */}
        <div className="p-4">
          <button 
            onClick={handleBackFromCustomManager}
            className="flex items-center gap-2 text-purple-600 hover:text-purple-700"
          >
            ← Back to Categories
          </button>
        </div>
        
        <CustomTemplateManager 
          onUploadNew={() => {
            setIsCustomUploadOpen(true);
          }}
        />
        
        {/* Upload Dialog */}
        <CustomTemplateUpload
          isOpen={isCustomUploadOpen}
          onClose={() => setIsCustomUploadOpen(false)}
          onTemplateAdded={(template, categoryId) => {
            handleTemplateAdded(template, categoryId);
            setIsCustomUploadOpen(false);
          }}
        />
      </div>
    );
  }

  return (
    <>
      <section className="py-16 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge variant="outline" className="mb-4 text-sm px-4 py-2">
              <Gift className="mr-2 h-4 w-4" />
              Categories
            </Badge>
            <h2 className="text-4xl font-bold mb-4">Choose Your Template Category</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Select from our curated collection or manage your custom templates
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {categories.map((category) => {
              const IconComponent = category.icon;
              return (
                <Card 
                  key={category.id}
                  className="group cursor-pointer border-0 shadow-lg hover:shadow-xl transition-all duration-200"
                  onClick={() => handleCategoryClick(category)}
                >
                  <div className={`h-32 rounded-t-lg ${category.color} flex items-center justify-center relative overflow-hidden`}>
                    <IconComponent className="h-16 w-16 text-white group-hover:scale-105 transition-transform duration-200" />
                    {category.count > 0 && (
                      <Badge className="absolute top-4 right-4 bg-white/20 text-white border-white/30">
                        {category.count} templates
                      </Badge>
                    )}
                    {category.custom && (
                      <Badge className="absolute top-4 left-4 bg-green-500 text-white text-xs">
                        Custom
                      </Badge>
                    )}
                  </div>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xl group-hover:text-purple-600 transition-colors duration-200">
                      {category.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-base">
                      {category.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* FIXED: Template Selection Dialog for Birthday/Anniversary */}
      <Dialog open={isTemplateDialogOpen} onOpenChange={setIsTemplateDialogOpen}>
        <DialogContent className="max-w-5xl w-[90vw] h-[80vh] flex flex-col p-0">
          <DialogHeader className="px-6 py-4 border-b">
            <DialogTitle className="text-2xl flex items-center gap-2">
              {selectedCategory?.icon && <selectedCategory.icon className="h-6 w-6" />}
              {selectedCategory?.name}
              <Badge variant="secondary" className="ml-2">
                {currentTemplates.length} templates
              </Badge>
            </DialogTitle>
          </DialogHeader>
          
          <div className="flex-1 overflow-y-auto px-6 py-4">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {currentTemplates.map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  onClick={() => handleTemplateSelect(template)}
                  size="default"
                  className="border hover:border-purple-300"
                />
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default TemplateCategories;
