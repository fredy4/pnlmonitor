import { useState } from "react";
import { Upload, FileSpreadsheet, Search, Calendar } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface PnLData {
  login: string;
  startDateEquity: number;
  endDateEquity: number;
  totalDeposits: number;
  totalWithdrawals: number;
  totalCredits: number;
  totalPnL: number;
}

export default function PnLCalculator() {
  const [startEquityFile, setStartEquityFile] = useState<File | null>(null);
  const [endEquityFile, setEndEquityFile] = useState<File | null>(null);
  const [depositsFile, setDepositsFile] = useState<File | null>(null);
  const [creditsFile, setCreditsFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState<{[key: string]: boolean}>({});
  
  // Table data and filters
  const [pnlData, setPnlData] = useState<PnLData[]>([]);
  const [loginFilter, setLoginFilter] = useState("");
  const [startDateFilter, setStartDateFilter] = useState<Date>();
  const [endDateFilter, setEndDateFilter] = useState<Date>();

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

  // Filter data based on search criteria
  const filteredData = pnlData.filter(item => {
    const matchesLogin = loginFilter === "" || item.login.toLowerCase().includes(loginFilter.toLowerCase());
    return matchesLogin;
  });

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

      {/* PnL Data Table */}
      <Card className="border-border bg-trading-panel">
        <CardHeader>
          <CardTitle>PnL Data Overview</CardTitle>
          <CardDescription>
            View and filter calculated profit and loss data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Label htmlFor="login-filter">Search by Login</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="login-filter"
                  placeholder="Enter login to search..."
                  value={loginFilter}
                  onChange={(e) => setLoginFilter(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="flex-1">
              <Label>Start Date Filter</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !startDateFilter && "text-muted-foreground"
                    )}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {startDateFilter ? format(startDateFilter, "PPP") : "Pick start date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={startDateFilter}
                    onSelect={setStartDateFilter}
                    initialFocus
                    className="p-3 pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
            
            <div className="flex-1">
              <Label>End Date Filter</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !endDateFilter && "text-muted-foreground"
                    )}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {endDateFilter ? format(endDateFilter, "PPP") : "Pick end date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={endDateFilter}
                    onSelect={setEndDateFilter}
                    initialFocus
                    className="p-3 pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Data Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Login</TableHead>
                  <TableHead>Start Date Equity</TableHead>
                  <TableHead>End Date Equity</TableHead>
                  <TableHead>Total Deposits</TableHead>
                  <TableHead>Total Withdrawals</TableHead>
                  <TableHead>Total Credits</TableHead>
                  <TableHead>Total PnL</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                      No data available. Upload Excel files to view PnL calculations.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredData.map((row, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{row.login}</TableCell>
                      <TableCell>${row.startDateEquity.toLocaleString()}</TableCell>
                      <TableCell>${row.endDateEquity.toLocaleString()}</TableCell>
                      <TableCell>${row.totalDeposits.toLocaleString()}</TableCell>
                      <TableCell>${row.totalWithdrawals.toLocaleString()}</TableCell>
                      <TableCell>${row.totalCredits.toLocaleString()}</TableCell>
                      <TableCell className={cn(
                        "font-medium",
                        row.totalPnL >= 0 ? "text-green-600" : "text-red-600"
                      )}>
                        ${row.totalPnL.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}