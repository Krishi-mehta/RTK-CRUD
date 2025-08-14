// components/CustomTemplateManager.jsx
"use client";
import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRouter } from 'next/navigation';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter 
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { 
  Trash2, 
  Search, 
  Plus, 
  Edit, 
  Eye,
  AlertTriangle,
  Star,
  Calendar,
  User
} from "lucide-react";
import { toast } from "sonner";
import { 
  getCustomTemplates, 
  getCustomCategories, 
  deleteCustomTemplate, 
  deleteCustomCategory,
  getAllCategories,
  getTemplatesByCategory
} from '@/lib/templates';

const CustomTemplateManager = ({ onUploadNew }) => {
  const router = useRouter();
  const [customTemplates, setCustomTemplates] = useState([]);
  const [customCategories, setCustomCategories] = useState([]);
  const [allTemplates, setAllTemplates] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleteType, setDeleteType] = useState('template');
  const [isDeleting, setIsDeleting] = useState(false);

  // Load custom templates and categories
  useEffect(() => {
    loadCustomData();
  }, []);

  const loadCustomData = () => {
    const templates = getCustomTemplates();
    const categories = getCustomCategories();
    
    // Get all templates from all categories (including original categories)
    const allCats = getAllCategories();
    const allTemplatesList = [];
    
    allCats.forEach(cat => {
      if (cat.custom) {
        // Custom category - get custom templates
        const categoryTemplates = getTemplatesByCategory(cat.id);
        allTemplatesList.push(...categoryTemplates);
      } else {
        // Original category - check for custom templates added to it
        const categoryTemplates = getTemplatesByCategory(cat.id);
        const customInOriginal = categoryTemplates.filter(t => t.custom);
        allTemplatesList.push(...customInOriginal);
      }
    });
    
    setCustomTemplates(templates);
    setCustomCategories(categories);
    setAllTemplates(allTemplatesList);
    
    console.log('All custom templates loaded:', allTemplatesList);
  };

  // Filter templates based on search and category
  const filteredTemplates = allTemplates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  // Group templates by category
  const templatesByCategory = filteredTemplates.reduce((acc, template) => {
    if (!acc[template.category]) {
      acc[template.category] = [];
    }
    acc[template.category].push(template);
    return acc;
  }, {});

  const handleDeleteTemplate = (template) => {
    setItemToDelete(template);
    setDeleteType('template');
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteCategory = (category) => {
    setItemToDelete(category);
    setDeleteType('category');
    setIsDeleteDialogOpen(true);
  };

  // FIXED: Navigate to template editor page
  const handleTemplateClick = (template) => {
    console.log('Navigating to template:', template);
    router.push(`/templates/${template.id}?category=${template.category}`);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;

    setIsDeleting(true);
    try {
      if (deleteType === 'template') {
        await deleteCustomTemplate(itemToDelete.id, itemToDelete.category);
        toast.success(`Template "${itemToDelete.name}" deleted successfully`);
      } else {
        await deleteCustomCategory(itemToDelete.id);
        toast.success(`Category "${itemToDelete.name}" deleted successfully`);
      }
      
      // Reload data
      loadCustomData();
      setIsDeleteDialogOpen(false);
      setItemToDelete(null);
    } catch (error) {
      console.error('Delete failed:', error);
      toast.error('Failed to delete item');
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown date';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Custom Templates</h1>
              <p className="text-gray-600 mt-1">Manage your uploaded templates and categories</p>
            </div>
            <Button 
              onClick={onUploadNew}
              className="bg-purple-600 hover:bg-purple-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Upload New Template
            </Button>
          </div>

          {/* Search and Filter Bar */}
          <div className="flex gap-4 items-center">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Search templates..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
            >
              <option value="all">All Categories</option>
              {getAllCategories().map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <Star className="w-4 h-4 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-purple-600">Total Templates</p>
                  <p className="text-xl font-bold text-purple-900">{allTemplates.length}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <Plus className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-green-600">Custom Categories</p>
                  <p className="text-xl font-bold text-green-900">{customCategories.length}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <Eye className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-blue-600">Filtered Results</p>
                  <p className="text-xl font-bold text-blue-900">{filteredTemplates.length}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Templates Grid */}
        {Object.keys(templatesByCategory).length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <Plus className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Custom Templates Found</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || selectedCategory !== 'all' 
                ? 'No templates match your current search or filter criteria.' 
                : 'You haven\'t uploaded any custom templates yet.'}
            </p>
            <Button onClick={onUploadNew} className="bg-purple-600 hover:bg-purple-700">
              <Plus className="w-4 h-4 mr-2" />
              Upload Your First Template
            </Button>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(templatesByCategory).map(([categoryId, templates]) => {
              const category = getAllCategories().find(cat => cat.id === categoryId);
              
              return (
                <div key={categoryId} className="bg-white rounded-lg shadow-sm overflow-hidden">
                  {/* Category Header */}
                  <div className="bg-gray-50 px-6 py-4 border-b">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <h2 className="text-xl font-semibold text-gray-900">{category?.name}</h2>
                        <Badge variant="secondary">{templates.length} templates</Badge>
                        {category?.custom && (
                          <Badge className="bg-green-100 text-green-700 text-xs">Custom Category</Badge>
                        )}
                      </div>
                      
                      {category?.custom && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteCategory(category)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4 mr-1" />
                          Delete Category
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Templates Grid - FIXED: Proper template display and navigation */}
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      {templates.map((template) => (
                        <div 
                          key={template.id} 
                          className="group relative bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-all duration-200 cursor-pointer"
                          onClick={() => handleTemplateClick(template)}
                        >
                          {/* Template Image - FIXED: Show actual template image */}
                          <div className="aspect-video bg-gray-100 overflow-hidden">
                            {template.image ? (
                              <img 
                                src={template.image} 
                                alt={template.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                                onError={(e) => {
                                  e.target.src = '/api/placeholder/300/200';
                                }}
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
                                <div className="text-center">
                                  <div className="w-12 h-12 mx-auto mb-2 bg-purple-200 rounded-full flex items-center justify-center">
                                    <Star className="w-6 h-6 text-purple-600" />
                                  </div>
                                  <p className="text-sm text-purple-600 font-medium">Custom Template</p>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Template Info */}
                          <div className="p-4">
                            <div className="flex items-start justify-between mb-2">
                              <h3 className="font-semibold text-gray-900 truncate flex-1">{template.name}</h3>
                              {template.premium && (
                                <Badge className="bg-yellow-100 text-yellow-800 text-xs ml-2 flex-shrink-0">
                                  <Star className="w-3 h-3 mr-1" />
                                  Pro
                                </Badge>
                              )}
                            </div>
                            
                            {template.description && (
                              <p className="text-sm text-gray-600 mb-3 line-clamp-2">{template.description}</p>
                            )}

                            {/* Tags */}
                            {template.tags && template.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1 mb-3">
                                {template.tags.slice(0, 3).map((tag, index) => (
                                  <span 
                                    key={index}
                                    className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded"
                                  >
                                    {tag}
                                  </span>
                                ))}
                                {template.tags.length > 3 && (
                                  <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                                    +{template.tags.length - 3}
                                  </span>
                                )}
                              </div>
                            )}

                            {/* Upload Info */}
                            <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                              <div className="flex items-center gap-1">
                                <User className="w-3 h-3" />
                                <span>{template.uploadedBy || 'You'}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                <span>{formatDate(template.uploadedAt)}</span>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                className="flex-1 text-xs"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleTemplateClick(template);
                                }}
                              >
                                <Eye className="w-3 h-3 mr-1" />
                                Edit
                              </Button>
                              
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteTemplate(template);
                                }}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Delete Confirmation Dialog */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                Confirm Deletion
              </DialogTitle>
            </DialogHeader>
            
            <div className="py-4">
              <p className="text-gray-700">
                Are you sure you want to delete{' '}
                <strong>
                  {deleteType === 'template' ? `template "${itemToDelete?.name}"` : `category "${itemToDelete?.name}"`}
                </strong>?
              </p>
              
              {deleteType === 'category' && (
                <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-700">
                    <strong>Warning:</strong> This will also delete all templates in this category. This action cannot be undone.
                  </p>
                </div>
              )}
              
              <p className="text-sm text-gray-500 mt-2">This action cannot be undone.</p>
            </div>

            <DialogFooter>
              <Button 
                variant="outline" 
                onClick={() => setIsDeleteDialogOpen(false)}
                disabled={isDeleting}
              >
                Cancel
              </Button>
              <Button 
                variant="destructive" 
                onClick={confirmDelete}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default CustomTemplateManager;
