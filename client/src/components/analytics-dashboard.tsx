import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Calendar, TrendingUp, Target, Percent } from "lucide-react";
import type { DetectionResult } from "@shared/schema";

export default function AnalyticsDashboard() {
  const { data: results = [], isLoading } = useQuery<DetectionResult[]>({
    queryKey: ['/api/detection-results'],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h3 className="text-2xl font-bold text-foreground">Analytics Dashboard</h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="h-20 bg-muted animate-pulse rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Calculate statistics
  const totalImages = results.length;
  const cowsDetected = results.filter(r => r.detected).length;
  const detectionRate = totalImages > 0 ? (cowsDetected / totalImages) * 100 : 0;
  const avgConfidence = results.length > 0 
    ? results.reduce((sum, r) => sum + r.confidence, 0) / results.length * 100
    : 0;

  // Daily detection data for the last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - i);
    return date.toISOString().split('T')[0];
  }).reverse();

  const dailyData = last7Days.map(date => {
    const dayResults = results.filter(r => 
      new Date(r.createdAt).toISOString().split('T')[0] === date
    );
    return {
      date: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
      total: dayResults.length,
      detected: dayResults.filter(r => r.detected).length,
    };
  });

  // Detection status pie chart data
  const pieData = [
    { name: 'Cow Detected', value: cowsDetected, color: 'hsl(142, 76%, 36%)' },
    { name: 'No Cow', value: totalImages - cowsDetected, color: 'hsl(25, 5%, 45%)' },
  ];

  // Confidence distribution
  const confidenceRanges = [
    { range: '90-100%', count: results.filter(r => r.confidence >= 0.9).length },
    { range: '80-89%', count: results.filter(r => r.confidence >= 0.8 && r.confidence < 0.9).length },
    { range: '70-79%', count: results.filter(r => r.confidence >= 0.7 && r.confidence < 0.8).length },
    { range: '60-69%', count: results.filter(r => r.confidence >= 0.6 && r.confidence < 0.7).length },
    { range: '<60%', count: results.filter(r => r.confidence < 0.6).length },
  ];

  return (
    <div className="space-y-6" data-testid="analytics-dashboard">
      <h3 className="text-2xl font-bold text-foreground">Analytics Dashboard</h3>
      
      {/* Summary Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Images</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="total-images">
              {totalImages}
            </div>
            <p className="text-xs text-muted-foreground">
              Images processed
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cows Detected</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary" data-testid="cows-detected">
              {cowsDetected}
            </div>
            <p className="text-xs text-muted-foreground">
              Successful detections
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Detection Rate</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-accent" data-testid="detection-rate">
              {detectionRate.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Success rate
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Confidence</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-secondary" data-testid="avg-confidence">
              {avgConfidence.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Average confidence
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Daily Activity Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Detection Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="detected" fill="hsl(142, 76%, 36%)" name="Cows Detected" />
                <Bar dataKey="total" fill="hsl(25, 5%, 45%)" name="Total Images" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Detection Status Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Detection Results</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center space-x-4 mt-4">
              {pieData.map((entry) => (
                <div key={entry.name} className="flex items-center space-x-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="text-sm text-muted-foreground">
                    {entry.name}: {entry.value}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Confidence Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Confidence Score Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={confidenceRanges} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="range" type="category" width={60} />
              <Tooltip />
              <Bar dataKey="count" fill="hsl(43, 96%, 56%)" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}