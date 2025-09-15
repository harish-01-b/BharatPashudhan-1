import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, FileText, FileSpreadsheet } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { DetectionResult } from "@shared/schema";

export default function ExportFunctionality() {
  const { toast } = useToast();
  const { data: results = [] } = useQuery<DetectionResult[]>({
    queryKey: ['/api/detection-results'],
  });

  const exportToCSV = () => {
    if (results.length === 0) {
      toast({
        title: "No Data",
        description: "No detection results available to export",
        variant: "destructive",
      });
      return;
    }

    const headers = [
      'ID',
      'File Name',
      'File Size (MB)',
      'MIME Type',
      'Detected',
      'Confidence (%)',
      'Message',
      'Timestamp',
      'Location (Lat)',
      'Location (Long)',
      'Image Width',
      'Image Height',
      'Breed'
    ];

    const csvData = results.map(result => [
      result.id,
      result.fileName,
      result.fileSize.toFixed(2),
      result.mimeType,
      result.detected ? 'Yes' : 'No',
      (result.confidence * 100).toFixed(1),
      result.message,
      new Date(result.createdAt).toISOString(),
      result.metadata?.location?.latitude || '',
      result.metadata?.location?.longitude || '',
      result.metadata?.cameraSettings?.width || '',
      result.metadata?.cameraSettings?.height || '',
      result.metadata?.breed || ''
    ]);

    const csvContent = [headers, ...csvData]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `livestock-detection-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "CSV Export Complete",
      description: `Exported ${results.length} detection results`,
    });
  };

  const generatePDFReport = () => {
    if (results.length === 0) {
      toast({
        title: "No Data",
        description: "No detection results available to export",
        variant: "destructive",
      });
      return;
    }

    // Calculate statistics
    const totalImages = results.length;
    const cowsDetected = results.filter(r => r.detected).length;
    const detectionRate = (cowsDetected / totalImages) * 100;
    const avgConfidence = results.reduce((sum, r) => sum + r.confidence, 0) / results.length * 100;

    // Create HTML report
    const reportHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Livestock Detection Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; }
          .header { text-align: center; margin-bottom: 30px; }
          .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 30px; }
          .stat-card { border: 1px solid #ddd; padding: 20px; text-align: center; border-radius: 8px; }
          .stat-value { font-size: 2em; font-weight: bold; color: #2563eb; }
          .stat-label { color: #666; margin-top: 5px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
          th { background-color: #f8f9fa; font-weight: bold; }
          tr:nth-child(even) { background-color: #f8f9fa; }
          .detected { color: #059669; font-weight: bold; }
          .not-detected { color: #dc2626; }
          .footer { margin-top: 30px; text-align: center; color: #666; font-size: 0.9em; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>भारत पशुधन - Livestock Detection Report</h1>
          <p>Generated on ${new Date().toLocaleDateString()}</p>
        </div>
        
        <div class="stats">
          <div class="stat-card">
            <div class="stat-value">${totalImages}</div>
            <div class="stat-label">Total Images</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${cowsDetected}</div>
            <div class="stat-label">Cows Detected</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${detectionRate.toFixed(1)}%</div>
            <div class="stat-label">Detection Rate</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${avgConfidence.toFixed(1)}%</div>
            <div class="stat-label">Avg Confidence</div>
          </div>
        </div>

        <h2>Detection Results</h2>
        <table>
          <thead>
            <tr>
              <th>File Name</th>
              <th>Detection Status</th>
              <th>Confidence</th>
              <th>File Size</th>
              <th>Date & Time</th>
              <th>Location</th>
            </tr>
          </thead>
          <tbody>
            ${results.map(result => `
              <tr>
                <td>${result.fileName}</td>
                <td class="${result.detected ? 'detected' : 'not-detected'}">
                  ${result.detected ? '✓ Cow Detected' : '✗ No Cow'}
                </td>
                <td>${(result.confidence * 100).toFixed(1)}%</td>
                <td>${result.fileSize.toFixed(2)} MB</td>
                <td>${new Date(result.createdAt).toLocaleString()}</td>
                <td>
                  ${result.metadata?.location ? 
                    `${result.metadata.location.latitude.toFixed(4)}, ${result.metadata.location.longitude.toFixed(4)}` 
                    : 'N/A'}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="footer">
          <p>This report was generated by Bharat Pashudhan AI Detection System</p>
        </div>
      </body>
      </html>
    `;

    // Create and download PDF (using browser print)
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(reportHTML);
      printWindow.document.close();
      printWindow.focus();
      
      // Auto-trigger print dialog
      setTimeout(() => {
        printWindow.print();
      }, 250);
    }

    toast({
      title: "PDF Report Generated",
      description: "Report opened in new window. Use browser's print function to save as PDF",
    });
  };

  return (
    <div className="space-y-6" data-testid="export-functionality">
      <h3 className="text-2xl font-bold text-foreground">Export Data</h3>
      
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileSpreadsheet className="h-5 w-5" />
              <span>CSV Export</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              Export all detection results as a CSV file for analysis in spreadsheet applications.
            </p>
            <div className="text-sm text-muted-foreground">
              <strong>Includes:</strong> File details, detection results, confidence scores, 
              timestamps, location data, and image metadata.
            </div>
            <Button 
              onClick={exportToCSV}
              disabled={results.length === 0}
              className="w-full"
              data-testid="button-export-csv"
            >
              <Download className="mr-2 h-4 w-4" />
              Export to CSV
            </Button>
            {results.length === 0 && (
              <p className="text-xs text-muted-foreground">
                No data available to export
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="h-5 w-5" />
              <span>PDF Report</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              Generate a comprehensive PDF report with statistics and detection results.
            </p>
            <div className="text-sm text-muted-foreground">
              <strong>Includes:</strong> Summary statistics, detection rate analysis, 
              detailed results table, and professional formatting.
            </div>
            <Button 
              onClick={generatePDFReport}
              disabled={results.length === 0}
              variant="secondary"
              className="w-full"
              data-testid="button-export-pdf"
            >
              <FileText className="mr-2 h-4 w-4" />
              Generate PDF Report
            </Button>
            {results.length === 0 && (
              <p className="text-xs text-muted-foreground">
                No data available to export
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Export Statistics */}
      {results.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Export Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-primary">
                  {results.length}
                </div>
                <div className="text-sm text-muted-foreground">
                  Total Records
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold text-accent">
                  {results.filter(r => r.detected).length}
                </div>
                <div className="text-sm text-muted-foreground">
                  Positive Detections
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold text-secondary">
                  {results.filter(r => r.metadata?.location).length}
                </div>
                <div className="text-sm text-muted-foreground">
                  With Location Data
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}