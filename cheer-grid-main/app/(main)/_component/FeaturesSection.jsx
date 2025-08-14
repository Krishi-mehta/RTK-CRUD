"use client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Gift, Sparkles, Calendar, Star } from "lucide-react";

const FeaturesSection = () => {
  return (
    <section className="py-16 container mx-auto px-4">
      <div className="text-center mb-12">
        <Badge variant="outline" className="mb-4 text-sm px-4 py-2">
          <Star className="mr-2 h-4 w-4" />
          Features
        </Badge>
        <h2 className="text-4xl font-bold mb-4">Why Choose Our Template Editor?</h2>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Professional-grade tools with simple, intuitive interface
        </p>
      </div>
      
      <div className="grid md:grid-cols-3 gap-8 mb-16">
        <Card className="text-center border-0 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader>
            <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
              <Sparkles className="h-8 w-8 text-blue-600" />
            </div>
            <CardTitle>AI-Powered Alignment</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription className="text-base">
              Automatically detect faces and perfectly align them with template designs using advanced AI technology.
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="text-center border-0 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader>
            <div className="w-16 h-16 mx-auto mb-4 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
              <Gift className="h-8 w-8 text-green-600" />
            </div>
            <CardTitle>Rich Template Library</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription className="text-base">
              Choose from hundreds of professionally designed templates for birthdays, anniversaries, and more.
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="text-center border-0 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader>
            <div className="w-16 h-16 mx-auto mb-4 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center">
              <Calendar className="h-8 w-8 text-purple-600" />
            </div>
            <CardTitle>Easy Customization</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription className="text-base">
              Add text, adjust colors, and personalize every element with our intuitive drag-and-drop editor.
            </CardDescription>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default FeaturesSection;
