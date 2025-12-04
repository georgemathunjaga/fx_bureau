import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { CurrencyCode } from "./useCurrencyAccounts";

export type TransactionType = "buy" | "sell";
export type TransactionStatus = "pending" | "completed" | "failed" | "flagged";

export interface FXTransaction {
  id: string;
  transaction_id: string;
  bureau_id: string;
  transaction_type: TransactionType;
  from_currency: CurrencyCode;
  to_currency: CurrencyCode;
  from_amount: number;
  to_amount: number;
  exchange_rate: number;
  status: TransactionStatus;
  operator_id: string | null;
  customer_verification_status: string;
  gps_latitude: number | null;
  gps_longitude: number | null;
  location_verified: boolean;
  notes: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface ExecuteTransactionParams {
  bureauId: string;
  transactionType: TransactionType;
  fromCurrency: CurrencyCode;
  toCurrency: CurrencyCode;
  fromAmount: number;
  toAmount: number;
  exchangeRate: number;
  operatorId?: string;
  gpsLatitude?: number;
  gpsLongitude?: number;
}

export function useFXTransactions(bureauId: string | undefined) {
  const [transactions, setTransactions] = useState<FXTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = async () => {
    if (!bureauId) return;
    
    try {
      const { data, error: fetchError } = await supabase
        .from("fx_transactions")
        .select("*")
        .eq("bureau_id", bureauId)
        .order("created_at", { ascending: false })
        .limit(50);

      if (fetchError) throw fetchError;
      setTransactions((data || []) as FXTransaction[]);
    } catch (err) {
      console.error("Error fetching transactions:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch transactions");
    }
  };

  const executeTransaction = async (params: ExecuteTransactionParams): Promise<{ success: boolean; error?: string; transactionId?: string }> => {
    const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    
    try {
      const { data, error: rpcError } = await supabase.rpc("process_fx_transaction", {
        p_transaction_id: transactionId,
        p_bureau_id: params.bureauId,
        p_transaction_type: params.transactionType,
        p_from_currency: params.fromCurrency,
        p_to_currency: params.toCurrency,
        p_from_amount: params.fromAmount,
        p_to_amount: params.toAmount,
        p_exchange_rate: params.exchangeRate,
        p_operator_id: params.operatorId || null,
        p_gps_latitude: params.gpsLatitude || null,
        p_gps_longitude: params.gpsLongitude || null,
      });

      if (rpcError) {
        console.error("RPC Error:", rpcError);
        throw rpcError;
      }

      const result = data as { success: boolean; error?: string; transaction_id?: string };
      
      if (result.success) {
        await fetchTransactions();
        return { success: true, transactionId };
      } else {
        return { success: false, error: result.error || "Transaction failed" };
      }
    } catch (err) {
      console.error("Error executing transaction:", err);
      return { 
        success: false, 
        error: err instanceof Error ? err.message : "Failed to execute transaction" 
      };
    }
  };

  const getRecentTransactions = (limit: number = 10): FXTransaction[] => {
    return transactions.slice(0, limit);
  };

  const getTodayTransactions = (): FXTransaction[] => {
    const today = new Date().toISOString().split("T")[0];
    return transactions.filter(t => t.created_at.startsWith(today));
  };

  useEffect(() => {
    if (!bureauId) {
      setLoading(false);
      return;
    }

    const loadData = async () => {
      setLoading(true);
      await fetchTransactions();
      setLoading(false);
    };

    loadData();

    // Subscribe to real-time updates
    const channel = supabase
      .channel(`bureau-transactions-${bureauId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "fx_transactions",
          filter: `bureau_id=eq.${bureauId}`,
        },
        () => fetchTransactions()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [bureauId]);

  return {
    transactions,
    loading,
    error,
    fetchTransactions,
    executeTransaction,
    getRecentTransactions,
    getTodayTransactions,
  };
}
