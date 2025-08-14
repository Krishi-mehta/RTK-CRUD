"use client";
import { Button } from "@/components/ui/button";
import { Sparkles, Play, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

const HeroBanner = () => {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleStartDesigning = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      router.push('/templates');
    }, 1000);
  };

  return (
    <section className="relative py-20 md:py-24 bg-white">
      {/* Simple background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-purple-50/50 to-white"></div>
      
      <div className="relative container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center">
          {/* Clean badge */}
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-purple-100 text-purple-700 text-sm font-medium mb-8">
            <Sparkles className="w-4 h-4 mr-2" />
            Design Templates, Simplified
          </div>
          
          {/* Main heading - cleaner typography */}
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-[1.1]">
            Professional design tools made{" "}
            <span className="text-purple-600">accessible</span>
          </h1>
          
          {/* Simpler subtitle */}
          <p className="text-xl text-gray-600 mb-10 leading-relaxed">
            Create beautiful templates for any occasion in minutes, not hours.
          </p>
          
          {/* Clean button group */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              size="lg"
              onClick={handleStartDesigning}
              disabled={loading}
              className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-4 text-base font-medium rounded-xl shadow-lg hover:shadow-xl transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  Start Designing
                </>
              )}
            </Button>
            
            <Button 
              variant="ghost" 
              size="lg"
              className="text-gray-600 hover:text-gray-900 px-6 py-4 text-base"
            >
              <Play className="w-4 h-4 mr-2" />
              Watch Demo
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;
