import { useState } from "react";
import ImageUpload from "./image-upload.tsx";
import CameraCapture from "./camera-capture.tsx";
import DetectionResults from "./detection-results.tsx";
import AnalyticsDashboard from "./analytics-dashboard.tsx";
import ExportFunctionality from "./export-functionality.tsx";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  CloudUpload, 
  Camera, 
  Brain, 
  Search, 
  Percent, 
  Zap, 
  Smartphone, 
  Lightbulb,
  BarChart3,
  History,
  Download
} from "lucide-react";

export interface DetectionData {
  id: string;
  imageUrl: string;
  fileName: string;
  fileSize: number;
  detected: boolean;
  confidence: number;
  message: string;
  timestamp: string;
}

export default function CowDetection() {
  const [processing, setProcessing] = useState(false);

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-2 gap-8 mb-12">
        {/* Upload and Camera Section */}
        <div className="space-y-6">
          {/* Image Upload */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
                <CloudUpload className="text-primary mr-3" />
                Upload Image
              </h3>
              <ImageUpload 
                processing={processing} 
                setProcessing={setProcessing} 
              />
            </CardContent>
          </Card>

          {/* Camera Capture */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
                <Camera className="text-secondary mr-3" />
                Camera Capture
              </h3>
              <CameraCapture 
                processing={processing} 
                setProcessing={setProcessing} 
              />
            </CardContent>
          </Card>
        </div>

        {/* Information Section */}
        <div className="space-y-6">
          {/* Detection Features */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
                <Brain className="text-accent mr-3" />
                Detection Features
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <Search className="text-primary text-sm" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">Cow Detection</h4>
                    <p className="text-sm text-muted-foreground">
                      Automatically identifies cattle in uploaded images with high accuracy
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-secondary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <Percent className="text-secondary text-sm" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">Confidence Score</h4>
                    <p className="text-sm text-muted-foreground">
                      Provides confidence percentage for each detection result
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-accent/10 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <Zap className="text-accent text-sm" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">Real-time Processing</h4>
                    <p className="text-sm text-muted-foreground">
                      Instant analysis as soon as images are uploaded or captured
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <Smartphone className="text-primary text-sm" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">Mobile Optimized</h4>
                    <p className="text-sm text-muted-foreground">
                      Works seamlessly on smartphones and tablets for field use
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tips */}
          <div className="bg-muted rounded-lg p-6">
            <h4 className="font-medium text-foreground mb-3 flex items-center">
              <Lightbulb className="text-accent mr-2" />
              Tips for Better Detection
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start space-x-2">
                <span className="text-primary mt-1">•</span>
                <span>Ensure good lighting and clear visibility of the animal</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-primary mt-1">•</span>
                <span>Capture full body or clear profile shots when possible</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-primary mt-1">•</span>
                <span>Avoid heavily blurred or low-resolution images</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-primary mt-1">•</span>
                <span>Multiple angles can improve detection accuracy</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Tabbed Content */}
      <Tabs defaultValue="detection" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="detection" className="flex items-center space-x-2">
            <Search className="h-4 w-4" />
            <span>Detection</span>
          </TabsTrigger>
          <TabsTrigger value="results" className="flex items-center space-x-2">
            <History className="h-4 w-4" />
            <span>Results</span>
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center space-x-2">
            <BarChart3 className="h-4 w-4" />
            <span>Analytics</span>
          </TabsTrigger>
          <TabsTrigger value="export" className="flex items-center space-x-2">
            <Download className="h-4 w-4" />
            <span>Export</span>
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="detection" className="space-y-0">
          <div className="text-center py-8">
            <h4 className="text-lg font-medium text-foreground mb-2">
              Ready for Detection
            </h4>
            <p className="text-muted-foreground">
              Use the upload or camera features above to start detecting livestock
            </p>
          </div>
        </TabsContent>
        
        <TabsContent value="results">
          <DetectionResults />
        </TabsContent>
        
        <TabsContent value="analytics">
          <AnalyticsDashboard />
        </TabsContent>
        
        <TabsContent value="export">
          <ExportFunctionality />
        </TabsContent>
      </Tabs>
    </div>
  );
}
