// app/templates/category/[categoryId]/page.js
"use client";
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getTemplatesByCategory, categories } from '@/lib/templates';
import { ArrowLeft } from "lucide-react";
import TemplateCard from '@/components/template/TemplateCard';

export default function CategoryPage() {
  const params = useParams();
  const router = useRouter();
  const [templates, setTemplates] = useState([]);
  const [categoryInfo, setCategoryInfo] = useState(null);

  const categoryId = params.categoryId;

  useEffect(() => {
    if (categoryId) {
      const category = categories.find(cat => cat.id === categoryId);
      const categoryTemplates = getTemplatesByCategory(categoryId);
      
      setCategoryInfo(category);
      setTemplates(categoryTemplates);
    }
  }, [categoryId]);

  const handleTemplateSelect = (template) => {
    router.push(`/templates/${template.id}?category=${categoryId}`);
  };

  if (!categoryInfo) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Category not found</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <Button 
          variant="ghost" 
          onClick={() => router.back()}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <h1 className="text-4xl font-bold mb-4">{categoryInfo.name}</h1>
        <p className="text-gray-600">{categoryInfo.description}</p>
        <Badge variant="secondary" className="mt-2">
          {templates.length} templates
        </Badge>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {templates.map((template) => (
          <TemplateCard
            key={template.id}
            template={template}
            onClick={() => handleTemplateSelect(template)}
            size="default"
          />
        ))}
      </div>
    </div>
  );
}
