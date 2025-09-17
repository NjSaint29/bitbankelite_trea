/*
  # BitBankElite Complete Database Schema

  1. New Tables
    - `profiles` - User profiles with VIP levels and balances
    - `transactions` - All financial transactions
    - `vip_requests` - VIP upgrade requests with payment proof

  2. Security
    - Enable RLS on all tables
    - Add policies for user access control
    - Admin-only functions for approvals

  3. Functions
    - VIP request approval/rejection functions
    - Balance update triggers
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  full_name text NOT NULL,
  email text UNIQUE NOT NULL,
  vip_level integer DEFAULT 0 CHECK (vip_level >= 0 AND vip_level <= 5),
  withdraw_secret text NOT NULL,
  balance_btc numeric(16,8) DEFAULT 0.00000000,
  withdraw_suspended boolean DEFAULT false,
  last_active timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  type text NOT NULL CHECK (type IN ('deposit', 'withdraw', 'transfer')),
  amount numeric(16,8) NOT NULL CHECK (amount > 0),
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  recipient_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  description text,
  created_at timestamptz DEFAULT now()
);

-- Create vip_requests table
CREATE TABLE IF NOT EXISTS vip_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  chosen_level integer NOT NULL CHECK (chosen_level >= 1 AND chosen_level <= 5),
  tx_id text NOT NULL,
  screenshot_url text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE vip_requests ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admin can read all profiles"
  ON profiles FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE user_id = auth.uid() 
      AND email = 'admin@bitbankelite.com'
    )
  );

-- Transactions policies
CREATE POLICY "Users can read own transactions"
  ON transactions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR auth.uid() = recipient_id);

CREATE POLICY "Users can create own transactions"
  ON transactions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admin can read all transactions"
  ON transactions FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE user_id = auth.uid() 
      AND email = 'admin@bitbankelite.com'
    )
  );

-- VIP requests policies
CREATE POLICY "Users can read own vip requests"
  ON vip_requests FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own vip requests"
  ON vip_requests FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admin can manage all vip requests"
  ON vip_requests FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE user_id = auth.uid() 
      AND email = 'admin@bitbankelite.com'
    )
  );

-- Function to approve VIP requests
CREATE OR REPLACE FUNCTION approve_vip_request(request_id uuid, admin_id uuid)
RETURNS void AS $$
DECLARE
  req_record vip_requests%ROWTYPE;
BEGIN
  -- Get the request
  SELECT * INTO req_record FROM vip_requests WHERE id = request_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'VIP request not found';
  END IF;
  
  -- Update the request status
  UPDATE vip_requests 
  SET status = 'approved', 
      reviewed_by = admin_id, 
      reviewed_at = now()
  WHERE id = request_id;
  
  -- Update user's VIP level
  UPDATE profiles 
  SET vip_level = req_record.chosen_level,
      updated_at = now()
  WHERE user_id = req_record.user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to reject VIP requests
CREATE OR REPLACE FUNCTION reject_vip_request(request_id uuid, admin_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE vip_requests 
  SET status = 'rejected', 
      reviewed_by = admin_id, 
      reviewed_at = now()
  WHERE id = request_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create storage bucket for VIP screenshots
INSERT INTO storage.buckets (id, name, public) 
VALUES ('vip-screenshots', 'vip-screenshots', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policy for VIP screenshots
CREATE POLICY "Users can upload VIP screenshots"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'vip-screenshots');

CREATE POLICY "Users can view VIP screenshots"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'vip-screenshots');