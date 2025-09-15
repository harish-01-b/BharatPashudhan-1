import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest, queryClient } from "./queryClient";
import type { InsertDetectionResult } from "@shared/schema";

export async function detectCow(file: File): Promise<void> {
  // Create object URL for the image
  const imageUrl = URL.createObjectURL(file);
  
  try {
    // Call the cow detection API
    const response = await apiRequest('POST', '/api/detect-cow', {
      fileName: file.name,
    });
    
    const detectionData = await response.json();
    
    // Create detection result record
    const resultData: InsertDetectionResult = {
      imageUrl,
      fileName: file.name,
      fileSize: file.size / 1024 / 1024, // Convert to MB
      detected: detectionData.detected,
      confidence: detectionData.confidence,
      message: detectionData.message,
    };
    
    // Save to storage
    await apiRequest('POST', '/api/detection-results', resultData);
    
    // Invalidate cache to refresh results
    queryClient.invalidateQueries({ queryKey: ['/api/detection-results'] });
    
  } catch (error) {
    // Clean up object URL on error
    URL.revokeObjectURL(imageUrl);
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
