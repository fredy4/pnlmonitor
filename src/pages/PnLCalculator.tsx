import { useState } from "react";
import { Upload, FileSpreadsheet, Search, Calendar, AlertCircle, Download, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import * as XLSX from 'xlsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface PnLData {
  login: string;
  name: string;
  currency: string;
  from: string;
  to: string;
  startDateEquity: number;
  endDateEquity: number;
  totalDeposits: number;
  totalWithdrawals: number;
  startDateCredit: number;
  endDateCredit: number;
  totalPnL: number;
}

interface TransactionEntry {
  login: string;
  name: string;
  time: string;
  comment: string;
  amount: number;
  currency: string;
}

export default function PnLCalculator() {
  const [startEquityFiles, setStartEquityFiles] = useState<File[]>([]);
  const [endEquityFiles, setEndEquityFiles] = useState<File[]>([]);
  const [depositsFiles, setDepositsFiles] = useState<File[]>([]);
  
  const [uploading, setUploading] = useState<{[key: string]: boolean}>({});
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  
  // Table data and filters
  const [pnlData, setPnlData] = useState<PnLData[]>([]);
  const [transactionData, setTransactionData] = useState<TransactionEntry[]>([]);
  const [loginFilter, setLoginFilter] = useState("");
  const [startDateFilter, setStartDateFilter] = useState<Date>();
  const [endDateFilter, setEndDateFilter] = useState<Date>();
  const [excludeLogins, setExcludeLogins] = useState("");
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalData, setModalData] = useState<TransactionEntry[]>([]);
  const [modalTitle, setModalTitle] = useState("");
  
  // Sorting state
  const [sortColumn, setSortColumn] = useState<keyof PnLData | null>('login');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>, type: 'startEquity' | 'endEquity' | 'deposits') => {
    const selectedFiles = Array.from(event.target.files || []);
    if (selectedFiles.length > 0) {
      switch(type) {
        case 'startEquity':
          setStartEquityFiles(prev => [...prev, ...selectedFiles]);
          break;
        case 'endEquity':
          setEndEquityFiles(prev => [...prev, ...selectedFiles]);
          break;
        case 'deposits':
          setDepositsFiles(prev => [...prev, ...selectedFiles]);
          break;
      }
    }
  };

  const removeFile = (fileName: string, type: 'startEquity' | 'endEquity' | 'deposits') => {
    switch(type) {
      case 'startEquity':
        setStartEquityFiles(prev => prev.filter(file => file.name !== fileName));
        break;
      case 'endEquity':
        setEndEquityFiles(prev => prev.filter(file => file.name !== fileName));
        break;
      case 'deposits':
        setDepositsFiles(prev => prev.filter(file => file.name !== fileName));
        break;
    }
  };

  const processAllFiles = async () => {
    // Clear previous errors
    setErrors({});
    
    // Check if all files are uploaded
    const newErrors: {[key: string]: string} = {};
    if (startEquityFiles.length === 0) newErrors.startEquity = "Please upload Start Date Equity files";
    if (endEquityFiles.length === 0) newErrors.endEquity = "Please upload End Date Equity files";
    if (depositsFiles.length === 0) newErrors.deposits = "Please upload Deposits & Withdrawals files";
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    setUploading(prev => ({...prev, processing: true}));
    
    try {
      console.log('Starting file processing...');
      console.log(`Files to process - Start Equity: ${startEquityFiles.length}, End Equity: ${endEquityFiles.length}, Deposits: ${depositsFiles.length}`);
      
      // Process multiple Excel files and combine data with better error handling
      console.log('Processing Start Equity files...');
      const startEquityData = await processMultipleExcelFiles(startEquityFiles, 'Time');
      console.log(`Start Equity data processed: ${startEquityData.length} entries`);
      
      console.log('Processing End Equity files...');
      const endEquityData = await processMultipleExcelFiles(endEquityFiles, 'Time');
      console.log(`End Equity data processed: ${endEquityData.length} entries`);
      
      console.log('Processing Deposits files...');
      const depositsData = await processMultipleExcelFiles(depositsFiles, 'Deal');
      console.log(`Deposits data processed: ${depositsData.length} entries`);
      
      // Store transaction data for modal display with improved mapping
      const transactions: TransactionEntry[] = depositsData.map((row: any) => {
        const isUSC = row.Currency?.toString().trim().toUpperCase() === 'USC';
        const divisor = isUSC ? 100 : 1;
        return {
          login: row.Login?.toString() || '',
          name: row.Name || '',
          time: row.Time || row.Date || '',
          comment: row.Comment || '',
          amount: (parseFloat(row.Amount) || 0) / divisor,
          currency: row.Currency || 'USD'
        };
      }).filter(t => t.login && t.amount !== 0); // Filter out invalid transactions
      
      setTransactionData(transactions);
      console.log(`Transaction data stored: ${transactions.length} valid transactions`);
      
      // Parse excluded logins
      const excludedLoginsList = excludeLogins
        .split(',')
        .map(login => login.trim())
        .filter(login => login.length > 0);
      
      console.log(`Excluded logins: ${excludedLoginsList.length > 0 ? excludedLoginsList.join(', ') : 'None'}`);
      
      // Get unique logins from End Date Equity sheet and filter out excluded ones
      const allLogins = endEquityData.map((row: any) => row.Login?.toString()).filter(Boolean);
      const uniqueLogins = [...new Set(allLogins)]
        .filter(login => !excludedLoginsList.includes(login));
      
      console.log(`Processing PnL for ${uniqueLogins.length} unique logins (${allLogins.length} total entries, ${excludedLoginsList.length} excluded)`);
      
      const processedData: PnLData[] = uniqueLogins.map(login => {
        // Get start date equity and credit with time
        const startEquityRow = startEquityData.find((row: any) => row.Login?.toString() === login);
        const startIsUSC = startEquityRow?.Currency?.toString().trim().toUpperCase() === 'USC';
        const startDivisor = startIsUSC ? 100 : 1;
        const startDateEquity = startEquityRow ? (parseFloat(startEquityRow.Equity) || 0) / startDivisor : 0;
        const startDateCredit = startEquityRow ? (parseFloat(startEquityRow.Credit) || 0) / startDivisor : 0;
        const startTime = startEquityRow ? (startEquityRow.Time || '') : '';
        
        // Get end date equity and credit with time
        const endEquityRow = endEquityData.find((row: any) => row.Login?.toString() === login);
        const endIsUSC = endEquityRow?.Currency?.toString().trim().toUpperCase() === 'USC';
        const endDivisor = endIsUSC ? 100 : 1;
        const endDateEquity = endEquityRow ? (parseFloat(endEquityRow.Equity) || 0) / endDivisor : 0;
        const endDateCredit = endEquityRow ? (parseFloat(endEquityRow.Credit) || 0) / endDivisor : 0;
        const endTime = endEquityRow ? (endEquityRow.Time || '') : '';
        const name = endEquityRow ? (endEquityRow.Name || '') : '';
        
        // Calculate deposits and withdrawals with improved filtering
        const loginDepositsData = depositsData.filter((row: any) => row.Login?.toString() === login);
        const totalDeposits = loginDepositsData
          .map((row: any) => {
            const isUSC = row.Currency?.toString().trim().toUpperCase() === 'USC';
            return (parseFloat(row.Amount) || 0) / (isUSC ? 100 : 1);
          })
          .filter(amount => amount > 0)
          .reduce((sum, amount) => sum + amount, 0);
        
        const totalWithdrawals = Math.abs(loginDepositsData
          .map((row: any) => {
            const isUSC = row.Currency?.toString().trim().toUpperCase() === 'USC';
            return (parseFloat(row.Amount) || 0) / (isUSC ? 100 : 1);
          })
          .filter(amount => amount < 0)
          .reduce((sum, amount) => sum + amount, 0));
        
        // Calculate Total PnL: (End Equity - Start Equity) - (Deposit - Withdrawal) - (End Credit - Start Credit)
        const totalPnL = (endDateEquity - startDateEquity) - (totalDeposits - totalWithdrawals) - (endDateCredit - startDateCredit);
        
        const currency = endEquityRow?.Currency?.toString().trim() || startEquityRow?.Currency?.toString().trim() || 'USD';
        
        return {
          login: login.toString(),
          name,
          currency,
          from: startTime,
          to: endTime,
          startDateEquity,
          endDateEquity,
          totalDeposits,
          totalWithdrawals,
          startDateCredit,
          endDateCredit,
          totalPnL
        };
      });
      
      console.log(`PnL calculation completed for ${processedData.length} logins`);
      setPnlData(processedData);
      
      // Log summary statistics
      const totalPnL = processedData.reduce((sum, row) => sum + row.totalPnL, 0);
      const totalDeposits = processedData.reduce((sum, row) => sum + row.totalDeposits, 0);
      const totalWithdrawals = processedData.reduce((sum, row) => sum + row.totalWithdrawals, 0);
      console.log(`Summary - Total PnL: ${totalPnL.toLocaleString()}, Total Deposits: ${totalDeposits.toLocaleString()}, Total Withdrawals: ${totalWithdrawals.toLocaleString()}`);
      
    } catch (error) {
      console.error('Error processing files:', error);
      setErrors({ processing: 'Error processing files. Please check file format and try again.' });
    }
    
    setUploading(prev => ({...prev, processing: false}));
  };

  const showTransactionModal = (login: string, type: 'deposits' | 'withdrawals') => {
    const filtered = transactionData.filter(transaction => {
      if (transaction.login !== login) return false;
      return type === 'deposits' ? transaction.amount > 0 : transaction.amount < 0;
    });
    
    setModalData(filtered);
    setModalTitle(`${type === 'deposits' ? 'Deposits' : 'Withdrawals'} for Login: ${login}`);
    setModalOpen(true);
  };

  const downloadExcel = () => {
    if (pnlData.length === 0) return;

    // Get start and end dates from the first data row
    const firstRow = pnlData[0];
    const fromDate = firstRow?.from ? new Date(firstRow.from).toISOString().split('T')[0] : '';
    const toDate = firstRow?.to ? new Date(firstRow.to).toISOString().split('T')[0] : '';
    
    // Create default filename
    const defaultFilename = `PnL_data_${fromDate}_${toDate}`;
    
    // Prompt user for filename
    const userFilename = prompt('Enter filename for the Excel download:', defaultFilename);
    
    // If user cancels the prompt, don't download
    if (userFilename === null) return;
    
    // Use provided filename or fallback to default
    const finalFilename = userFilename.trim() || defaultFilename;

    // Prepare data for Excel export
    const excelData = pnlData.map(row => ({
      'Login': row.login,
      'Name': row.name,
      'Currency': row.currency,
      'Start Date Equity': row.startDateEquity,
      'End Date Equity': row.endDateEquity,
      'Total Deposits': row.totalDeposits,
      'Total Withdrawals': row.totalWithdrawals,
      'Start Date Credit': row.startDateCredit,
      'End Date Credit': row.endDateCredit,
      'Total PnL': row.totalPnL,
      'From Date': row.from,
      'To Date': row.to
    }));

    // Create workbook and worksheet
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(excelData);

    // Auto-adjust column widths
    const colWidths = Object.keys(excelData[0] || {}).map(key => ({ wch: Math.max(key.length, 15) }));
    worksheet['!cols'] = colWidths;

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, 'PnL Data');

    // Ensure .xlsx extension
    const filename = finalFilename.endsWith('.xlsx') ? finalFilename : `${finalFilename}.xlsx`;

    // Download the file
    XLSX.writeFile(workbook, filename);
  };

  const processMultipleExcelFiles = async (files: File[], headerPattern: string): Promise<any[]> => {
    const allData: any[] = [];
    for (const file of files) {
      const fileData = await processExcelFile(file, headerPattern);
      allData.push(...fileData);
    }
    return allData;
  };

  const processExcelFile = async (file: File, headerPattern: string): Promise<any[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          
          // Enhanced XLSX reading options for large files
          const workbook = XLSX.read(data, { 
            type: 'array',
            cellDates: true,
            cellNF: false,
            cellText: false,
            raw: false,
            dense: false
          });
          
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          
          console.log(`Processing file: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`);
          
          // Get the range to understand worksheet size
          const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
          console.log(`Worksheet range: ${range.s.r} to ${range.e.r} rows, ${range.s.c} to ${range.e.c} columns`);
          
          // Convert to 2D array to find the header row with better performance
          const rawData = XLSX.utils.sheet_to_json(worksheet, { 
            header: 1,
            defval: null,
            blankrows: false
          });
          
          console.log(`Raw data rows: ${rawData.length}`);
          
          // Find the row index where the first cell contains the header pattern
          let headerRowIndex = -1;
          for (let i = 0; i < Math.min(rawData.length, 50); i++) { // Only check first 50 rows for header
            const row = rawData[i] as any[];
            if (row && row[0] && row[0].toString().trim() === headerPattern) {
              headerRowIndex = i;
              console.log(`Found header pattern "${headerPattern}" at row ${i}`);
              break;
            }
          }
          
          // If header pattern found, use it as the starting point
          if (headerRowIndex >= 0) {
            const headers = rawData[headerRowIndex] as string[];
            const dataRows = rawData.slice(headerRowIndex + 1);
            
            console.log(`Processing ${dataRows.length} data rows with headers:`, headers);
            
            // Convert to objects using the found headers with better filtering
            const jsonData = dataRows
              .map((row: any[]) => {
                const obj: any = {};
                headers.forEach((header, index) => {
                  if (header && row[index] !== undefined && row[index] !== null && row[index] !== '') {
                    obj[header] = row[index];
                  }
                });
                return obj;
              })
              .filter(row => {
                // More sophisticated filtering - ensure row has meaningful data
                const keys = Object.keys(row);
                return keys.length > 0 && keys.some(key => row[key] && row[key].toString().trim() !== '');
              });
            
            console.log(`Processed ${jsonData.length} valid data entries`);
            resolve(jsonData);
          } else {
            console.log(`Header pattern "${headerPattern}" not found, using fallback method`);
            // Fallback to original method if header pattern not found
            const jsonData = XLSX.utils.sheet_to_json(worksheet, {
              defval: null,
              blankrows: false
            }).filter((row: any) => {
              // Filter out completely empty rows
              return Object.values(row).some(value => value && value.toString().trim() !== '');
            });
            
            console.log(`Fallback method processed ${jsonData.length} entries`);
            resolve(jsonData);
          }
        } catch (error) {
          console.error('Error processing Excel file:', error);
          reject(error);
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsArrayBuffer(file);
    });
  };

  // Sorting function
  const handleSort = (column: keyof PnLData) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  // Sort icon component
  const SortIcon = ({ column }: { column: keyof PnLData }) => {
    if (sortColumn !== column) {
      return <ArrowUpDown className="ml-2 h-4 w-4" />;
    }
    return sortDirection === 'asc' ? 
      <ArrowUp className="ml-2 h-4 w-4" /> : 
      <ArrowDown className="ml-2 h-4 w-4" />;
  };

  // Filter and sort data
  const filteredAndSortedData = pnlData
    .filter(item => {
      const matchesLogin = loginFilter === "" || item.login.toLowerCase().includes(loginFilter.toLowerCase());
      return matchesLogin;
    })
    .sort((a, b) => {
      if (!sortColumn) return 0;
      
      const aValue = a[sortColumn];
      const bValue = b[sortColumn];
      
      // Handle login column as numeric
      if (sortColumn === 'login') {
        const aNum = parseFloat(String(aValue)) || 0;
        const bNum = parseFloat(String(bValue)) || 0;
        return sortDirection === 'asc' ? aNum - bNum : bNum - aNum;
      }
      
      // Handle numeric sorting
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
      }
      
      // Handle string sorting
      const aStr = String(aValue).toLowerCase();
      const bStr = String(bValue).toLowerCase();
      
      if (sortDirection === 'asc') {
        return aStr.localeCompare(bStr);
      } else {
        return bStr.localeCompare(aStr);
      }
    });

  // Pagination calculations
  const totalItems = filteredAndSortedData.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedData = filteredAndSortedData.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  const handleFilterChange = (newFilter: string) => {
    setLoginFilter(newFilter);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">PnL Calculator</h1>
        <p className="text-muted-foreground">Upload Excel files to calculate your profit and loss</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
              <Input
                id="start-equity-file"
                type="file"
                multiple
                accept=".xlsx,.xls,.csv"
                onChange={(e) => handleFileUpload(e, 'startEquity')}
              />
            </div>

            {startEquityFiles.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">Selected Files ({startEquityFiles.length}):</p>
                {startEquityFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-muted rounded-lg">
                    <div>
                      <p className="text-sm text-muted-foreground">{file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Size: {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(file.name, 'startEquity')}
                    >
                      ✕
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {errors.startEquity && (
              <div className="p-3 bg-destructive/10 rounded-lg border border-destructive/20">
                <div className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  <p className="text-sm font-medium">{errors.startEquity}</p>
                </div>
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
              <Input
                id="end-equity-file"
                type="file"
                multiple
                accept=".xlsx,.xls,.csv"
                onChange={(e) => handleFileUpload(e, 'endEquity')}
              />
            </div>

            {endEquityFiles.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">Selected Files ({endEquityFiles.length}):</p>
                {endEquityFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-muted rounded-lg">
                    <div>
                      <p className="text-sm text-muted-foreground">{file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Size: {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(file.name, 'endEquity')}
                    >
                      ✕
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {errors.endEquity && (
              <div className="p-3 bg-destructive/10 rounded-lg border border-destructive/20">
                <div className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  <p className="text-sm font-medium">{errors.endEquity}</p>
                </div>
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
              <Input
                id="deposits-file"
                type="file"
                multiple
                accept=".xlsx,.xls,.csv"
                onChange={(e) => handleFileUpload(e, 'deposits')}
              />
            </div>

            {depositsFiles.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">Selected Files ({depositsFiles.length}):</p>
                {depositsFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-muted rounded-lg">
                    <div>
                      <p className="text-sm text-muted-foreground">{file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Size: {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(file.name, 'deposits')}
                    >
                      ✕
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {errors.deposits && (
              <div className="p-3 bg-destructive/10 rounded-lg border border-destructive/20">
                <div className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  <p className="text-sm font-medium">{errors.deposits}</p>
                </div>
              </div>
            )}

          </CardContent>
        </Card>

      </div>

      {/* Exclude Logins Section */}
      <Card className="border-border bg-trading-panel">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            Exclude Logins (Optional)
          </CardTitle>
          <CardDescription>
            Enter login IDs to exclude from processing, separated by commas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="exclude-logins">Exclude Logins</Label>
            <Input
              id="exclude-logins"
              placeholder="e.g., 12345, 67890, 11111"
              value={excludeLogins}
              onChange={(e) => setExcludeLogins(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Logins listed here will be ignored during PnL calculation
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Process Button */}
      <div className="flex justify-center">
        <Button
          onClick={processAllFiles}
          disabled={startEquityFiles.length === 0 || endEquityFiles.length === 0 || depositsFiles.length === 0 || uploading.processing}
          size="lg"
        >
          {uploading.processing ? (
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              Processing Files...
            </div>
          ) : (
            <>
              <Upload className="h-4 w-4 mr-2" />
              Process All Files
            </>
          )}
        </Button>
      </div>

      {/* PnL Data Table */}
      <Card className="border-border bg-trading-panel">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>PnL Data Overview</CardTitle>
              <CardDescription>
                View and filter calculated profit and loss data
              </CardDescription>
            </div>
            <Button
              onClick={downloadExcel}
              disabled={pnlData.length === 0}
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Download Excel
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card className="border-border bg-trading-panel">
              <CardContent className="p-4">
                <div className="text-sm text-muted-foreground">Net Deposits</div>
                <div className="text-2xl font-bold">
                  USD {pnlData.reduce((sum, row) => sum + row.totalDeposits, 0).toLocaleString()}
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-border bg-trading-panel">
              <CardContent className="p-4">
                <div className="text-sm text-muted-foreground">Net Withdrawals</div>
                <div className="text-2xl font-bold">
                  USD {pnlData.reduce((sum, row) => sum + row.totalWithdrawals, 0).toLocaleString()}
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-border bg-trading-panel">
              <CardContent className="p-4">
                <div className="text-sm text-muted-foreground">Net Credit</div>
                <div className="text-2xl font-bold">
                  USD {pnlData.reduce((sum, row) => sum + row.endDateCredit, 0).toLocaleString()}
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-border bg-trading-panel">
              <CardContent className="p-4">
                <div className="text-sm text-muted-foreground">Net PnL</div>
                <div className={cn(
                  "text-2xl font-bold",
                  pnlData.reduce((sum, row) => sum + row.totalPnL, 0) >= 0 ? "text-green-600" : "text-red-600"
                )}>
                  USD {pnlData.reduce((sum, row) => sum + row.totalPnL, 0).toLocaleString()}
                </div>
              </CardContent>
            </Card>
          </div>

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
                  onChange={(e) => handleFilterChange(e.target.value)}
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

          {/* Items per page selector */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Label htmlFor="items-per-page">Items per page:</Label>
              <select
                id="items-per-page"
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="border border-input bg-background px-3 py-1 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
            <div className="text-sm text-muted-foreground">
              Showing {startIndex + 1}-{Math.min(endIndex, totalItems)} of {totalItems} entries
            </div>
          </div>

          {/* Data Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">#</TableHead>
                  <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('login')}>
                    <div className="flex items-center">
                      Login
                      <SortIcon column="login" />
                    </div>
                  </TableHead>
                  <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('name')}>
                    <div className="flex items-center">
                      Name
                      <SortIcon column="name" />
                    </div>
                  </TableHead>
                  <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('currency')}>
                    <div className="flex items-center">
                      Currency
                      <SortIcon column="currency" />
                    </div>
                  </TableHead>
                  <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('startDateEquity')}>
                    <div className="flex items-center">
                      Start Date Equity
                      <SortIcon column="startDateEquity" />
                    </div>
                  </TableHead>
                  <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('endDateEquity')}>
                    <div className="flex items-center">
                      End Date Equity
                      <SortIcon column="endDateEquity" />
                    </div>
                  </TableHead>
                  <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('totalDeposits')}>
                    <div className="flex items-center">
                      Total Deposits
                      <SortIcon column="totalDeposits" />
                    </div>
                  </TableHead>
                  <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('totalWithdrawals')}>
                    <div className="flex items-center">
                      Total Withdrawals
                      <SortIcon column="totalWithdrawals" />
                    </div>
                  </TableHead>
                  <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('startDateCredit')}>
                    <div className="flex items-center">
                      Start Date Credit
                      <SortIcon column="startDateCredit" />
                    </div>
                  </TableHead>
                  <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('endDateCredit')}>
                    <div className="flex items-center">
                      End Date Credit
                      <SortIcon column="endDateCredit" />
                    </div>
                  </TableHead>
                  <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('totalPnL')}>
                    <div className="flex items-center">
                      Total PnL
                      <SortIcon column="totalPnL" />
                    </div>
                  </TableHead>
                  <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('from')}>
                    <div className="flex items-center">
                      From Date
                      <SortIcon column="from" />
                    </div>
                  </TableHead>
                  <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('to')}>
                    <div className="flex items-center">
                      To Date
                      <SortIcon column="to" />
                    </div>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={13} className="h-24 text-center text-muted-foreground">
                      No data available. Upload Excel files to view PnL calculations.
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedData.map((row, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium text-muted-foreground">
                        {startIndex + index + 1}
                      </TableCell>
                      <TableCell className="font-medium">{row.login}</TableCell>
                      <TableCell>{row.name}</TableCell>
                      <TableCell>{row.currency}</TableCell>
                      <TableCell>${row.startDateEquity.toLocaleString()}</TableCell>
                      <TableCell>${row.endDateEquity.toLocaleString()}</TableCell>
                      <TableCell>
                        <button
                          onClick={() => showTransactionModal(row.login, 'deposits')}
                          className="text-blue-600 hover:text-blue-800 underline cursor-pointer"
                        >
                          ${row.totalDeposits.toLocaleString()}
                        </button>
                      </TableCell>
                      <TableCell>
                        <button
                          onClick={() => showTransactionModal(row.login, 'withdrawals')}
                          className="text-blue-600 hover:text-blue-800 underline cursor-pointer"
                        >
                          ${row.totalWithdrawals.toLocaleString()}
                        </button>
                      </TableCell>
                      <TableCell>${row.startDateCredit.toLocaleString()}</TableCell>
                      <TableCell>${row.endDateCredit.toLocaleString()}</TableCell>
                      <TableCell className={cn(
                        "font-medium",
                        row.totalPnL >= 0 ? "text-green-600" : "text-red-600"
                      )}>
                        ${row.totalPnL.toLocaleString()}
                      </TableCell>
                      <TableCell>{row.from}</TableCell>
                      <TableCell>{row.to}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationLink
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        setCurrentPage(1);
                      }}
                      className={currentPage <= 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    >
                      First
                    </PaginationLink>
                  </PaginationItem>
                  
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (currentPage > 1) setCurrentPage(currentPage - 1);
                      }}
                      className={currentPage <= 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    />
                  </PaginationItem>
                  
                  {/* Page numbers */}
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNumber;
                    if (totalPages <= 5) {
                      pageNumber = i + 1;
                    } else if (currentPage <= 3) {
                      pageNumber = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNumber = totalPages - 4 + i;
                    } else {
                      pageNumber = currentPage - 2 + i;
                    }
                    
                    return (
                      <PaginationItem key={pageNumber}>
                        <PaginationLink
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            setCurrentPage(pageNumber);
                          }}
                          isActive={currentPage === pageNumber}
                          className="cursor-pointer"
                        >
                          {pageNumber}
                        </PaginationLink>
                      </PaginationItem>
                    );
                  })}
                  
                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (currentPage < totalPages) setCurrentPage(currentPage + 1);
                      }}
                      className={currentPage >= totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    />
                  </PaginationItem>
                  
                  <PaginationItem>
                    <PaginationLink
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        setCurrentPage(totalPages);
                      }}
                      className={currentPage >= totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    >
                      Last
                    </PaginationLink>
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Transaction Details Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background border border-border rounded-lg max-w-4xl w-full mx-4 max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b border-border">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">{modalTitle}</h3>
                <button
                  onClick={() => setModalOpen(false)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="overflow-auto max-h-[60vh]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Login</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Comment</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Currency</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {modalData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                        No transactions found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    modalData.map((transaction, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{transaction.login}</TableCell>
                        <TableCell>{transaction.name}</TableCell>
                        <TableCell>{transaction.time}</TableCell>
                        <TableCell>{transaction.comment}</TableCell>
                        <TableCell className={cn(
                          "font-medium",
                          transaction.amount >= 0 ? "text-green-600" : "text-red-600"
                        )}>
                          ${Math.abs(transaction.amount).toLocaleString()}
                        </TableCell>
                        <TableCell>{transaction.currency}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}