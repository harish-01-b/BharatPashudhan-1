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

interface ProcessingFile {
  file: File;
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress: number;
  error?: string;
}

export default function ImageUpload({ processing, setProcessing }: ImageUploadProps) {
  const { toast } = useToast();
  const [processingFiles, setProcessingFiles] = useState<ProcessingFile[]>([]);

  const processImage = async (file: File, index: number) => {
    if (file.size > 6 * 1024 * 1024) {
      setProcessingFiles(prev => prev.map((pf, i) => 
        i === index ? { ...pf, status: 'error', error: 'File exceeds 10MB limit' } : pf
      ));
      return;
    }

    setProcessingFiles(prev => prev.map((pf, i) => 
      i === index ? { ...pf, status: 'processing', progress: 10 } : pf
    ));
    
    try {
      setProcessingFiles(prev => prev.map((pf, i) => 
        i === index ? { ...pf, progress: 50 } : pf
      ));

      await detectCow(file);
      
      setProcessingFiles(prev => prev.map((pf, i) => 
        i === index ? { ...pf, status: 'completed', progress: 100 } : pf
      ));
    } catch (error) {
      console.error("Processing error:", error);
      setProcessingFiles(prev => prev.map((pf, i) => 
        i === index ? { ...pf, status: 'error', error: 'Processing failed' } : pf
      ));
    }
  };

  const processBatch = async (files: File[]) => {
    if (processing) return;
    
    setProcessing(true);
    
    const initialFiles: ProcessingFile[] = files.map(file => ({
      file,
      status: 'pending' as const,
      progress: 0,
    }));
    
    setProcessingFiles(initialFiles);
    
    toast({
      title: "Batch Processing Started",
      description: `Processing ${files.length} images...`,
    });

    // Process files in parallel batches of 3 to avoid overwhelming the system
    const batchSize = 3;
    for (let i = 0; i < files.length; i += batchSize) {
      const batch = files.slice(i, i + batchSize);
      const batchPromises = batch.map((file, batchIndex) => 
        processImage(file, i + batchIndex)
      );
      await Promise.all(batchPromises);
    }
    
    const completed = initialFiles.filter(f => f.status === 'completed').length;
    const errors = initialFiles.filter(f => f.status === 'error').length;
    
    toast({
      title: "Batch Processing Complete",
      description: `${completed} images processed successfully${errors > 0 ? `, ${errors} failed` : ''}`,
    });
    
    setProcessing(false);
    
    // Clear processing files after 3 seconds
    setTimeout(() => {
      setProcessingFiles([]);
    }, 3000);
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

    if (imageFiles.length === 1) {
      processBatch(imageFiles);
    } else {
      processBatch(imageFiles);
    }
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
      
      {/* Batch Processing Progress */}
      {processingFiles.length > 0 && (
        <div className="space-y-3" data-testid="batch-progress">
          <h4 className="font-medium text-foreground">Processing Progress</h4>
          {processingFiles.map((pf, index) => (
            <div key={index} className="flex items-center space-x-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {pf.file.name}
                </p>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-300 ${
                      pf.status === 'completed' ? 'bg-primary' : 
                      pf.status === 'error' ? 'bg-destructive' : 
                      'bg-accent'
                    }`}
                    style={{ width: `${pf.progress}%` }}
                  />
                </div>
                {pf.error && (
                  <p className="text-xs text-destructive mt-1">{pf.error}</p>
                )}
              </div>
              <div className="flex-shrink-0">
                {pf.status === 'completed' && (
                  <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                    <span className="text-primary-foreground text-xs">✓</span>
                  </div>
                )}
                {pf.status === 'error' && (
                  <div className="w-5 h-5 bg-destructive rounded-full flex items-center justify-center">
                    <span className="text-destructive-foreground text-xs">✗</span>
                  </div>
                )}
                {pf.status === 'processing' && (
                  <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* File Info */}
      <div className="text-sm text-muted-foreground">
        <p className="flex items-center">
          <Info className="mr-2 h-4 w-4" />
          Supported formats: JPG, PNG, WebP (Max 10MB each) • Multiple files supported
        </p>
      </div>
    </div>
  );
}
