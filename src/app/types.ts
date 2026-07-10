export interface MatchDetails {
  team1: string;
  team2: string;
  team1Score: string;
  team2Score: string;
  team1Overs: string;
  team2Overs: string;
  matchStatus: string;
  seriesName: string;
  venue: string;
  resultSummary: string;
}

export interface RunRatePoint {
  over: number;
  team1RunsCumulative: number;
  team2RunsCumulative: number;
}

export interface Partnership {
  players: string;
  runs: number;
  balls: number;
  team: string;
}

export interface RunDistribution {
  boundariesPercent: number;
  singlesPercent: number;
  extrasPercent: number;
  totalRuns: number;
}

export interface KeyMoment {
  over: string;
  title: string;
  description: string;
  type: 'wicket' | 'milestone' | 'general';
  isCritical: boolean;
}

export interface SecondaryStats {
  currentRR: string;
  projectedScore: string;
  dotBallPercentage: string;
  winProbability: string;
}

export interface PlayerOfMatch {
  name: string;
  runs: string;
  balls: string;
  strikeRate: string;
  boundaries4s: string;
  boundaries6s: string;
  dotBallPercentage: string;
  impactScore: string;
  portraitUrl?: string;
}

export interface RadarStats {
  label1: string; // e.g. STRIKE RATE, ECONOMY, UTILITY
  val1: number;   // 0-100
  label2: string; // e.g. CONSISTENCY, WICKETS, CLUTCH
  val2: number;
  label3: string; // e.g. POWER, SPEED, AGILITY
  val3: number;
  label4: string; // e.g. PRESSURE, CONTROL, PRECISION
  val4: number;
}

export interface PlayerStats {
  name: string;
  role: string;
  runs: string;
  balls: string;
  strikeRate: string;
  wickets: string;
  overs: string;
  economy: string;
  status: 'ACTIVE' | 'BOWLING' | 'BENCHED';
  portraitUrl?: string;
  radarStats: RadarStats;
}

export interface WinProbabilityShiftPoint {
  over: number;
  liveProb: number;      // 0-100
  histAvgProb: number;   // 0-100
}

export interface BenchmarkMetrics {
  powerplayControl: { live: number; benchmark: number };
  boundaryFrequency: { live: number; benchmark: number };
  spinImpactScore: { live: number; benchmark: number };
  insightText: string;
}

export interface InningsSnapshot {
  teamName: string;
  totalScore: string;
  overs: string;
  runRate: string;
  last5Overs: string;
  partnership: string;
}

export interface VenueBenchmark {
  venueName: string;
  avg1stInnings: string;
  avgRunRate: string;
  winningScore: string;
  wktsPer10Overs: string;
}

export interface MatchData {
  matchDetails: MatchDetails;
  runRateComparison: RunRatePoint[];
  topPartnerships: Partnership[];
  runDistribution: RunDistribution;
  keyMoments: KeyMoment[];
  secondaryStats: SecondaryStats;
  playerOfMatch: PlayerOfMatch;
  players: PlayerStats[];
  winProbabilityShift: WinProbabilityShiftPoint[];
  benchmarkMetrics: BenchmarkMetrics;
  scoringMomentum: number[]; // over-by-over runs for team 1 (e.g. 10 values for current over segment)
  dotBallPressure: number[]; // over-by-over dot ball % for the match trend
  inningsSnapshot: InningsSnapshot;
  venueBenchmark: VenueBenchmark;
}
