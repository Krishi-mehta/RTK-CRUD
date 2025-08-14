// components/CustomTemplateUpload.jsx
"use client";
import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter 
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Upload, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { addCustomTemplate, createNewCategory } from '@/lib/templates';

const CustomTemplateUpload = ({ isOpen, onClose, onTemplateAdded }) => {
  const [step, setStep] = useState(1); // 1: Category Selection, 2: Template Upload
  const [selectedCategory, setSelectedCategory] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isCreatingNewCategory, setIsCreatingNewCategory] = useState(false);
  const [templateData, setTemplateData] = useState({
    name: '',
    description: '',
    tags: '',
    premium: false
  });
  const [templateFile, setTemplateFile] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const existingCategories = ['birthday', 'anniversary']; // Get from your categories

  const handleCategorySelection = () => {
    if (isCreatingNewCategory && !newCategoryName.trim()) {
      toast.error("Please enter a category name");
      return;
    }
    if (!isCreatingNewCategory && !selectedCategory) {
      toast.error("Please select a category");
      return;
    }
    setStep(2);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error("Please select an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    setTemplateFile(file);
    
    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewImage(e.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!templateFile || !templateData.name.trim()) {
      toast.error("Please fill all required fields");
      return;
    }

    setIsUploading(true);

    try {
      let categoryId;
      let categoryName;

      // Create new category if needed
      if (isCreatingNewCategory) {
        const newCategory = await createNewCategory({
          id: newCategoryName.toLowerCase().replace(/\s+/g, '-'),
          name: `${newCategoryName} Templates`,
          description: `Custom ${newCategoryName} template collection`,
          icon: Plus,
          color: 'bg-gradient-to-br from-green-500 to-blue-600',
          count: 0
        });
        categoryId = newCategory.id;
        categoryName = newCategory.name;
        toast.success(`New category "${newCategoryName}" created!`);
      } else {
        categoryId = selectedCategory;
        categoryName = selectedCategory;
      }

      // Upload template file (you'll need to implement file upload to your storage)
      const imageUrl = await uploadTemplateImage(templateFile);

      // Create template object
      const newTemplate = {
        id: Date.now(), // Generate unique ID
        name: templateData.name,
        image: imageUrl,
        tags: templateData.tags.split(',').map(tag => tag.trim()),
        description: templateData.description,
        category: categoryId,
        premium: templateData.premium,
        custom: true, // Mark as custom template
        uploadedBy: 'user', // You can add user info here
        uploadedAt: new Date().toISOString()
      };

      // Add template to the category
      await addCustomTemplate(categoryId, newTemplate);

      toast.success("Template uploaded successfully!");
      
      // Reset form
      setStep(1);
      setSelectedCategory('');
      setNewCategoryName('');
      setIsCreatingNewCategory(false);
      setTemplateData({ name: '', description: '', tags: '', premium: false });
      setTemplateFile(null);
      setPreviewImage(null);
      
      // Notify parent component
      if (onTemplateAdded) {
        onTemplateAdded(newTemplate, categoryId);
      }
      
      onClose();

    } catch (error) {
      console.error('Upload failed:', error);
      toast.error("Failed to upload template");
    } finally {
      setIsUploading(false);
    }
  };

  // Mock function - replace with your actual upload logic
  const uploadTemplateImage = async (file) => {
    // Simulate upload delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // For demo purposes, create a blob URL
    // In production, upload to your cloud storage (S3, Cloudinary, etc.)
    return URL.createObjectURL(file);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {step === 1 ? "Select Category" : "Upload Custom Template"}
          </DialogTitle>
        </DialogHeader>

        {step === 1 && (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">Choose Template Category</Label>
              <p className="text-sm text-gray-500 mb-4">
                Select an existing category or create a new one for your template
              </p>
              
              <div className="space-y-4">
                {/* Existing Categories */}
                <div>
                  <Label>Existing Categories</Label>
                  <Select 
                    value={isCreatingNewCategory ? '' : selectedCategory} 
                    onValueChange={(value) => {
                      setSelectedCategory(value);
                      setIsCreatingNewCategory(false);
                    }}
                    disabled={isCreatingNewCategory}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {existingCategories.map(category => (
                        <SelectItem key={category} value={category}>
                          {category.charAt(0).toUpperCase() + category.slice(1)} Templates
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex-1 border-t border-gray-300"></div>
                  <span className="text-sm text-gray-500">OR</span>
                  <div className="flex-1 border-t border-gray-300"></div>
                </div>

                {/* Create New Category */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <input
                      type="checkbox"
                      id="createNew"
                      checked={isCreatingNewCategory}
                      onChange={(e) => {
                        setIsCreatingNewCategory(e.target.checked);
                        if (e.target.checked) {
                          setSelectedCategory('');
                        }
                      }}
                    />
                    <Label htmlFor="createNew">Create New Category</Label>
                  </div>
                  
                  {isCreatingNewCategory && (
                    <Input
                      placeholder="Enter new category name (e.g., Wedding, Sports, etc.)"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      className="mt-2"
                    />
                  )}
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button onClick={handleCategorySelection}>
                Continue
              </Button>
            </DialogFooter>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left side - Form */}
              <div className="space-y-4">
                <div>
                  <Label>Template Name *</Label>
                  <Input
                    placeholder="Enter template name"
                    value={templateData.name}
                    onChange={(e) => setTemplateData(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>

                <div>
                  <Label>Description</Label>
                  <Textarea
                    placeholder="Describe your template"
                    value={templateData.description}
                    onChange={(e) => setTemplateData(prev => ({ ...prev, description: e.target.value }))}
                    rows={3}
                  />
                </div>

                <div>
                  <Label>Tags (comma separated)</Label>
                  <Input
                    placeholder="e.g., elegant, modern, colorful"
                    value={templateData.tags}
                    onChange={(e) => setTemplateData(prev => ({ ...prev, tags: e.target.value }))}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="premium"
                    checked={templateData.premium}
                    onChange={(e) => setTemplateData(prev => ({ ...prev, premium: e.target.checked }))}
                  />
                  <Label htmlFor="premium">Mark as Premium Template</Label>
                </div>

                <div>
                  <Label>Upload Template Image *</Label>
                  <div className="mt-2 border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="template-upload"
                    />
                    <label 
                      htmlFor="template-upload" 
                      className="cursor-pointer flex flex-col items-center gap-2"
                    >
                      <Upload className="w-8 h-8 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        Click to upload or drag and drop
                      </span>
                      <span className="text-xs text-gray-400">
                        PNG, JPG up to 5MB
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Right side - Preview */}
              <div className="space-y-4">
                <Label>Preview</Label>
                {previewImage ? (
                  <div className="border rounded-lg p-4">
                    <img 
                      src={previewImage} 
                      alt="Template preview"
                      className="w-full h-48 object-cover rounded"
                    />
                    <div className="mt-2 text-sm text-gray-600">
                      <p><strong>Category:</strong> {isCreatingNewCategory ? newCategoryName : selectedCategory}</p>
                      <p><strong>Name:</strong> {templateData.name || 'Untitled'}</p>
                    </div>
                  </div>
                ) : (
                  <div className="border border-gray-300 rounded-lg p-8 text-center text-gray-400">
                    <div className="w-16 h-16 mx-auto mb-4 border-2 border-dashed border-gray-300 rounded flex items-center justify-center">
                      <Upload className="w-6 h-6" />
                    </div>
                    <p>Template preview will appear here</p>
                  </div>
                )}
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button onClick={handleSubmit} disabled={isUploading}>
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Template
                  </>
                )}
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CustomTemplateUpload;
