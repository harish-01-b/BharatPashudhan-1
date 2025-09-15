import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Video, Camera, Square } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { detectCow } from "@/lib/detection";

interface CameraCaptureProps {
  processing: boolean;
  setProcessing: (processing: boolean) => void;
}

export default function CameraCapture({ processing, setProcessing }: CameraCaptureProps) {
  const [cameraActive, setCameraActive] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } // Prefer back camera
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      
      setStream(mediaStream);
      setCameraActive(true);
      
      toast({
        title: "Camera Started",
        description: "Ready to capture images",
      });
    } catch (error) {
      console.error('Camera error:', error);
      toast({
        title: "Camera Access Denied",
        description: "Please allow camera access to capture images",
        variant: "destructive",
      });
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    
    setCameraActive(false);
    
    toast({
      title: "Camera Stopped",
      description: "",
    });
  };

  const capturePhoto = async () => {
    if (!videoRef.current || processing) return;
    
    setProcessing(true);
    
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        throw new Error('Could not get canvas context');
      }
      
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      
      // Flip the image horizontally to match the preview
      ctx.scale(-1, 1);
      ctx.drawImage(videoRef.current, -canvas.width, 0);
      
      // Convert to blob and create file
      const blob = await new Promise<Blob>((resolve) => {
        canvas.toBlob((blob) => {
          resolve(blob!);
        }, 'image/jpeg', 0.9);
      });
      
      const file = new File([blob], `captured-${Date.now()}.jpg`, { 
        type: 'image/jpeg' 
      });
      
      toast({
        title: "Analyzing Captured Image...",
        description: "Please wait while we detect livestock",
      });

      await detectCow(file);
      
      toast({
        title: "Analysis Complete",
        description: "Check the results below",
      });
    } catch (error) {
      console.error('Capture error:', error);
      toast({
        title: "Capture Failed",
        description: "Please try again",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Camera Preview */}
      {cameraActive && (
        <div 
          id="cameraPreview" 
          className="bg-muted rounded-lg overflow-hidden aspect-video"
          data-testid="camera-preview"
        >
          <video
            ref={videoRef}
            className="w-full h-full object-cover"
            autoPlay
            muted
            playsInline
          />
        </div>
      )}
      
      {/* Camera Controls */}
      <div className="flex gap-3">
        {!cameraActive ? (
          <Button
            onClick={startCamera}
            className="flex-1 bg-secondary text-secondary-foreground hover:bg-secondary/90"
            disabled={processing}
            data-testid="button-start-camera"
          >
            <Video className="mr-2 h-4 w-4" />
            Start Camera
          </Button>
        ) : (
          <>
            <Button
              onClick={capturePhoto}
              className="flex-1 bg-accent text-accent-foreground hover:bg-accent/90"
              disabled={processing}
              data-testid="button-capture-photo"
            >
              <Camera className="mr-2 h-4 w-4" />
              Capture Photo
            </Button>
            <Button
              onClick={stopCamera}
              variant="destructive"
              disabled={processing}
              data-testid="button-stop-camera"
            >
              <Square className="h-4 w-4" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
