import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Images, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { detectCow } from "@/lib/detection";

interface ImageUploadProps {
  processing: boolean;
  setProcessing: (processing: boolean) => void;
}

export default function ImageUpload({ processing, setProcessing }: ImageUploadProps) {
  const { toast } = useToast();

  const processImage = async (file: File) => {
    if (processing) return;
    
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: `${file.name} exceeds 10MB limit`,
        variant: "destructive",
      });
      return;
    }

    setProcessing(true);
    
    try {
      toast({
        title: "Analyzing Image...",
        description: "Please wait while we detect livestock",
      });

      await detectCow(file);
      
      toast({
        title: "Analysis Complete",
        description: "Check the results below",
      });
    } catch (error) {
      console.error("Processing error:", error);
      toast({
        title: "Processing Error",
        description: "Please try again",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const imageFiles = acceptedFiles.filter(file => 
      file.type.startsWith('image/')
    );
    
    if (imageFiles.length === 0) {
      toast({
        title: "Invalid Files",
        description: "Please drop image files only",
        variant: "destructive",
      });
      return;
    }

    imageFiles.forEach(processImage);
  }, [processing]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.webp']
    },
    multiple: true,
    disabled: processing
  });

  return (
    <div className="space-y-4">
      {/* Drop Zone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 cursor-pointer
          ${isDragActive ? 'drag-over' : 'border-border hover:border-primary hover:bg-muted/50'}
          ${processing ? 'opacity-50 cursor-not-allowed' : ''}
        `}
        data-testid="image-dropzone"
      >
        <input {...getInputProps()} data-testid="file-input" />
        <div className="space-y-4">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
            <Images className="text-muted-foreground text-2xl" />
          </div>
          <div>
            <p className="text-lg font-medium text-foreground">
              {isDragActive ? "Drop images here" : "Drop your images here"}
            </p>
            <p className="text-muted-foreground">or click to browse files</p>
          </div>
          <Button 
            type="button"
            disabled={processing}
            data-testid="button-browse-files"
          >
            Browse Files
          </Button>
        </div>
      </div>
      
      {/* File Info */}
      <div className="text-sm text-muted-foreground">
        <p className="flex items-center">
          <Info className="mr-2 h-4 w-4" />
          Supported formats: JPG, PNG, WebP (Max 10MB each)
        </p>
      </div>
    </div>
  );
}
