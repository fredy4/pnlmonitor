import { useState } from "react";
import { Upload, FileSpreadsheet } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function PnLCalculator() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const processFile = async () => {
    if (!file) return;
    
    setUploading(true);
    // TODO: Implement Excel file processing logic
    await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate processing
    setUploading(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">PnL Calculator</h1>
        <p className="text-muted-foreground">Upload Excel files to calculate your profit and loss</p>
      </div>

      <Card className="border-border bg-trading-panel">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            Excel File Upload
          </CardTitle>
          <CardDescription>
            Upload an Excel file containing your trading data with the following columns:
            End Date Equity, Start Date Equity, Total Deposits & Withdrawals, Total Credits
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="excel-file">Excel File</Label>
            <div className="flex items-center gap-2">
              <Input
                id="excel-file"
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileUpload}
                className="flex-1"
              />
              <Button
                onClick={processFile}
                disabled={!file || uploading}
                className="min-w-[100px]"
              >
                {uploading ? (
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Processing
                  </div>
                ) : (
                  <>
                    <Upload className="h-4 w-4 mr-2" />
                    Process
                  </>
                )}
              </Button>
            </div>
          </div>

          {file && (
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm font-medium">Selected File:</p>
              <p className="text-sm text-muted-foreground">{file.name}</p>
              <p className="text-xs text-muted-foreground">
                Size: {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-border bg-trading-panel">
        <CardHeader>
          <CardTitle>Required Data Format</CardTitle>
          <CardDescription>
            Your Excel file should contain the following columns:
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-medium">End Date Equity</h4>
                <p className="text-sm text-muted-foreground">
                  The account equity at the end of the period
                </p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-medium">Start Date Equity</h4>
                <p className="text-sm text-muted-foreground">
                  The account equity at the start of the period
                </p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-medium">Total Deposits & Withdrawals</h4>
                <p className="text-sm text-muted-foreground">
                  Net deposits and withdrawals during the period
                </p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-medium">Total Credits</h4>
                <p className="text-sm text-muted-foreground">
                  Total credits received during the period
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}