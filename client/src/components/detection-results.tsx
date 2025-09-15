import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { DetectionResult } from "@shared/schema";

export default function DetectionResults() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: results = [], isLoading } = useQuery<DetectionResult[]>({
    queryKey: ['/api/detection-results'],
  });

  const clearAllMutation = useMutation({
    mutationFn: () => apiRequest('DELETE', '/api/detection-results'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/detection-results'] });
      toast({
        title: "Results Cleared",
        description: "All detection results have been removed",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to clear results",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-bold text-foreground">Detection Results</h3>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <div className="aspect-video bg-muted animate-pulse" />
              <CardContent className="p-4">
                <div className="space-y-2">
                  <div className="h-4 bg-muted rounded animate-pulse" />
                  <div className="h-3 bg-muted rounded animate-pulse w-3/4" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="detection-results">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-foreground">Detection Results</h3>
        {results.length > 0 && (
          <Button
            variant="ghost"
            onClick={() => clearAllMutation.mutate()}
            disabled={clearAllMutation.isPending}
            data-testid="button-clear-all"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Clear All
          </Button>
        )}
      </div>
      
      {results.length === 0 ? (
        <div className="text-center py-12" data-testid="no-results">
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="text-muted-foreground text-2xl" />
          </div>
          <h4 className="text-lg font-medium text-foreground mb-2">
            No Images Processed Yet
          </h4>
          <p className="text-muted-foreground">
            Upload or capture images to see detection results here
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="results-grid">
          {results.map((result) => (
            <Card 
              key={result.id} 
              className="overflow-hidden fade-in"
              data-testid={`detection-result-${result.id}`}
            >
              <div className="aspect-video bg-muted">
                <img
                  src={result.imageData}
                  alt={result.fileName}
                  className="w-full h-full object-cover"
                />
              </div>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-foreground truncate">
                    {result.fileName}
                  </h4>
                  <span className="text-xs text-muted-foreground">
                    {result.fileSize.toFixed(2)} MB
                  </span>
                </div>
                
                <div className="flex items-center space-x-3 mb-3">
                  <div className="flex items-center space-x-2">
                    <div 
                      className={`w-3 h-3 rounded-full ${
                        result.detected ? 'bg-primary' : 'bg-muted-foreground'
                      }`}
                    />
                    <span 
                      className={`text-sm font-medium ${
                        result.detected ? 'text-primary' : 'text-muted-foreground'
                      }`}
                      data-testid={`detection-status-${result.id}`}
                    >
                      {result.message}
                    </span>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Confidence</span>
                    <span 
                      className="font-medium"
                      data-testid={`confidence-score-${result.id}`}
                    >
                      {(result.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-500 ${
                        result.detected ? 'bg-primary' : 'bg-muted-foreground'
                      }`}
                      style={{ width: `${result.confidence * 100}%` }}
                    />
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(result.createdAt).toLocaleString()}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
