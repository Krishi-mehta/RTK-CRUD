// app/templates/page.js
"use client";
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { getAllTemplates, categories, getTemplatesByCategory } from '@/lib/templates';
import TemplateCard from '@/components/template/TemplateCard'; // Add this import

export default function TemplatesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [templates, setTemplates] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showCount, setShowCount] = useState(4);

  useEffect(() => {
    const categoryFromUrl = searchParams.get('category') || 'all';
    setSelectedCategory(categoryFromUrl);
    
    // Load templates
    const loadedTemplates = categoryFromUrl === 'all' 
      ? getAllTemplates() 
      : getTemplatesByCategory(categoryFromUrl);
    
    setTemplates(loadedTemplates);
    setShowCount(4);
    
    console.log('Loaded templates:', loadedTemplates.length);
  }, [searchParams]);

  const handleCategoryClick = (categoryId) => {
    const newTemplates = categoryId === 'all' 
      ? getAllTemplates() 
      : getTemplatesByCategory(categoryId);
    
    setTemplates(newTemplates);
    setSelectedCategory(categoryId);
    setShowCount(4);
    
    router.push(categoryId === 'all' ? '/templates' : `/templates?category=${categoryId}`);
  };

  const handleTemplateClick = (template) => {
    router.push(`/templates/${template.id}?category=${template.category}`);
  };

  const visibleTemplates = templates.slice(0, showCount);
  const canLoadMore = showCount < templates.length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b p-4">
        <Button 
          variant="ghost" 
          onClick={() => router.back()}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Templates</h1>
          <p className="text-gray-600">{templates.length} templates available</p>
        </div>
      </div>

      {/* Categories */}
      <div className="bg-white border-b p-4">
        <div className="flex flex-wrap gap-2 justify-center">
          <button
            onClick={() => handleCategoryClick('all')}
            className={`px-3 py-1 rounded text-sm ${
              selectedCategory === 'all' 
                ? 'bg-blue-500 text-white' 
                : 'bg-gray-200 text-gray-700'
            }`}
          >
            All ({getAllTemplates().length})
          </button>
          {categories.filter(cat => cat.id !== 'custom').map(category => (
            <button
              key={category.id}
              onClick={() => handleCategoryClick(category.id)}
              className={`px-3 py-1 rounded text-sm ${
                selectedCategory === category.id 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 text-gray-700'
              }`}
            >
              {category.name.replace(' Templates', '')} ({getTemplatesByCategory(category.id).length})
            </button>
          ))}
        </div>
      </div>

      {/* Debug Info */}
      <div className="p-4 bg-yellow-100 text-center text-sm">
        <p>Total: {templates.length} | Showing: {visibleTemplates.length} | Can Load More: {canLoadMore ? 'YES' : 'NO'}</p>
      </div>

      {/* Templates */}
      <div className="p-4">
        {templates.length === 0 ? (
          <div className="text-center py-8">
            <p>No templates found</p>
          </div>
        ) : (
          <>
            {/* Updated: Using TemplateCard component instead of manual cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {visibleTemplates.map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  onClick={() => handleTemplateClick(template)}
                  showCategory={selectedCategory === 'all'}
                  size="default"
                />
              ))}
            </div>

            {/* Load More */}
            {canLoadMore && (
              <div className="text-center">
                <Button 
                  onClick={() => setShowCount(prev => prev + 4)}
                  className="bg-blue-500 hover:bg-blue-600"
                >
                  Show More ({templates.length - showCount} remaining)
                </Button>
              </div>
            )}

            {!canLoadMore && templates.length > 4 && (
              <div className="text-center">
                <p className="text-gray-500">All templates shown</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
