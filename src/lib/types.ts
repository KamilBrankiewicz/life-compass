export interface WheelEntry {
  id: string;
  user_id: string;
  created_at: string;
  career: number;
  finances: number;
  health: number;
  close_relationships: number;
  social: number;
  personal_growth: number;
  rest_fun: number;
  environment: number;
  note: string | null;
}

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  specific: string;
  measurable: string;
  achievable_note: string | null;
  relevant_to: string | null;
  deadline: string | null;
  area: string;
  status: string;
  status_note: string | null;
  status_changed_at: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface ActionItem {
  id: string;
  user_id: string;
  goal_id: string | null;
  text: string;
  due_date: string | null;
  done_at: string | null;
  created_at: string;
}

export interface WeeklyCheckin {
  id: string;
  user_id: string;
  week_start: string;
  what_happened: string | null;
  wins: string | null;
  stuck: string | null;
  sleep_quality: number | null;
  rest_quality: number | null;
  relationship_time: number | null;
  phone_hours_estimate: number | null;
  mood: number | null;
  next_steps: string[] | null;
  created_at: string;
}

export interface AvoidedItem {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category: string;
  resurface_interval_days: number;
  last_surfaced_at: string;
  resolved_at: string | null;
  postpone_count: number;
  created_at: string;
}

export interface Decision {
  id: string;
  user_id: string;
  title: string;
  deadline: string | null;
  status: string;
  area: string | null;
  final_choice: string | null;
  final_reason: string | null;
  cost_of_waiting: string | null;
  created_at: string;
  decided_at: string | null;
  review_score: number | null;
  review_note: string | null;
}

export interface DecisionOption {
  id: string;
  decision_id: string;
  name: string;
}

export interface DecisionCriteria {
  id: string;
  decision_id: string;
  name: string;
  weight: number;
}

export interface DecisionScore {
  id: string;
  option_id: string;
  criteria_id: string;
  score: number;
}

export interface NeedDiscovery {
  id: string;
  user_id: string;
  initial_solution: string;
  why_important: string | null;
  discovered_need: string | null;
  alternatives: string | null;
  area: string | null;
  created_at: string;
}

export interface QuarterlyReview {
  id: string;
  user_id: string;
  period: string;
  goals_review: string | null;
  wheel_comparison: string | null;
  what_keep: string | null;
  what_drop: string | null;
  what_add: string | null;
  big_decisions_status: string | null;
  notes: string | null;
  created_at: string;
}

export interface HealthReminder {
  id: string;
  user_id: string;
  title: string;
  due_date: string | null;
  done_at: string | null;
  questions: string[] | null;
  notes: string | null;
  created_at: string;
}
