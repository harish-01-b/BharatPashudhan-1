import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest, queryClient } from "./queryClient";
import type { InsertDetectionResult } from "@shared/schema";

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function getImageMetadata(file: File) {
  const metadata: any = {
    timestamp: new Date().toISOString(),
    cameraSettings: {
      width: 0,
      height: 0,
    },
  };

  // Try to get image dimensions
  try {
    const imageUrl = URL.createObjectURL(file);
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = imageUrl;
    });
    
    metadata.cameraSettings.width = img.naturalWidth;
    metadata.cameraSettings.height = img.naturalHeight;
    
    URL.revokeObjectURL(imageUrl);
  } catch (error) {
    console.log('Could not extract image dimensions:', error);
  }

  // Try to get geolocation if available
  if ('geolocation' in navigator) {
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          timeout: 5000,
          enableHighAccuracy: false,
        });
      });
      
      metadata.location = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
    } catch (error) {
      // Geolocation failed or not permitted, continue without location
      console.log('Geolocation not available:', error);
    }
  }

  return metadata;
}

export async function detectCow(file: File): Promise<void> {
  try {
    // Convert image to base64 data URL
    const imageData = await fileToDataUrl(file);
    
    // Call the cow detection API
    const response = await apiRequest('POST', '/api/detect-cow', {
      fileName: file.name,
    });
    
    const detectionData = await response.json();
    
    // Get image metadata
    const imageMetadata = await getImageMetadata(file);
    
    // Enhance metadata with AI results
    if (detectionData.breed) {
      imageMetadata.breed = detectionData.breed;
    }
    
    // Create detection result record
    const resultData: InsertDetectionResult = {
      imageData,
      fileName: file.name,
      fileSize: file.size / 1024 / 1024, // Convert to MB
      mimeType: file.type || 'application/octet-stream',
      detected: detectionData.detected,
      confidence: detectionData.confidence,
      message: detectionData.breed ? 
        `${detectionData.message} (${detectionData.breed})` : 
        detectionData.message,
      metadata: imageMetadata,
    };
    
    // Save to storage
    await apiRequest('POST', '/api/detection-results', resultData);
    
    // Invalidate cache to refresh results
    queryClient.invalidateQueries({ queryKey: ['/api/detection-results'] });
    
  } catch (error) {
    throw error;
  }
}

// Hook for using detection mutation
export function useDetectCow() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: detectCow,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/detection-results'] });
    },
  });
}
