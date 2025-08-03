import { useState } from "react";
import { Upload, FileSpreadsheet } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function PnLCalculator() {
  const [startEquityFile, setStartEquityFile] = useState<File | null>(null);
  const [endEquityFile, setEndEquityFile] = useState<File | null>(null);
  const [depositsFile, setDepositsFile] = useState<File | null>(null);
  const [creditsFile, setCreditsFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState<{[key: string]: boolean}>({});

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>, type: 'startEquity' | 'endEquity' | 'deposits' | 'credits') => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      switch(type) {
        case 'startEquity':
          setStartEquityFile(selectedFile);
          break;
        case 'endEquity':
          setEndEquityFile(selectedFile);
          break;
        case 'deposits':
          setDepositsFile(selectedFile);
          break;
        case 'credits':
          setCreditsFile(selectedFile);
          break;
      }
    }
  };

  const processFile = async (type: 'startEquity' | 'endEquity' | 'deposits' | 'credits') => {
    let file;
    switch(type) {
      case 'startEquity':
        file = startEquityFile;
        break;
      case 'endEquity':
        file = endEquityFile;
        break;
      case 'deposits':
        file = depositsFile;
        break;
      case 'credits':
        file = creditsFile;
        break;
    }
    
    if (!file) return;
    
    setUploading(prev => ({...prev, [type]: true}));
    // TODO: Implement Excel file processing logic
    await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate processing
    setUploading(prev => ({...prev, [type]: false}));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">PnL Calculator</h1>
        <p className="text-muted-foreground">Upload Excel files to calculate your profit and loss</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Start Date Equity Upload */}
        <Card className="border-border bg-trading-panel">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5" />
              Start Date Equity
            </CardTitle>
            <CardDescription>
              Upload Excel file with start date equity information
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="start-equity-file">Excel File</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="start-equity-file"
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={(e) => handleFileUpload(e, 'startEquity')}
                  className="flex-1"
                />
                <Button
                  onClick={() => processFile('startEquity')}
                  disabled={!startEquityFile || uploading.startEquity}
                  size="sm"
                >
                  {uploading.startEquity ? (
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

            {startEquityFile && (
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm font-medium">Selected File:</p>
                <p className="text-sm text-muted-foreground">{startEquityFile.name}</p>
                <p className="text-xs text-muted-foreground">
                  Size: {(startEquityFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            )}

          </CardContent>
        </Card>

        {/* End Date Equity Upload */}
        <Card className="border-border bg-trading-panel">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5" />
              End Date Equity
            </CardTitle>
            <CardDescription>
              Upload Excel file with end date equity information
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="end-equity-file">Excel File</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="end-equity-file"
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={(e) => handleFileUpload(e, 'endEquity')}
                  className="flex-1"
                />
                <Button
                  onClick={() => processFile('endEquity')}
                  disabled={!endEquityFile || uploading.endEquity}
                  size="sm"
                >
                  {uploading.endEquity ? (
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

            {endEquityFile && (
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm font-medium">Selected File:</p>
                <p className="text-sm text-muted-foreground">{endEquityFile.name}</p>
                <p className="text-xs text-muted-foreground">
                  Size: {(endEquityFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            )}

          </CardContent>
        </Card>

        {/* Deposits & Withdrawals Upload */}
        <Card className="border-border bg-trading-panel">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5" />
              Deposits & Withdrawals
            </CardTitle>
            <CardDescription>
              Upload Excel file with deposit and withdrawal data
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="deposits-file">Excel File</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="deposits-file"
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={(e) => handleFileUpload(e, 'deposits')}
                  className="flex-1"
                />
                <Button
                  onClick={() => processFile('deposits')}
                  disabled={!depositsFile || uploading.deposits}
                  size="sm"
                >
                  {uploading.deposits ? (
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

            {depositsFile && (
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm font-medium">Selected File:</p>
                <p className="text-sm text-muted-foreground">{depositsFile.name}</p>
                <p className="text-xs text-muted-foreground">
                  Size: {(depositsFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            )}

          </CardContent>
        </Card>

        {/* Credits Upload */}
        <Card className="border-border bg-trading-panel">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5" />
              Credits Data
            </CardTitle>
            <CardDescription>
              Upload Excel file with credits information
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="credits-file">Excel File</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="credits-file"
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={(e) => handleFileUpload(e, 'credits')}
                  className="flex-1"
                />
                <Button
                  onClick={() => processFile('credits')}
                  disabled={!creditsFile || uploading.credits}
                  size="sm"
                >
                  {uploading.credits ? (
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

            {creditsFile && (
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm font-medium">Selected File:</p>
                <p className="text-sm text-muted-foreground">{creditsFile.name}</p>
                <p className="text-xs text-muted-foreground">
                  Size: {(creditsFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            )}

          </CardContent>
        </Card>
      </div>
    </div>
  );
}