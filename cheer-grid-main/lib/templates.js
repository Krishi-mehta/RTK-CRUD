import { Gift, Heart, Plus, Calendar, Star, Users } from "lucide-react";

export const templates = {
  birthday: [
    { 
      id: 1, 
      name: "Happy Birthday Card", 
      image: "/templates/birthday/Birthday 1.png", 
      tags: ["card", "colorful", "fun"],
      description: "Bright and cheerful birthday card design",
      category: "birthday",
      premium: false
    },
    { 
      id: 2, 
      name: "Birthday Celebration", 
      image: "/templates/birthday/Birthday 2.png", 
      tags: ["premium", "elegant", "party"],
      description: "Elegant birthday celebration template",
      category: "birthday",
      premium: true
    },
    { 
      id: 3, 
      name: "Fun Birthday", 
      image: "/templates/birthday/Birthday 3.png",
      tags: ["fun", "playful", "kids"],
      description: "Fun and playful birthday design",
      category: "birthday",
      premium: false
    },
    { 
      id: 4, 
      name: "Elegant Birthday", 
      image: "/templates/birthday/Birthday 4.png",
      tags: ["elegant", "sophisticated", "adult"],
      description: "Sophisticated birthday card for adults",
      category: "birthday",
      premium: true
    },
    { 
      id: 5, 
      name: "Kids Birthday", 
      image: "/templates/birthday/Birthday 5.png",
      tags: ["kids", "cartoon", "colorful"],
      description: "Colorful cartoon-style birthday card for kids",
      category: "birthday",
      premium: false
    },
    { 
      id: 6, 
      name: "Adult Birthday", 
      image: "/templates/birthday/Birthday 6.png",
      tags: ["adult", "minimal", "classy"],
      description: "Classy and minimal birthday card for adults",
      category: "birthday",
      premium: false
    },
    { 
      id: 7, 
      name: "Birthday Party", 
      image: "/templates/birthday/Birthday 7.png", 
      tags: ["party", "celebration"],
      description: "Birthday party invitation template",
      category: "birthday",
      premium: true
    },
    { 
      id: 8, 
      name: "Sweet Birthday", 
      image: "/templates/birthday/Birthday 8.png",
      tags: ["sweet", "cake"],
      description: "Sweet birthday card with cake theme",
      category: "birthday",
      premium: false
    }
  ],
  
  anniversary: [
    { 
      id: 9, 
      name: "Wedding Anniversary", 
      image: "/templates/anniversary/Work Anniversary 1.png", 
      tags: ["wedding", "romantic", "classic"],
      description: "Classic wedding anniversary celebration",
      category: "anniversary",
      premium: false
    },
    { 
      id: 10, 
      name: "Love Anniversary", 
      image: "/templates/anniversary/Work Anniversary 2.png",
      tags: ["love", "romantic", "premium"],
      description: "Romantic love anniversary design",
      category: "anniversary",
      premium: true
    },
    { 
      id: 11, 
      name: "Golden Anniversary", 
      image: "/templates/anniversary/Work Anniversary 3.png",
      tags: ["golden", "50th", "luxury"],
      description: "Luxurious golden anniversary template",
      category: "anniversary",
      premium: true
    },
    { 
      id: 12, 
      name: "Silver Anniversary", 
      image: "/templates/anniversary/Work Anniversary 4.png", 
      tags: ["silver", "25th", "elegant"],
      description: "Elegant silver anniversary design",
      category: "anniversary",
      premium: true
    },
    { 
      id: 13, 
      name: "Modern Anniversary", 
      image: "/templates/anniversary/Work Anniversary 5.png", 
      tags: ["modern", "contemporary", "stylish"],
      description: "Modern and contemporary anniversary card",
      category: "anniversary",
      premium: false
    },
    { 
      id: 14, 
      name: "Classic Anniversary", 
      image: "/templates/anniversary/Work Anniversary 6.png",
      tags: ["classic", "timeless", "traditional"],
      description: "Timeless classic anniversary design",
      category: "anniversary",
      premium: false
    },
    { 
      id: 15, 
      name: "Romantic Anniversary", 
      image: "/templates/anniversary/Work Anniversary 7.png",
      tags: ["romantic", "hearts", "love"],
      description: "Romantic anniversary with hearts design",
      category: "anniversary",
      premium: false
    },
    { 
      id: 16, 
      name: "Vintage Anniversary", 
      image: "/templates/anniversary/Work Anniversary 8.png",
      tags: ["vintage", "retro", "classic"],
      description: "Vintage style anniversary design",
      category: "anniversary",
      premium: true
    },
  ]
};

export const categories = [
  {
    id: 'birthday',
    name: 'Birthday Templates',
    description: 'Create amazing birthday cards and invitations',
    icon: Gift,
    color: 'bg-gradient-to-br from-pink-500 to-purple-600',
    count: templates.birthday.length
  },
  {
    id: 'anniversary',
    name: 'Anniversary Templates',
    description: 'Celebrate love with beautiful anniversary designs',
    icon: Heart,
    color: 'bg-gradient-to-br from-red-500 to-pink-600',
    count: templates.anniversary.length
  },
  {
    id: 'custom',
    name: 'Custom Template',
    description: 'Upload your own template and start creating',
    icon: Plus,
    color: 'bg-gradient-to-br from-blue-500 to-cyan-600',
    count: 0
  }
];

// Store for custom templates and categories
let customCategories = [];
let customTemplates = {};

// **NEW FUNCTIONS FOR CUSTOM TEMPLATE UPLOAD FUNCTIONALITY**

// Function to create a new category dynamically
export const createNewCategory = async (categoryData) => {
  const newCategory = {
    id: categoryData.id || categoryData.name.toLowerCase().replace(/\s+/g, '-'),
    name: categoryData.name,
    description: categoryData.description || `Custom ${categoryData.name} template collection`,
    icon: categoryData.icon || Plus,
    color: categoryData.color || 'bg-gradient-to-br from-green-500 to-blue-600',
    count: 0,
    custom: true, // Mark as user-created category
    createdAt: new Date().toISOString(),
    createdBy: categoryData.createdBy || 'user'
  };

  // Add to custom categories array
  customCategories.push(newCategory);
  
  // Initialize empty templates array for this category
  customTemplates[newCategory.id] = [];

  // In production, you'd save this to your database/API
  // await saveToDatabase('categories', newCategory);
  
  console.log('New category created:', newCategory);
  return newCategory;
};

// Function to add a custom template to a category
export const addCustomTemplate = async (categoryId, templateData) => {
  // Ensure template has required properties
  const template = {
    id: templateData.id || Date.now(), // Generate unique ID if not provided
    name: templateData.name,
    image: templateData.image,
    tags: templateData.tags || [],
    description: templateData.description || '',
    category: categoryId,
    premium: templateData.premium || false,
    custom: true, // Mark as user-uploaded template
    uploadedBy: templateData.uploadedBy || 'user',
    uploadedAt: new Date().toISOString()
  };

  // Initialize category templates array if it doesn't exist
  if (!customTemplates[categoryId]) {
    customTemplates[categoryId] = [];
  }

  // Add template to the category
  customTemplates[categoryId].push(template);

  // Update category count
  const customCategory = customCategories.find(cat => cat.id === categoryId);
  if (customCategory) {
    customCategory.count += 1;
  }

  // Also update original categories count if it exists
  const originalCategory = categories.find(cat => cat.id === categoryId);
  if (originalCategory) {
    originalCategory.count += 1;
  }

  // In production, save to database/API
  // await saveToDatabase('templates', template);
  
  console.log('Template added to category:', categoryId, template);
  return template;
};

// Updated function to get all categories (including custom ones)
export const getAllCategories = () => {
  return [...categories, ...customCategories];
};

// Updated function to get templates by category (including custom ones)
export const getTemplatesByCategory = (categoryId) => {
  const originalTemplates = templates[categoryId] || [];
  const customCategoryTemplates = customTemplates[categoryId] || [];
  return [...originalTemplates, ...customCategoryTemplates];
};

// Updated function to get all templates (including custom ones)
export const getAllTemplates = () => {
  const allOriginalTemplates = Object.values(templates).flat();
  const allCustomTemplates = Object.values(customTemplates).flat();
  return [...allOriginalTemplates, ...allCustomTemplates];
};

// Function to get only custom templates
export const getCustomTemplates = () => {
  return Object.values(customTemplates).flat();
};

// Function to get only custom categories
export const getCustomCategories = () => {
  return customCategories;
};

// Function to check if a category exists
export const categoryExists = (categoryId) => {
  const allCategories = getAllCategories();
  return allCategories.some(category => category.id === categoryId);
};

// Function to get category by ID (including custom categories)
export const getCategoryById = (categoryId) => {
  const allCategories = getAllCategories();
  return allCategories.find(category => category.id === categoryId);
};

// Function to validate template data before upload
export const validateTemplateData = (templateData) => {
  const errors = [];
  
  if (!templateData.name || templateData.name.trim().length === 0) {
    errors.push('Template name is required');
  }
  
  if (!templateData.image) {
    errors.push('Template image is required');
  }
  
  if (!templateData.category) {
    errors.push('Template category is required');
  }
  
  if (templateData.name && templateData.name.length > 100) {
    errors.push('Template name must be less than 100 characters');
  }
  
  if (templateData.description && templateData.description.length > 500) {
    errors.push('Template description must be less than 500 characters');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Updated helper functions to include custom templates
export const getTemplateById = (templateId) => {
  // Check in original templates first
  for (const category in templates) {
    const template = templates[category].find(t => t.id === parseInt(templateId));
    if (template) {
      return { ...template, category };
    }
  }
  
  // Then check in custom templates
  for (const category in customTemplates) {
    const template = customTemplates[category].find(t => t.id === parseInt(templateId));
    if (template) {
      return { ...template, category };
    }
  }
  
  return null;
};

export const getTemplatesByTag = (tag) => {
  return getAllTemplates().filter(template => 
    template.tags.includes(tag.toLowerCase())
  );
};

export const getPremiumTemplates = () => {
  return getAllTemplates().filter(template => template.premium);
};

export const getFreeTemplates = () => {
  return getAllTemplates().filter(template => !template.premium);
};

export const searchTemplates = (query) => {
  const searchTerm = query.toLowerCase();
  return getAllTemplates().filter(template => 
    template.name.toLowerCase().includes(searchTerm) ||
    template.description.toLowerCase().includes(searchTerm) ||
    template.tags.some(tag => tag.toLowerCase().includes(searchTerm))
  );
};

export const deleteCustomTemplate = async (templateId, categoryId) => {
  if (customTemplates[categoryId]) {
    const templateIndex = customTemplates[categoryId].findIndex(t => t.id === templateId);
    if (templateIndex !== -1) {
      // Remove template from array
      const deletedTemplate = customTemplates[categoryId].splice(templateIndex, 1)[0];
      
      // Update category count
      const customCategory = customCategories.find(cat => cat.id === categoryId);
      if (customCategory && customCategory.count > 0) {
        customCategory.count -= 1;
      }
      
      // Also update original categories count if it exists
      const originalCategory = categories.find(cat => cat.id === categoryId);
      if (originalCategory && originalCategory.count > 0) {
        originalCategory.count -= 1;
      }
      
      // In production, delete from database/API
      // await deleteFromDatabase('templates', templateId);
      
      console.log('Template deleted:', deletedTemplate);
      return deletedTemplate;
    }
  }
  return null;
};

// Function to delete a custom category (and all its templates)
export const deleteCustomCategory = async (categoryId) => {
  const categoryIndex = customCategories.findIndex(cat => cat.id === categoryId);
  if (categoryIndex !== -1) {
    // Remove category
    const deletedCategory = customCategories.splice(categoryIndex, 1)[0];
    
    // Remove all templates in this category
    delete customTemplates[categoryId];
    
    // In production, delete from database/API
    // await deleteFromDatabase('categories', categoryId);
    // await deleteFromDatabase('templates', { category: categoryId });
    
    console.log('Category and its templates deleted:', deletedCategory);
    return deletedCategory;
  }
  return null;
};

// Function to get templates by user (for multi-user systems)
export const getTemplatesByUser = (userId) => {
  return getCustomTemplates().filter(template => template.uploadedBy === userId);
};

export const getAllTemplatesWithCustom = () => {
  const allOriginalTemplates = Object.values(templates).flat();
  const allCustomTemplates = Object.values(customTemplates).flat();
  return [...allOriginalTemplates, ...allCustomTemplates];
};