-- Life Compass v2 — SQL Migrations
-- Uruchom te zapytania w Supabase SQL Editor w kolejności

-- ============================================================
-- FAZA 1: Uzupełnienie MVP
-- ============================================================

ALTER TABLE goals ADD COLUMN IF NOT EXISTS status_note text;
ALTER TABLE goals ADD COLUMN IF NOT EXISTS status_changed_at timestamptz;

-- ============================================================
-- FAZA 2: Wydanie 2 — SHOULD
-- ============================================================

-- Wizualna eskalacja odkładanych spraw
ALTER TABLE avoided_items ADD COLUMN IF NOT EXISTS postpone_count int DEFAULT 0;

-- Moduł decyzyjny
CREATE TABLE IF NOT EXISTS decisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) NOT NULL,
  title text NOT NULL,
  deadline date,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'decided', 'deferred')),
  area text,
  final_choice text,
  final_reason text,
  cost_of_waiting text,
  created_at timestamptz DEFAULT now(),
  decided_at timestamptz,
  review_score int CHECK (review_score BETWEEN 1 AND 5),
  review_note text
);

CREATE TABLE IF NOT EXISTS decision_options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  decision_id uuid REFERENCES decisions(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL
);

CREATE TABLE IF NOT EXISTS decision_criteria (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  decision_id uuid REFERENCES decisions(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  weight int NOT NULL DEFAULT 3 CHECK (weight BETWEEN 1 AND 5)
);

CREATE TABLE IF NOT EXISTS decision_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  option_id uuid REFERENCES decision_options(id) ON DELETE CASCADE NOT NULL,
  criteria_id uuid REFERENCES decision_criteria(id) ON DELETE CASCADE NOT NULL,
  score int NOT NULL DEFAULT 3 CHECK (score BETWEEN 1 AND 5),
  UNIQUE (option_id, criteria_id)
);

-- RLS for decisions
ALTER TABLE decisions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own decisions" ON decisions FOR ALL USING (auth.uid() = user_id);

ALTER TABLE decision_options ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own decision options" ON decision_options FOR ALL
  USING (decision_id IN (SELECT id FROM decisions WHERE user_id = auth.uid()));

ALTER TABLE decision_criteria ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own decision criteria" ON decision_criteria FOR ALL
  USING (decision_id IN (SELECT id FROM decisions WHERE user_id = auth.uid()));

ALTER TABLE decision_scores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own decision scores" ON decision_scores FOR ALL
  USING (option_id IN (
    SELECT do2.id FROM decision_options do2
    JOIN decisions d ON d.id = do2.decision_id
    WHERE d.user_id = auth.uid()
  ));

-- ============================================================
-- FAZA 3: Wydanie 3 — COULD
-- ============================================================

CREATE TABLE IF NOT EXISTS needs_discoveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) NOT NULL,
  initial_solution text NOT NULL,
  why_important text,
  discovered_need text,
  alternatives text,
  area text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE needs_discoveries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own needs" ON needs_discoveries FOR ALL USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS quarterly_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) NOT NULL,
  period text NOT NULL,
  goals_review text,
  wheel_comparison text,
  what_keep text,
  what_drop text,
  what_add text,
  big_decisions_status text,
  notes text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE quarterly_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own quarterly reviews" ON quarterly_reviews FOR ALL USING (auth.uid() = user_id);
