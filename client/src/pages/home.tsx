import { Shield, Dog } from "lucide-react";
import CowDetection from "@/components/cow-detection";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Dog className="text-primary-foreground text-xl" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-primary" data-testid="app-title">
                  भारत पशुधन
                </h1>
                <p className="text-sm text-muted-foreground font-medium">
                  Bharat Pashudhan
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden md:flex items-center space-x-2 text-sm text-muted-foreground">
                <Shield className="text-primary" />
                <span>AI-Powered Livestock Detection</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-foreground mb-4">
            Livestock Detection System
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Upload images or capture live photos of your livestock for instant
            AI-powered detection and analysis. Our advanced system helps you
            monitor and manage your cattle efficiently.
          </p>
        </div>

        {/* Dog Detection Component */}
        <CowDetection />
      </main>
    </div>
  );
}
