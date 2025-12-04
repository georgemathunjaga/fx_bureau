import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export type CurrencyCode = "USD" | "EUR" | "GBP" | "LRD";

export interface CurrencyAccount {
  id: string;
  bureau_id: string;
  currency: CurrencyCode;
  balance: number;
  available_balance: number;
  minimum_threshold: number;
  maximum_threshold: number | null;
  created_at: string;
  updated_at: string;
}

export interface DailyCurrencySummary {
  id: string;
  bureau_id: string;
  currency: CurrencyCode;
  summary_date: string;
  opening_balance: number;
  closing_balance: number;
  total_purchases: number;
  total_sales: number;
  purchase_count: number;
  sale_count: number;
}

export interface LiquidityAlert {
  id: string;
  bureau_id: string;
  currency: CurrencyCode;
  alert_type: string;
  severity: string;
  message: string;
  current_balance: number | null;
  threshold_value: number | null;
  is_resolved: boolean;
  resolved_at: string | null;
  resolved_by: string | null;
  created_at: string;
}

export function useCurrencyAccounts(bureauId: string | undefined) {
  const [accounts, setAccounts] = useState<CurrencyAccount[]>([]);
  const [dailySummaries, setDailySummaries] = useState<DailyCurrencySummary[]>([]);
  const [alerts, setAlerts] = useState<LiquidityAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAccounts = async () => {
    if (!bureauId) return;
    
    try {
      const { data, error: fetchError } = await supabase
        .from("bureau_currency_accounts")
        .select("*")
        .eq("bureau_id", bureauId);

      if (fetchError) throw fetchError;
      setAccounts((data || []) as CurrencyAccount[]);
    } catch (err) {
      console.error("Error fetching currency accounts:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch accounts");
    }
  };

  const fetchDailySummaries = async () => {
    if (!bureauId) return;
    
    try {
      const today = new Date().toISOString().split("T")[0];
      const { data, error: fetchError } = await supabase
        .from("daily_currency_summaries")
        .select("*")
        .eq("bureau_id", bureauId)
        .eq("summary_date", today);

      if (fetchError) throw fetchError;
      setDailySummaries((data || []) as DailyCurrencySummary[]);
    } catch (err) {
      console.error("Error fetching daily summaries:", err);
    }
  };

  const fetchAlerts = async () => {
    if (!bureauId) return;
    
    try {
      const { data, error: fetchError } = await supabase
        .from("liquidity_alerts")
        .select("*")
        .eq("bureau_id", bureauId)
        .eq("is_resolved", false)
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;
      setAlerts((data || []) as LiquidityAlert[]);
    } catch (err) {
      console.error("Error fetching liquidity alerts:", err);
    }
  };

  const initializeAccounts = async () => {
    if (!bureauId) return;
    
    const currencies: CurrencyCode[] = ["USD", "EUR", "GBP", "LRD"];
    const existingCurrencies = accounts.map(a => a.currency);
    
    for (const currency of currencies) {
      if (!existingCurrencies.includes(currency)) {
        // Initialize with demo balances
        const initialBalance = currency === "LRD" ? 25000000 : currency === "USD" ? 150000 : 50000;
        
        await supabase
          .from("bureau_currency_accounts")
          .insert({
            bureau_id: bureauId,
            currency,
            balance: initialBalance,
            available_balance: initialBalance,
            minimum_threshold: currency === "LRD" ? 5000000 : 10000,
          });
      }
    }
    
    await fetchAccounts();
  };

  const resolveAlert = async (alertId: string, resolvedBy: string) => {
    try {
      const { error: updateError } = await supabase
        .from("liquidity_alerts")
        .update({
          is_resolved: true,
          resolved_at: new Date().toISOString(),
          resolved_by: resolvedBy,
        })
        .eq("id", alertId);

      if (updateError) throw updateError;
      await fetchAlerts();
    } catch (err) {
      console.error("Error resolving alert:", err);
    }
  };

  useEffect(() => {
    if (!bureauId) {
      setLoading(false);
      return;
    }

    const loadData = async () => {
      setLoading(true);
      await Promise.all([
        fetchAccounts(),
        fetchDailySummaries(),
        fetchAlerts(),
      ]);
      setLoading(false);
    };

    loadData();

    // Subscribe to real-time updates
    const accountsChannel = supabase
      .channel(`bureau-accounts-${bureauId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bureau_currency_accounts",
          filter: `bureau_id=eq.${bureauId}`,
        },
        () => fetchAccounts()
      )
      .subscribe();

    const alertsChannel = supabase
      .channel(`bureau-alerts-${bureauId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "liquidity_alerts",
          filter: `bureau_id=eq.${bureauId}`,
        },
        () => fetchAlerts()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(accountsChannel);
      supabase.removeChannel(alertsChannel);
    };
  }, [bureauId]);

  const getAccountByCurrency = (currency: CurrencyCode): CurrencyAccount | undefined => {
    return accounts.find(a => a.currency === currency);
  };

  const getSummaryByCurrency = (currency: CurrencyCode): DailyCurrencySummary | undefined => {
    return dailySummaries.find(s => s.currency === currency);
  };

  return {
    accounts,
    dailySummaries,
    alerts,
    loading,
    error,
    fetchAccounts,
    fetchDailySummaries,
    fetchAlerts,
    initializeAccounts,
    resolveAlert,
    getAccountByCurrency,
    getSummaryByCurrency,
  };
}
