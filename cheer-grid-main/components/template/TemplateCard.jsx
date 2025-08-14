// components/template/TemplateCard.jsx
"use client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Loader2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";

const TemplateCard = ({ 
  template, 
  onClick, 
  className = "",
  showCategory = false,
  size = "default"
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef();

  // Intersection Observer for lazy loading
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { 
        threshold: 0.1,
        rootMargin: '50px'
      }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const handleClick = () => {
    if (onClick) {
      onClick(template);
    }
  };

  const handleImageLoad = () => {
    setImageLoaded(true);
    setImageError(false);
  };

  const handleImageError = () => {
    setImageError(true);
    setImageLoaded(true);
  };

  return (
    <Card 
      ref={cardRef}
      className={`cursor-pointer hover:shadow-lg transition-all duration-200 group border hover:border-purple-300 ${className}`}
      onClick={handleClick}
    >
      <div className="aspect-square bg-gray-50 rounded-t-lg relative overflow-hidden">
        {/* Loading Skeleton */}
        {!imageLoaded && isVisible && (
          <div className="w-full h-full bg-gray-200 animate-pulse flex items-center justify-center">
            <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
          </div>
        )}

        {/* Template Image - Only load when visible */}
        {isVisible && template.image && !imageError ? (
          <img 
            src={template.image}
            alt={template.name}
            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-200 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            loading="lazy"
            onLoad={handleImageLoad}
            onError={handleImageError}
            style={{ 
              transition: 'opacity 0.3s ease-in-out'
            }}
          />
        ) : isVisible && (imageError || !template.image) ? (
          <div className="w-full h-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center">
            <span className="text-white font-medium text-center px-2 text-sm">
              {template.name}
            </span>
          </div>
        ) : null}
        
        {/* Premium Badge */}
        {/* {template.premium && imageLoaded && (
          <Badge className="absolute top-2 right-2 bg-yellow-500 text-black text-xs">
            <Star className="w-3 h-3 mr-1" />
            Pro
          </Badge>
        )} */}

        {/* Category Badge */}
        {showCategory && template.category && imageLoaded && (
          <Badge className="absolute top-2 left-2 bg-white/90 text-gray-700 text-xs">
            {template.category}
          </Badge>
        )}

        {/* Hover Overlay */}
        {imageLoaded && (
          <div className="absolute inset-0 bg-purple-600/10 opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center">
            <div className="bg-white/90 px-3 py-1 rounded-full text-purple-600 text-sm font-medium">
              Select Template
            </div>
          </div>
        )}
      </div>
      
      {/* Template Info */}
      <CardContent className="p-3">
        <h3 className="text-sm font-medium text-center group-hover:text-purple-600 transition-colors duration-200 truncate mb-1">
          {template.name}
        </h3>
        {template.description && (
          <p className="text-xs text-gray-500 text-center line-clamp-2">
            {template.description}
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default TemplateCard;
