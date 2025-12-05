import { useState, useEffect } from "react";
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  Wifi, 
  WifiOff, 
  MapPin, 
  Shield, 
  CheckCircle2, 
  AlertTriangle,
  Clock,
  RefreshCw,
  FileText,
  Banknote,
  Building2,
  User,
  Fingerprint,
  Send,
  Download,
  Globe,
  Zap,
  Wallet
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useFXTransactions, FXTransaction } from "@/hooks/useFXTransactions";
import { useCurrencyAccounts, CurrencyCode } from "@/hooks/useCurrencyAccounts";
import { getBureaus, OnboardedBureau } from "@/lib/bureauStore";
import { saveInvoiceForTransaction, getInvoiceByTransactionId } from "@/lib/tradeInvoiceStore";

interface PendingTransaction {
  id: string;
  type: "buy" | "sell";
  fromCurrency: string;
  toCurrency: string;
  amount: number;
  rate: number;
  timestamp: Date;
}

export default function TradingHub() {
  const { toast } = useToast();
  const [isOnline, setIsOnline] = useState(true);
  const [currentRate, setCurrentRate] = useState(192.45);
  const [lastSync, setLastSync] = useState(new Date());
  const [transactionType, setTransactionType] = useState<"buy" | "sell">("buy");
  const [fromCurrency, setFromCurrency] = useState<CurrencyCode>("USD");
  const [toCurrency, setToCurrency] = useState<CurrencyCode>("LRD");
  const [amount, setAmount] = useState("");
  const [convertedAmount, setConvertedAmount] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [geoVerified, setGeoVerified] = useState(true);
  const [nirVerified, setNirVerified] = useState(true);
  const [offlineQueue, setOfflineQueue] = useState<PendingTransaction[]>([]);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastTransaction, setLastTransaction] = useState<FXTransaction | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerIdNumber, setCustomerIdNumber] = useState("");
  const [customerValidated, setCustomerValidated] = useState(false);
  
  // Selected bureau for trading
  const [bureaus, setBureaus] = useState<OnboardedBureau[]>([]);
  const [selectedBureauId, setSelectedBureauId] = useState<string>("");

  // Database hooks
  const { transactions, executeTransaction, getRecentTransactions } = useFXTransactions(selectedBureauId || undefined);
  const { accounts, loading: accountsLoading, initializeAccounts, getAccountByCurrency } = useCurrencyAccounts(selectedBureauId || undefined);

  // Load bureaus on mount
  useEffect(() => {
    const loadedBureaus = getBureaus().filter(b => b.status === "active");
    setBureaus(loadedBureaus);
    if (loadedBureaus.length > 0 && !selectedBureauId) {
      setSelectedBureauId(loadedBureaus[0].id);
    }
  }, []);

  // Simulate rate updates
  useEffect(() => {
    const interval = setInterval(() => {
      if (isOnline) {
        setCurrentRate(prev => {
          const change = (Math.random() - 0.5) * 0.1;
          return +(prev + change).toFixed(2);
        });
        setLastSync(new Date());
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [isOnline]);

  // Ensure accounts are initialized with demo balances
  useEffect(() => {
    if (!selectedBureauId) return;
    if (!accountsLoading && accounts.length === 0) {
      initializeAccounts();
    }
  }, [selectedBureauId, accountsLoading, accounts.length, initializeAccounts]);

  // Calculate converted amount
  useEffect(() => {
    const numAmount = parseFloat(amount) || 0;
    if (transactionType === "buy") {
      setConvertedAmount(numAmount * currentRate);
    } else {
      setConvertedAmount(numAmount / currentRate);
    }
  }, [amount, currentRate, transactionType]);

  const handleValidateCustomer = () => {
    if (!customerName.trim() || !customerPhone.trim() || !customerIdNumber.trim()) {
      toast({
        title: "Missing Customer Details",
        description: "Enter name, phone number and ID before validation.",
        variant: "destructive",
      });
      return;
    }
    setCustomerValidated(true);
    toast({
      title: "Customer Validated",
      description: "Customer details have been validated for this trade.",
    });
  };

  const handleCurrencySwap = () => {
    setTransactionType(prev => prev === "buy" ? "sell" : "buy");
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const handleExecuteTransaction = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid transaction amount.",
        variant: "destructive",
      });
      return;
    }

    if (!selectedBureauId) {
      toast({
        title: "No Bureau Selected",
        description: "Please select a bureau to execute transactions.",
        variant: "destructive",
      });
      return;
    }

    if (!geoVerified) {
      toast({
        title: "Location Verification Required",
        description: "Your current location doesn't match your registered bureau location.",
        variant: "destructive",
      });
      return;
    }

    if (!customerName.trim() || !customerPhone.trim() || !customerIdNumber.trim()) {
      toast({
        title: "Customer Details Required",
        description: "Enter the customer's name, phone number and ID before executing the trade.",
        variant: "destructive",
      });
      return;
    }

    if (!customerValidated) {
      toast({
        title: "Validate Customer",
        description: "Please validate the customer before executing the trade.",
        variant: "destructive",
      });
      return;
    }

    const numAmount = parseFloat(amount);

    const fromCurrencyAccount = getAccountByCurrency(fromCurrency);

    if (!fromCurrencyAccount) {
      toast({
        title: "Account Not Initialized",
        description: `No ${fromCurrency} account found for this bureau. Please wait for balances to load or refresh.`,
        variant: "destructive",
      });
      return;
    }

    if (numAmount > fromCurrencyAccount.available_balance) {
      toast({
        title: "Insufficient Balance",
        description: `You only have ${formatCurrency(fromCurrencyAccount.available_balance, fromCurrency)} available in the ${fromCurrency} account.`,
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    const transaction: PendingTransaction = {
      id: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      type: transactionType,
      fromCurrency,
      toCurrency,
      amount: numAmount,
      rate: currentRate,
      timestamp: new Date(),
    };

    if (isOnline) {
      // Execute via database
      const result = await executeTransaction({
        bureauId: selectedBureauId,
        transactionType,
        fromCurrency,
        toCurrency,
        fromAmount: numAmount,
        toAmount: convertedAmount,
        exchangeRate: currentRate,
        operatorId: "operator-001",
        gpsLatitude: 6.3156,
        gpsLongitude: -10.8074,
      });

      if (result.success) {
        // Fetch the latest transaction for receipt
        const recent = getRecentTransactions(1);
        if (recent.length > 0) {
          const latest = recent[0];
          setLastTransaction(latest);
          saveInvoiceForTransaction(latest, {
            customerName,
            customerPhone,
            customerIdNumber,
            validated: customerValidated,
          });
        }
        setShowReceipt(true);
        toast({
          title: "Transaction Completed",
          description: `${transactionType === "buy" ? "Bought" : "Sold"} ${amount} ${fromCurrency} at rate ${currentRate.toFixed(2)}`,
        });
      } else {
        toast({
          title: "Transaction Failed",
          description: result.error || "Unable to process transaction",
          variant: "destructive",
        });
      }
    } else {
      setOfflineQueue(prev => [...prev, transaction]);
      toast({
        title: "Transaction Queued",
        description: "Transaction saved for batch processing when online.",
      });
    }

    setIsProcessing(false);
    setAmount("");
    setCustomerValidated(false);
  };

  const syncOfflineTransactions = async () => {
    if (offlineQueue.length === 0 || !selectedBureauId) return;
    
    setIsProcessing(true);
    
    let successCount = 0;
    for (const tx of offlineQueue) {
      const result = await executeTransaction({
        bureauId: selectedBureauId,
        transactionType: tx.type,
        fromCurrency: tx.fromCurrency as CurrencyCode,
        toCurrency: tx.toCurrency as CurrencyCode,
        fromAmount: tx.amount,
        toAmount: tx.type === "buy" ? tx.amount * tx.rate : tx.amount / tx.rate,
        exchangeRate: tx.rate,
      });
      if (result.success) successCount++;
    }
    
    setOfflineQueue([]);
    
    toast({
      title: "Sync Complete",
      description: `${successCount} of ${offlineQueue.length} queued transactions have been processed.`,
    });
    setIsProcessing(false);
  };

  const formatCurrency = (value: number, currency: string) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency === "LRD" ? "USD" : currency,
      minimumFractionDigits: 2,
    }).format(value).replace("$", currency === "LRD" ? "L$" : "$");
  };

  const selectedBureau = bureaus.find(b => b.id === selectedBureauId);
  const lastInvoice = lastTransaction
    ? getInvoiceByTransactionId(lastTransaction.transaction_id)
    : undefined;

  const handleDownloadReceipt = () => {
    if (!lastTransaction) {
      toast({
        title: "No Receipt Available",
        description: "There is no transaction selected to download a receipt for.",
        variant: "destructive",
      });
      return;
    }

    const bureauName = selectedBureau?.entityDetails.businessName ?? "Unknown Bureau";
    const invoice = lastInvoice ?? getInvoiceByTransactionId(lastTransaction.transaction_id);

    const lines: string[] = [];
    lines.push("CBL FX Trading Receipt");
    lines.push(`Generated: ${new Date().toLocaleString()}`);
    lines.push("");
    lines.push(`Bureau: ${bureauName}`);
    lines.push(`Transaction ID: ${lastTransaction.transaction_id}`);
    lines.push(`Type: ${lastTransaction.transaction_type.toUpperCase()}`);
    lines.push(
      `Amount: ${lastTransaction.from_amount.toFixed(2)} ${lastTransaction.from_currency}`
    );
    lines.push(`Rate: ${lastTransaction.exchange_rate.toFixed(2)}`);
    lines.push("");

    if (invoice) {
      lines.push("Customer Details:");
      lines.push(`  Name: ${invoice.customerName}`);
      lines.push(`  Phone: ${invoice.customerPhone}`);
      lines.push(`  ID: ${invoice.customerIdNumber}`);
      lines.push("");
    }

    const content = lines.join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const dateStr = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `receipt_${lastTransaction.transaction_id}_${dateStr}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Get current balance for from currency
  const fromCurrencyAccount = getAccountByCurrency(fromCurrency);
  const fromBalance = fromCurrencyAccount?.balance || 0;

  const recentTransactions = getRecentTransactions(10);

  return (
    <>
      {/* Page Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Zap className="h-6 w-6 text-primary" />
            Centralized Trading Hub
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time FX transaction execution • Mandatory integration point for all licensed bureaus
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Bureau Selector */}
          <Select value={selectedBureauId} onValueChange={setSelectedBureauId}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Select Bureau" />
            </SelectTrigger>
            <SelectContent>
              {bureaus.map(bureau => (
                <SelectItem key={bureau.id} value={bureau.id}>
                  {bureau.entityDetails.businessName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {/* Connection Status */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsOnline(!isOnline)}
            className={cn(
              "gap-2",
              isOnline ? "border-success text-success" : "border-destructive text-destructive"
            )}
          >
            {isOnline ? (
              <>
                <Wifi className="h-4 w-4" />
                <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
                Connected
              </>
            ) : (
              <>
                <WifiOff className="h-4 w-4" />
                Offline Mode
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Compliance Status Bar */}
      <Card className="p-4 mb-6 border-border bg-card">
        <div className="flex items-center justify-between flex-wrap gap-4">
          {/* Licensed Status */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-success/20 flex items-center justify-center">
              <Shield className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Licensed Entity</p>
              <p className="text-sm font-medium text-foreground flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3 text-success" />
                {selectedBureau ? `Category ${selectedBureau.licenseCategory} Bureau` : "Select Bureau"}
              </p>
            </div>
          </div>

          {/* Available Balance */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center">
              <Wallet className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{fromCurrency} Balance</p>
              <p className="text-sm font-medium text-foreground font-mono">
                {formatCurrency(fromBalance, fromCurrency)}
              </p>
            </div>
          </div>

          {/* Geolocation Status */}
          <div className="flex items-center gap-3">
            <div className={cn(
              "h-10 w-10 rounded-lg flex items-center justify-center",
              geoVerified ? "bg-success/20" : "bg-destructive/20"
            )}>
              <MapPin className={cn("h-5 w-5", geoVerified ? "text-success" : "text-destructive")} />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">GPS Location</p>
              <div className="flex items-center gap-2">
                <p className={cn(
                  "text-sm font-medium flex items-center gap-1",
                  geoVerified ? "text-foreground" : "text-destructive"
                )}>
                  {geoVerified ? (
                    <>
                      <CheckCircle2 className="h-3 w-3 text-success" />
                      Monrovia, Liberia
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="h-3 w-3" />
                      Location Mismatch
                    </>
                  )}
                </p>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-6 px-2 text-xs"
                  onClick={() => setGeoVerified(!geoVerified)}
                >
                  {geoVerified ? "Test Mismatch" : "Verify"}
                </Button>
              </div>
            </div>
          </div>

          {/* NIR Validation */}
          <div className="flex items-center gap-3">
            <div className={cn(
              "h-10 w-10 rounded-lg flex items-center justify-center",
              nirVerified ? "bg-success/20" : "bg-warning/20"
            )}>
              <Fingerprint className={cn("h-5 w-5", nirVerified ? "text-success" : "text-warning")} />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">NIR Validation</p>
              <p className="text-sm font-medium text-foreground flex items-center gap-1">
                {nirVerified ? (
                  <>
                    <CheckCircle2 className="h-3 w-3 text-success" />
                    Biometric Verified
                  </>
                ) : (
                  <>
                    <Clock className="h-3 w-3 text-warning" />
                    Pending Verification
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Operator Info */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Operator</p>
              <p className="text-sm font-medium text-foreground">John Kollie • Teller</p>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Trading Panel */}
        <div className="lg:col-span-2 space-y-6">
          {/* Live Rate Display */}
          <Card className="p-6 border-border bg-card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-primary" />
                <h3 className="font-semibold text-foreground">Live Exchange Rate</h3>
              </div>
              <Badge variant="outline" className={cn(
                "gap-1",
                isOnline ? "bg-success/10 text-success border-success/30" : "bg-warning/10 text-warning border-warning/30"
              )}>
                {isOnline ? (
                  <>
                    <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
                    Real-time from Hub
                  </>
                ) : (
                  <>
                    <Clock className="h-3 w-3" />
                    Cached Rate
                  </>
                )}
              </Badge>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="text-center p-4 rounded-lg bg-secondary/30">
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">USD / LRD</p>
                <p className="text-4xl font-bold text-foreground font-mono">{currentRate.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Last sync: {lastSync.toLocaleTimeString()}
                </p>
              </div>
              <div className="text-center p-4 rounded-lg bg-success/10 border border-success/20">
                <p className="text-xs text-success uppercase tracking-wide mb-1">Buy Rate</p>
                <p className="text-2xl font-bold text-success font-mono">{(currentRate - 0.5).toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">Bureau buys USD</p>
              </div>
              <div className="text-center p-4 rounded-lg bg-chart-1/10 border border-chart-1/20">
                <p className="text-xs text-chart-1 uppercase tracking-wide mb-1">Sell Rate</p>
                <p className="text-2xl font-bold text-chart-1 font-mono">{(currentRate + 0.5).toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">Bureau sells USD</p>
              </div>
            </div>
          </Card>

          {/* Transaction Form */}
          <Card className="p-6 border-border bg-card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <Banknote className="h-5 w-5 text-primary" />
                Execute Transaction
              </h3>
              <Tabs value={transactionType} onValueChange={(v) => setTransactionType(v as "buy" | "sell")}>
                <TabsList className="bg-secondary/50">
                  <TabsTrigger value="buy" className="gap-1 data-[state=active]:bg-success/20 data-[state=active]:text-success">
                    <ArrowDownRight className="h-4 w-4" />
                    Buy
                  </TabsTrigger>
                  <TabsTrigger value="sell" className="gap-1 data-[state=active]:bg-chart-1/20 data-[state=active]:text-chart-1">
                    <ArrowUpRight className="h-4 w-4" />
                    Sell
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {/* Customer Details */}
            <div className="mb-4 p-4 rounded-lg bg-secondary/30 border border-border flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">Customer Details</span>
                {customerValidated && (
                  <Badge className="bg-success/20 text-success flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    Validated
                  </Badge>
                )}
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Full Name</Label>
                  <Input
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      setCustomerValidated(false);
                    }}
                    placeholder="Customer name"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Phone Number</Label>
                  <Input
                    value={customerPhone}
                    onChange={(e) => {
                      setCustomerPhone(e.target.value);
                      setCustomerValidated(false);
                    }}
                    placeholder="+231 XXX XXX XXX"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">ID Number</Label>
                  <Input
                    value={customerIdNumber}
                    onChange={(e) => {
                      setCustomerIdNumber(e.target.value);
                      setCustomerValidated(false);
                    }}
                    placeholder="National ID / Passport"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleValidateCustomer}
                  className="gap-2"
                >
                  <Fingerprint className="h-4 w-4" />
                  Validate Customer
                </Button>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {/* From Currency */}
              <div className="space-y-2">
                <Label className="text-muted-foreground">
                  {transactionType === "buy" ? "Customer Pays" : "Customer Receives"}
                </Label>
                <div className="flex gap-2">
                  <Select value={fromCurrency} onValueChange={(v) => setFromCurrency(v as CurrencyCode)}>
                    <SelectTrigger className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD</SelectItem>
                      <SelectItem value="EUR">EUR</SelectItem>
                      <SelectItem value="GBP">GBP</SelectItem>
                      <SelectItem value="LRD">LRD</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="flex-1 text-lg font-mono"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Available: {formatCurrency(fromBalance, fromCurrency)}
                </p>
              </div>

              {/* To Currency */}
              <div className="space-y-2">
                <Label className="text-muted-foreground">
                  {transactionType === "buy" ? "Customer Receives" : "Customer Pays"}
                </Label>
                <div className="flex gap-2">
                  <Select value={toCurrency} onValueChange={(v) => setToCurrency(v as CurrencyCode)}>
                    <SelectTrigger className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD</SelectItem>
                      <SelectItem value="EUR">EUR</SelectItem>
                      <SelectItem value="GBP">GBP</SelectItem>
                      <SelectItem value="LRD">LRD</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    type="text"
                    value={convertedAmount.toFixed(2)}
                    readOnly
                    className="flex-1 text-lg font-mono bg-secondary/30"
                  />
                </div>
              </div>
            </div>

            {/* Rate Applied */}
            <div className="mt-4 p-3 rounded-lg bg-secondary/30 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Rate Applied</span>
              <span className="font-mono font-semibold text-foreground">
                1 {fromCurrency} = {currentRate.toFixed(2)} {toCurrency}
              </span>
            </div>

            {/* Execute Button */}
            <Button
              className="w-full mt-6 h-12 text-lg"
              onClick={handleExecuteTransaction}
              disabled={isProcessing || !amount || !geoVerified || !selectedBureauId}
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="h-5 w-5 mr-2 animate-spin" />
                  Processing via Trading Hub...
                </>
              ) : (
                <>
                  <Send className="h-5 w-5 mr-2" />
                  Execute {transactionType === "buy" ? "Buy" : "Sell"} Order
                </>
              )}
            </Button>

            {/* Processing Progress */}
            {isProcessing && (
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Connecting to Trading Hub...</span>
                  <span>Validating...</span>
                </div>
                <Progress value={66} className="h-2" />
              </div>
            )}
          </Card>

          {/* Digital Receipt Modal */}
          {showReceipt && lastTransaction && (
            <Card className="p-6 border-success bg-success/5 animate-in fade-in slide-in-from-bottom-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground flex items-center gap-2">
                  <FileText className="h-5 w-5 text-success" />
                  Digital Receipt Generated
                </h3>
                <Button variant="ghost" size="sm" onClick={() => setShowReceipt(false)}>
                  Close
                </Button>
              </div>
              
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Transaction ID</span>
                  <span className="font-mono font-semibold">{lastTransaction.transaction_id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Type</span>
                  <Badge className={lastTransaction.transaction_type === "buy" ? "bg-success/20 text-success" : "bg-chart-1/20 text-chart-1"}>
                    {lastTransaction.transaction_type.toUpperCase()}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Amount</span>
                  <span className="font-semibold">{formatCurrency(lastTransaction.from_amount, lastTransaction.from_currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Rate Applied</span>
                  <span className="font-mono">{lastTransaction.exchange_rate.toFixed(2)}</span>
                </div>
                {lastInvoice && (
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Customer Name</span>
                      <span className="font-medium text-right text-foreground">
                        {lastInvoice.customerName}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Customer Phone</span>
                      <span className="font-medium text-right text-foreground">
                        {lastInvoice.customerPhone}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Customer ID</span>
                      <span className="font-medium text-right text-foreground">
                        {lastInvoice.customerIdNumber}
                      </span>
                    </div>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Audit Trail</span>
                  <span className="text-success flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    Immutable Record Created
                  </span>
                </div>
              </div>

              <Button
                variant="outline"
                className="w-full mt-4 gap-2"
                type="button"
                onClick={handleDownloadReceipt}
              >
                <Download className="h-4 w-4" />
                Download Receipt
              </Button>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Offline Queue */}
          {offlineQueue.length > 0 && (
            <Card className="p-4 border-warning bg-warning/5">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-foreground flex items-center gap-2">
                  <WifiOff className="h-4 w-4 text-warning" />
                  Offline Queue
                </h4>
                <Badge variant="outline" className="bg-warning/20 text-warning border-warning/30">
                  {offlineQueue.length} pending
                </Badge>
              </div>
              <ScrollArea className="h-32">
                <div className="space-y-2">
                  {offlineQueue.map((tx) => (
                    <div key={tx.id} className="p-2 rounded bg-secondary/30 text-sm">
                      <div className="flex justify-between">
                        <span className="font-medium capitalize">{tx.type}</span>
                        <span className="font-mono">{tx.amount} {tx.fromCurrency}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{tx.id}</p>
                    </div>
                  ))}
                </div>
              </ScrollArea>
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full mt-3"
                onClick={syncOfflineTransactions}
                disabled={!isOnline || isProcessing}
              >
                <RefreshCw className={cn("h-4 w-4 mr-2", isProcessing && "animate-spin")} />
                Sync Now
              </Button>
            </Card>
          )}

          {/* Recent Transactions */}
          <Card className="border-border bg-card">
            <div className="p-4 border-b border-border">
              <h4 className="font-semibold text-foreground flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                Recent Transactions
              </h4>
            </div>
            <ScrollArea className="h-[400px]">
              <div className="divide-y divide-border">
                {recentTransactions.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">
                    <Banknote className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No transactions yet</p>
                  </div>
                ) : (
                  recentTransactions.map((tx) => (
                    <button
                      key={tx.id}
                      type="button"
                      className="w-full text-left p-3 hover:bg-secondary/30 transition-colors"
                      onClick={() => {
                        setLastTransaction(tx);
                        setShowReceipt(true);
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={cn(
                            "h-8 w-8 rounded-full flex items-center justify-center",
                            tx.transaction_type === "buy" ? "bg-success/20" : "bg-chart-1/20"
                          )}>
                            {tx.transaction_type === "buy" ? (
                              <ArrowDownRight className="h-4 w-4 text-success" />
                            ) : (
                              <ArrowUpRight className="h-4 w-4 text-chart-1" />
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-medium capitalize">{tx.transaction_type} {tx.from_currency}</p>
                            <p className="text-xs text-muted-foreground">{new Date(tx.created_at).toLocaleTimeString()}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={cn(
                            "text-sm font-semibold",
                            tx.transaction_type === "buy" ? "text-success" : "text-chart-1"
                          )}>
                            {formatCurrency(tx.from_amount, tx.from_currency)}
                          </p>
                          <p className="text-xs text-muted-foreground">@{tx.exchange_rate.toFixed(2)}</p>
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </ScrollArea>
          </Card>

          {/* Hub Status */}
          <Card className="p-4 border-border bg-card">
            <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <Building2 className="h-4 w-4 text-primary" />
              Trading Hub Status
            </h4>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Connection</span>
                <Badge className={isOnline ? "bg-success/20 text-success" : "bg-destructive/20 text-destructive"}>
                  {isOnline ? "Active" : "Offline"}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Latency</span>
                <span className="font-mono text-foreground">{isOnline ? "12ms" : "--"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Payment System</span>
                <Badge className="bg-success/20 text-success">Connected</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Audit Trail</span>
                <Badge className="bg-success/20 text-success">Recording</Badge>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
