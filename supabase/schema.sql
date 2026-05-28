CREATE TABLE IF NOT EXISTS bets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  sport TEXT NOT NULL,
  game TEXT NOT NULL,
  gamePk TEXT,
  team TEXT,
  player TEXT,
  market TEXT NOT NULL,
  pick TEXT NOT NULL,
  line REAL NOT NULL DEFAULT 0,
  odds INTEGER NOT NULL,
  book TEXT NOT NULL,
  units REAL NOT NULL DEFAULT 1,
  confidence INTEGER NOT NULL DEFAULT 5,
  risk TEXT NOT NULL DEFAULT 'medium',
  category TEXT NOT NULL DEFAULT 'other',
  reasoning TEXT,
  status TEXT NOT NULL DEFAULT 'PENDING',
  result TEXT,
  profit_loss REAL,
  source TEXT,
  opening_odds INTEGER,
  bet_odds INTEGER,
  current_odds INTEGER,
  closing_odds INTEGER,
  line_movement_cents INTEGER,
  clv_percent REAL,
  movement_direction TEXT,
  steam_move BOOLEAN DEFAULT FALSE,
  movement_timestamp TIMESTAMPTZ,
  movement_source TEXT,
  clv_category TEXT DEFAULT 'no_data',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bets_date ON bets(date);
CREATE INDEX IF NOT EXISTS idx_bets_status ON bets(status);
CREATE INDEX IF NOT EXISTS idx_bets_sport ON bets(sport);

CREATE TABLE IF NOT EXISTS daily_scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  sport TEXT NOT NULL,
  games_scanned INTEGER NOT NULL DEFAULT 0,
  bets_found INTEGER NOT NULL DEFAULT 0,
  bets_created INTEGER NOT NULL DEFAULT 0,
  top_plays INTEGER,
  safest_plays INTEGER,
  value_plays INTEGER,
  risky_plays INTEGER,
  passed_plays INTEGER,
  scan_duration_ms INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'completed',
  error TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_daily_scans_date ON daily_scans(date);

CREATE TABLE IF NOT EXISTS results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  bet_id UUID REFERENCES bets(id) ON DELETE CASCADE,
  sport TEXT NOT NULL,
  market TEXT NOT NULL,
  pick TEXT NOT NULL,
  actual_score TEXT,
  outcome TEXT NOT NULL,
  profit_loss REAL,
  game_pk TEXT,
  graded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  grade_source TEXT NOT NULL DEFAULT 'auto',
  notes TEXT
);

CREATE INDEX IF NOT EXISTS idx_results_date ON results(date);
CREATE INDEX IF NOT EXISTS idx_results_bet_id ON results(bet_id);

CREATE TABLE IF NOT EXISTS recaps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL UNIQUE,
  total_bets INTEGER NOT NULL DEFAULT 0,
  wins INTEGER NOT NULL DEFAULT 0,
  losses INTEGER NOT NULL DEFAULT 0,
  pushes INTEGER NOT NULL DEFAULT 0,
  pending INTEGER NOT NULL DEFAULT 0,
  units REAL NOT NULL DEFAULT 0,
  roi REAL NOT NULL DEFAULT 0,
  best_play TEXT,
  worst_play TEXT,
  best_category TEXT,
  worst_category TEXT,
  average_clv REAL,
  best_clv_play TEXT,
  worst_clv_play TEXT,
  lessons_learned TEXT[] DEFAULT '{}',
  avoid_tomorrow TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_recaps_date ON recaps(date);

CREATE TABLE IF NOT EXISTS rules_learned (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rule TEXT NOT NULL,
  category TEXT NOT NULL,
  confidence REAL NOT NULL DEFAULT 0,
  sample_size INTEGER NOT NULL DEFAULT 0,
  strength TEXT NOT NULL DEFAULT 'early_trend',
  type TEXT NOT NULL DEFAULT 'early_trend',
  details TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rules_learned_type ON rules_learned(type);
CREATE INDEX IF NOT EXISTS idx_rules_learned_strength ON rules_learned(strength);

CREATE TABLE IF NOT EXISTS email_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL,
  recipient TEXT NOT NULL,
  subject TEXT NOT NULL,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'sent',
  error TEXT,
  metadata JSONB
);

CREATE INDEX IF NOT EXISTS idx_email_logs_type ON email_logs(type);
CREATE INDEX IF NOT EXISTS idx_email_logs_sent_at ON email_logs(sent_at);

CREATE TABLE IF NOT EXISTS settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email_recipient TEXT NOT NULL DEFAULT '',
  enabled_sports TEXT[] NOT NULL DEFAULT '{baseball_mlb}',
  morning_scan_time TIME NOT NULL DEFAULT '08:00',
  final_card_time TIME NOT NULL DEFAULT '10:00',
  grade_time TIME NOT NULL DEFAULT '22:00',
  recap_time TIME NOT NULL DEFAULT '23:00',
  min_confidence INTEGER NOT NULL DEFAULT 4,
  max_units REAL NOT NULL DEFAULT 5,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO settings (id) VALUES (gen_random_uuid()) ON CONFLICT (id) DO NOTHING;

ALTER TABLE bets ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE results ENABLE ROW LEVEL SECURITY;
ALTER TABLE recaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE rules_learned ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all for authenticated users" ON bets FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all for authenticated users" ON daily_scans FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all for authenticated users" ON results FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all for authenticated users" ON recaps FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all for authenticated users" ON rules_learned FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all for authenticated users" ON email_logs FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all for authenticated users" ON settings FOR ALL TO authenticated USING (true);

CREATE POLICY "Allow all for service role" ON bets FOR ALL TO service_role USING (true);
CREATE POLICY "Allow all for service role" ON daily_scans FOR ALL TO service_role USING (true);
CREATE POLICY "Allow all for service role" ON results FOR ALL TO service_role USING (true);
CREATE POLICY "Allow all for service role" ON recaps FOR ALL TO service_role USING (true);
CREATE POLICY "Allow all for service role" ON rules_learned FOR ALL TO service_role USING (true);
CREATE POLICY "Allow all for service role" ON email_logs FOR ALL TO service_role USING (true);
CREATE POLICY "Allow all for service role" ON settings FOR ALL TO service_role USING (true);
