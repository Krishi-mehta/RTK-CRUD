// import Header from "../../components/common/Header";
import HeroBanner from "./_component/HeroBanner";
import FeaturesSection from "./_component/FeaturesSection";
import TemplateCategories from "./_component/TemplateCategories";
import Header from "@/components/common/Header";

export default function Home() {
  return (
    <div className="flex min-h-screen">
      <div className="flex-1 flex flex-col">
        <Header/>
        <main className="flex-1 overflow-y-auto">
          <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
            <HeroBanner />
            <FeaturesSection />
            <TemplateCategories />
          </div>
        </main>
      </div>
    </div>
  );
}
