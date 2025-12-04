-- Create enum for supported currencies
CREATE TYPE public.currency_code AS ENUM ('USD', 'EUR', 'GBP', 'LRD');

-- Create enum for transaction types
CREATE TYPE public.transaction_type AS ENUM ('buy', 'sell');

-- Create enum for transaction status
CREATE TYPE public.transaction_status AS ENUM ('pending', 'completed', 'failed', 'flagged');

-- Bureau currency accounts table - tracks balances per currency per bureau
CREATE TABLE public.bureau_currency_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bureau_id TEXT NOT NULL,
  currency currency_code NOT NULL,
  balance DECIMAL(18, 2) NOT NULL DEFAULT 0,
  available_balance DECIMAL(18, 2) NOT NULL DEFAULT 0,
  minimum_threshold DECIMAL(18, 2) DEFAULT 0,
  maximum_threshold DECIMAL(18, 2),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(bureau_id, currency)
);

-- FX transactions table - immutable audit trail
CREATE TABLE public.fx_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id TEXT NOT NULL UNIQUE,
  bureau_id TEXT NOT NULL,
  transaction_type transaction_type NOT NULL,
  from_currency currency_code NOT NULL,
  to_currency currency_code NOT NULL,
  from_amount DECIMAL(18, 2) NOT NULL,
  to_amount DECIMAL(18, 2) NOT NULL,
  exchange_rate DECIMAL(12, 6) NOT NULL,
  status transaction_status NOT NULL DEFAULT 'pending',
  operator_id TEXT,
  customer_verification_status TEXT DEFAULT 'unverified',
  gps_latitude DECIMAL(10, 8),
  gps_longitude DECIMAL(11, 8),
  location_verified BOOLEAN DEFAULT false,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Daily currency summaries for reporting
CREATE TABLE public.daily_currency_summaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bureau_id TEXT NOT NULL,
  currency currency_code NOT NULL,
  summary_date DATE NOT NULL DEFAULT CURRENT_DATE,
  opening_balance DECIMAL(18, 2) NOT NULL DEFAULT 0,
  closing_balance DECIMAL(18, 2) NOT NULL DEFAULT 0,
  total_purchases DECIMAL(18, 2) NOT NULL DEFAULT 0,
  total_sales DECIMAL(18, 2) NOT NULL DEFAULT 0,
  purchase_count INTEGER NOT NULL DEFAULT 0,
  sale_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(bureau_id, currency, summary_date)
);

-- Liquidity alerts table
CREATE TABLE public.liquidity_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bureau_id TEXT NOT NULL,
  currency currency_code NOT NULL,
  alert_type TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'warning',
  message TEXT NOT NULL,
  current_balance DECIMAL(18, 2),
  threshold_value DECIMAL(18, 2),
  is_resolved BOOLEAN DEFAULT false,
  resolved_at TIMESTAMP WITH TIME ZONE,
  resolved_by TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.bureau_currency_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fx_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_currency_summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.liquidity_alerts ENABLE ROW LEVEL SECURITY;

-- Public read policies (for demo - in production, restrict by role)
CREATE POLICY "Allow read access to bureau accounts" ON public.bureau_currency_accounts
  FOR SELECT USING (true);

CREATE POLICY "Allow insert to bureau accounts" ON public.bureau_currency_accounts
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow update to bureau accounts" ON public.bureau_currency_accounts
  FOR UPDATE USING (true);

CREATE POLICY "Allow read access to transactions" ON public.fx_transactions
  FOR SELECT USING (true);

CREATE POLICY "Allow insert to transactions" ON public.fx_transactions
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow update to transactions" ON public.fx_transactions
  FOR UPDATE USING (true);

CREATE POLICY "Allow read access to daily summaries" ON public.daily_currency_summaries
  FOR SELECT USING (true);

CREATE POLICY "Allow insert to daily summaries" ON public.daily_currency_summaries
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow update to daily summaries" ON public.daily_currency_summaries
  FOR UPDATE USING (true);

CREATE POLICY "Allow read access to liquidity alerts" ON public.liquidity_alerts
  FOR SELECT USING (true);

CREATE POLICY "Allow insert to liquidity alerts" ON public.liquidity_alerts
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow update to liquidity alerts" ON public.liquidity_alerts
  FOR UPDATE USING (true);

-- Function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Triggers for updated_at
CREATE TRIGGER update_bureau_currency_accounts_updated_at
  BEFORE UPDATE ON public.bureau_currency_accounts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_daily_currency_summaries_updated_at
  BEFORE UPDATE ON public.daily_currency_summaries
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Function to process transaction and update balances
CREATE OR REPLACE FUNCTION public.process_fx_transaction(
  p_transaction_id TEXT,
  p_bureau_id TEXT,
  p_transaction_type transaction_type,
  p_from_currency currency_code,
  p_to_currency currency_code,
  p_from_amount DECIMAL,
  p_to_amount DECIMAL,
  p_exchange_rate DECIMAL,
  p_operator_id TEXT DEFAULT NULL,
  p_gps_latitude DECIMAL DEFAULT NULL,
  p_gps_longitude DECIMAL DEFAULT NULL
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_from_balance DECIMAL;
  v_result JSON;
  v_tx_id UUID;
BEGIN
  -- Check if bureau has sufficient balance for the from_currency
  SELECT balance INTO v_from_balance
  FROM bureau_currency_accounts
  WHERE bureau_id = p_bureau_id AND currency = p_from_currency;

  -- If no account exists, create it with 0 balance
  IF v_from_balance IS NULL THEN
    INSERT INTO bureau_currency_accounts (bureau_id, currency, balance, available_balance)
    VALUES (p_bureau_id, p_from_currency, 0, 0);
    v_from_balance := 0;
  END IF;

  -- Check for insufficient balance and create alert
  IF v_from_balance < p_from_amount THEN
    INSERT INTO liquidity_alerts (bureau_id, currency, alert_type, severity, message, current_balance, threshold_value)
    VALUES (p_bureau_id, p_from_currency, 'INSUFFICIENT_BALANCE', 'error', 
            'Transaction blocked: Insufficient ' || p_from_currency || ' balance', 
            v_from_balance, p_from_amount);
    
    RETURN json_build_object('success', false, 'error', 'Insufficient balance for ' || p_from_currency);
  END IF;

  -- Insert the transaction
  INSERT INTO fx_transactions (
    transaction_id, bureau_id, transaction_type, from_currency, to_currency,
    from_amount, to_amount, exchange_rate, status, operator_id,
    gps_latitude, gps_longitude, completed_at
  )
  VALUES (
    p_transaction_id, p_bureau_id, p_transaction_type, p_from_currency, p_to_currency,
    p_from_amount, p_to_amount, p_exchange_rate, 'completed', p_operator_id,
    p_gps_latitude, p_gps_longitude, now()
  )
  RETURNING id INTO v_tx_id;

  -- Debit from_currency account
  UPDATE bureau_currency_accounts
  SET balance = balance - p_from_amount,
      available_balance = available_balance - p_from_amount
  WHERE bureau_id = p_bureau_id AND currency = p_from_currency;

  -- Credit to_currency account (create if not exists)
  INSERT INTO bureau_currency_accounts (bureau_id, currency, balance, available_balance)
  VALUES (p_bureau_id, p_to_currency, p_to_amount, p_to_amount)
  ON CONFLICT (bureau_id, currency)
  DO UPDATE SET 
    balance = bureau_currency_accounts.balance + p_to_amount,
    available_balance = bureau_currency_accounts.available_balance + p_to_amount;

  -- Update daily summaries for from_currency (sale)
  INSERT INTO daily_currency_summaries (bureau_id, currency, summary_date, total_sales, sale_count, closing_balance)
  VALUES (p_bureau_id, p_from_currency, CURRENT_DATE, p_from_amount, 1, 
          (SELECT balance FROM bureau_currency_accounts WHERE bureau_id = p_bureau_id AND currency = p_from_currency))
  ON CONFLICT (bureau_id, currency, summary_date)
  DO UPDATE SET 
    total_sales = daily_currency_summaries.total_sales + p_from_amount,
    sale_count = daily_currency_summaries.sale_count + 1,
    closing_balance = (SELECT balance FROM bureau_currency_accounts WHERE bureau_id = p_bureau_id AND currency = p_from_currency);

  -- Update daily summaries for to_currency (purchase)
  INSERT INTO daily_currency_summaries (bureau_id, currency, summary_date, total_purchases, purchase_count, closing_balance)
  VALUES (p_bureau_id, p_to_currency, CURRENT_DATE, p_to_amount, 1,
          (SELECT balance FROM bureau_currency_accounts WHERE bureau_id = p_bureau_id AND currency = p_to_currency))
  ON CONFLICT (bureau_id, currency, summary_date)
  DO UPDATE SET 
    total_purchases = daily_currency_summaries.total_purchases + p_to_amount,
    purchase_count = daily_currency_summaries.purchase_count + 1,
    closing_balance = (SELECT balance FROM bureau_currency_accounts WHERE bureau_id = p_bureau_id AND currency = p_to_currency);

  -- Check for low balance threshold alerts
  PERFORM check_liquidity_thresholds(p_bureau_id, p_from_currency);

  RETURN json_build_object('success', true, 'transaction_id', v_tx_id);
END;
$$;

-- Function to check liquidity thresholds and create alerts
CREATE OR REPLACE FUNCTION public.check_liquidity_thresholds(
  p_bureau_id TEXT,
  p_currency currency_code
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_account RECORD;
BEGIN
  SELECT * INTO v_account
  FROM bureau_currency_accounts
  WHERE bureau_id = p_bureau_id AND currency = p_currency;

  IF v_account IS NULL THEN
    RETURN;
  END IF;

  -- Check minimum threshold
  IF v_account.minimum_threshold > 0 AND v_account.balance < v_account.minimum_threshold THEN
    INSERT INTO liquidity_alerts (bureau_id, currency, alert_type, severity, message, current_balance, threshold_value)
    VALUES (p_bureau_id, p_currency, 'LOW_BALANCE', 'warning', 
            'Low ' || p_currency || ' balance: Below minimum threshold',
            v_account.balance, v_account.minimum_threshold)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Check for negative balance (critical)
  IF v_account.balance < 0 THEN
    INSERT INTO liquidity_alerts (bureau_id, currency, alert_type, severity, message, current_balance, threshold_value)
    VALUES (p_bureau_id, p_currency, 'NEGATIVE_BALANCE', 'error', 
            'Critical: Negative ' || p_currency || ' balance detected',
            v_account.balance, 0);
  END IF;
END;
$$;

-- Enable realtime for key tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.bureau_currency_accounts;
ALTER PUBLICATION supabase_realtime ADD TABLE public.fx_transactions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.liquidity_alerts;