'use client';

import React, { useState, useEffect, useRef } from 'react';
import { MatchData } from './types';
import { parseMatchHtml, parseMatchImage } from './gemini';
import {
  RadarChart,
  LineChart,
  DonutChart,
  PartnershipBarChart,
  ScoringMomentum,
} from '../components/charts';

// ==========================================
// MOCK DATA (DEFAULT MATCH - IND vs SA)
// ==========================================
const mockIndVsAus: MatchData = {
  matchDetails: {
    team1: 'IND',
    team2: 'SA',
    team1Score: '176/7',
    team2Score: '169/8',
    team1Overs: '20.0',
    team2Overs: '20.0',
    matchStatus: 'COMPLETED • T20 WORLD CUP FINAL',
    seriesName: 'ICC Men\'s T20 World Cup 2024',
    venue: 'Kensington Oval, Bridgetown, Barbados',
    resultSummary: 'India won by 7 runs',
  },
  runRateComparison: [
    { over: 0, team1RunsCumulative: 0, team2RunsCumulative: 0 },
    { over: 5, team1RunsCumulative: 45, team2RunsCumulative: 42 },
    { over: 10, team1RunsCumulative: 75, team2RunsCumulative: 81 },
    { over: 15, team1RunsCumulative: 118, team2RunsCumulative: 147 },
    { over: 17, team1RunsCumulative: 150, team2RunsCumulative: 156 },
    { over: 18, team1RunsCumulative: 156, team2RunsCumulative: 161 },
    { over: 19, team1RunsCumulative: 167, team2RunsCumulative: 163 },
    { over: 20, team1RunsCumulative: 176, team2RunsCumulative: 169 },
  ],
  topPartnerships: [
    { players: 'Kohli & Axar', runs: 72, balls: 54, team: 'IND' },
    { players: 'Kohli & Dube', runs: 57, balls: 33, team: 'IND' },
    { players: 'Klaasen & Miller', runs: 45, balls: 22, team: 'SA' },
  ],
  runDistribution: {
    boundariesPercent: 62,
    singlesPercent: 30,
    extrasPercent: 8,
    totalRuns: 176,
  },
  keyMoments: [
    {
      over: '19.1 OVERS',
      title: 'WICKET! Miller caught by Surya',
      description: 'Suryakumar Yadav takes an unbelievable catch on the boundary rope. Match turns completely.',
      type: 'wicket',
      isCritical: true,
    },
    {
      over: '16.0 OVERS',
      title: 'Klaasen onslaught',
      description: 'Heinrich Klaasen hits 24 runs off the over, bringing South Africa into a winning position.',
      type: 'general',
      isCritical: false,
    },
    {
      over: '18.3 OVERS',
      title: 'WICKET! Bumrah bowls Jansen',
      description: 'Bumrah delivers a magical in-swinger to dismiss Jansen, leaving SA needing 20 off 9 balls.',
      type: 'wicket',
      isCritical: true,
    },
    {
      over: '14.2 OVERS',
      title: 'Fifty for Kohli',
      description: 'Virat Kohli anchors the innings to raise his half-century in 48 balls.',
      type: 'milestone',
      isCritical: false,
    },
  ],
  secondaryStats: {
    currentRR: '8.80',
    projectedScore: '176',
    dotBallPercentage: '24%',
    winProbability: '100',
  },
  playerOfMatch: {
    name: 'Virat Kohli',
    runs: '76',
    balls: '59',
    strikeRate: '128.81',
    boundaries4s: '6',
    boundaries6s: '2',
    dotBallPercentage: '22%',
    impactScore: '8.9',
    portraitUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAXB4HqyeROy5jlZCJ3Pmon5xHPOhJfpdek4MY5nHRIxInS7qZ2CkDOflyP0RJ7GcOsPsy8T7BkefzXwL5tnWyi6IBNclAxOG5LGAsKNy3IaiU1orINzXatYP8iODDwFoG1g8PMYhP1iyHVI0vDQfea2kLqKuLb3QOZcRxGzc9NLyS2gn0vzoa7LYaGVThBca8UAHsm7jGXjVHVzHIbiM219_8C_GTU9hZm2jx8G9Nr81j8fyIVPOu55nIsEXaTj9FTVQ7FZtm1Ew',
  },
  players: [
    {
      name: 'Virat Kohli',
      role: 'Top Order',
      runs: '76',
      balls: '59',
      strikeRate: '128.8',
      wickets: '-',
      overs: '-',
      economy: '-',
      status: 'ACTIVE',
      portraitUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCVJHMiHVglGjnCrM2-Bq6mXm5jI93b1TX27VwcqZso8Iub7Mip7szUmjirh_63TZPWcWa734t60bn-cWbH3ch175Je4jEmzMp3nWphB1IKVhOgc7iZS1ZNR2aiZcaIMTmNw74Qq7SCoABdbSPisXaQkWPOrOWJnyZVwOwtvGOjk54C5pdIZTPyWMvYoK9xF4QUUyepv4uTH7yBGwlc6lvHHk3v298qq1B419icCmXdPhxyldb-eM0ZVOCRVpn5GkvtxT-brDgiqg',
      radarStats: { label1: 'STRIKE RATE', val1: 80, label2: 'CONSISTENCY', val2: 95, label3: 'POWER', val3: 75, label4: 'PRESSURE', val4: 95 },
    },
    {
      name: 'Jasprit Bumrah',
      role: 'Fast Bowler',
      runs: '-',
      balls: '-',
      strikeRate: '-',
      wickets: '2',
      overs: '4.0',
      economy: '4.50',
      status: 'BOWLING',
      portraitUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBueWe5aBZR1c--WAwvMoeAuLTfdE2rYeOCfLK7cLfkfEN9gWP0mmoPrI22dx6oBO1qvnJwjATAoO83NfnO_jVk2ZxuX7482BU5wb7BOyLbO7OZZmgyWEJgC9Pb0UgeJ2nOiO7RCMLY4QL_AvSfmHE9UKalyuHX784KCCkYmYEOnNvGu1fxzIHhxVqGqmhLij84FMIU6WKp0K1tkX5NN3xn2rCxZ2koFc9vOlvFxzun6LCGzlxJnF5PyuEBjO4T11fGfAbnEvXxVA',
      radarStats: { label1: 'ECONOMY', val1: 95, label2: 'WICKETS', val2: 90, label3: 'SPEED', val3: 88, label4: 'CONTROL', val4: 95 },
    },
    {
      name: 'Hardik Pandya',
      role: 'All-rounder',
      runs: '5',
      balls: '2',
      strikeRate: '250.0',
      wickets: '3',
      overs: '3.0',
      economy: '6.67',
      status: 'ACTIVE',
      portraitUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBAJYR1luAVgSwa3dG78ArIn_4lZ33tZzylfNiJf4S6hVDtaNh_RbkYIoHYYwI2tcgbAQUt33b_v5p0L4gGjkn4YhIUYCJAYLfPcdIQWGRjL5ghYoW6pCAZNJGjYtqRmlAmkOUhH5080l0QhP2hT43ggfpquqPlRJ-YpCyo23zPsO6iuWzku6IBP4P5MNGlR2qewb3A_lJFldPYLlV2tbHkHMnjnKC0EZN4dLKRnhm7Y77XtrgEcJdwJVoNs5EqlKH4yQir_Ozw0A',
      radarStats: { label1: 'STRIKE RATE', val1: 85, label2: 'CONSISTENCY', val2: 80, label3: 'POWER', val3: 85, label4: 'PRESSURE', val4: 90 },
    },
    {
      name: 'Axar Patel',
      role: 'All-rounder',
      runs: '47',
      balls: '31',
      strikeRate: '151.6',
      wickets: '1',
      overs: '4.0',
      economy: '12.25',
      status: 'ACTIVE',
      portraitUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB1NGIvyoOv5HB1j_38lo0c-MUHA8jgOXj9kVQmgX1GSwYU_5u4zTEZyeg2OV-0UacZNi_Vg5hdk-O51uOqcyeBYMHYIHIiVFGTsc3Uw5Egjq69IOCXuIZtL3BFWnNZ-5PXdepYidcCnvi299bEWGfAv9AoDUgYTvYiE4WlFt3g_vQWtO8eONIQ08wBNKvO_J38BzgHjonqIIaGJmN5k28Tq0mHTMPgXnEYX4HjfpXPMpEcKqZPx_rkwPrSzsHsIKEsTlMyOfLzUQ',
      radarStats: { label1: 'UTILITY', val1: 90, label2: 'CLUTCH', val2: 85, label3: 'AGILITY', val3: 80, label4: 'PRECISION', val4: 80 },
    },
  ],
  winProbabilityShift: [
    { over: 0, liveProb: 50, histAvgProb: 50 },
    { over: 5, liveProb: 55, histAvgProb: 50 },
    { over: 10, liveProb: 40, histAvgProb: 50 },
    { over: 15, liveProb: 15, histAvgProb: 50 },
    { over: 17, liveProb: 4, histAvgProb: 50 },
    { over: 18, liveProb: 35, histAvgProb: 50 },
    { over: 19, liveProb: 80, histAvgProb: 50 },
    { over: 20, liveProb: 100, histAvgProb: 50 },
  ],
  benchmarkMetrics: {
    powerplayControl: { live: 75, benchmark: 68 },
    boundaryFrequency: { live: 85, benchmark: 60 },
    spinImpactScore: { live: 55, benchmark: 70 },
    insightText: 'India clawed back from a 4% win probability at the end of the 15th over of South Africa\'s chase to win by 7 runs.',
  },
  scoringMomentum: [8, 9, 12, 6, 8, 14, 5, 8, 12, 10],
  dotBallPressure: [25, 30, 20, 45, 18, 35, 12, 38, 22, 28],
  inningsSnapshot: {
    teamName: 'IND',
    totalScore: '176/7',
    overs: '20.0',
    runRate: '8.80',
    last5Overs: '52/2',
    partnership: '12 (7)',
  },
  venueBenchmark: {
    venueName: 'Bridgetown Benchmarks',
    avg1stInnings: '160/6',
    avgRunRate: '8.00',
    winningScore: '165+',
    wktsPer10Overs: '2.8',
  },
};

const mockEngVsSa: MatchData = {
  ...mockIndVsAus,
  matchDetails: {
    ...mockIndVsAus.matchDetails,
    team1: 'IND',
    team2: 'PAK',
    team1Score: '119/10',
    team2Score: '113/7',
    team1Overs: '19.0',
    team2Overs: '20.0',
    matchStatus: 'COMPLETED • T20 WORLD CUP',
    seriesName: 'ICC Men\'s T20 World Cup 2024',
    venue: 'Nassau County International Cricket Stadium, New York',
    resultSummary: 'India won by 6 runs',
  },
  inningsSnapshot: {
    teamName: 'IND',
    totalScore: '119/10',
    overs: '19.0',
    runRate: '6.26',
    last5Overs: '24/5',
    partnership: '4 (5)',
  },
};

const mockMiVsCsk: MatchData = {
  ...mockIndVsAus,
  matchDetails: {
    ...mockIndVsAus.matchDetails,
    team1: 'RCB',
    team2: 'CSK',
    team1Score: '173/6',
    team2Score: '176/4',
    team1Overs: '20.0',
    team2Overs: '18.4',
    matchStatus: 'COMPLETED • IPL OPENER',
    seriesName: 'Indian Premier League 2024',
    venue: 'MA Chidambaram Stadium, Chennai',
    resultSummary: 'CSK won by 6 wickets',
  },
  inningsSnapshot: {
    teamName: 'CSK',
    totalScore: '176/4',
    overs: '18.4',
    runRate: '9.42',
    last5Overs: '48/1',
    partnership: '22 (11)',
  },
};

export default function Page() {
  // Navigation State
  const [currentTab, setCurrentTab] = useState<'setup' | 'summary' | 'players' | 'comparative'>('setup');
  
  // API Key State
  const [apiKey, setApiKey] = useState<string>('');
  const [showKeyModal, setShowKeyModal] = useState<boolean>(false);
  const [showKeyText, setShowKeyText] = useState<boolean>(false);

  // App State
  const [scorecardUrl, setScorecardUrl] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [matchData, setMatchData] = useState<MatchData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load API Key on Mount
  useEffect(() => {
    const savedKey = localStorage.getItem('gemini_api_key');
    if (savedKey) {
      setApiKey(savedKey);
    } else {
      setShowKeyModal(true);
    }
  }, []);

  const handleSaveApiKey = () => {
    localStorage.setItem('gemini_api_key', apiKey);
    setShowKeyModal(false);
  };

  const handleClearApiKey = () => {
    localStorage.removeItem('gemini_api_key');
    setApiKey('');
  };

  // Analyze URL Scorecard
  const handleAnalyzeUrl = async () => {
    if (!apiKey) {
      setErrorMsg('Please save your Gemini API Key in Settings first.');
      setShowKeyModal(true);
      return;
    }

    if (!scorecardUrl) {
      setErrorMsg('Please paste a valid Cricbuzz Scorecard URL.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setLoadingMessage('Fetching scorecard data from Cricbuzz...');

    try {
      // 1. Fetch HTML using Next.js proxy route
      const fetchUrl = `/api/fetch-scorecard?url=${encodeURIComponent(scorecardUrl)}`;
      const response = await fetch(fetchUrl);
      if (!response.ok) {
        const errorJson = await response.json();
        throw new Error(errorJson.error || 'Failed to fetch the Cricbuzz URL.');
      }
      const htmlText = await response.text();

      setLoadingMessage('Parsing match details with Gemini AI (Gemini 3.5 Flash)...');
      // 2. Parse HTML using Gemini API
      const parsedData = await parseMatchHtml(htmlText, apiKey);
      
      setMatchData(parsedData);
      setCurrentTab('summary');
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'An error occurred during analysis.');
    } finally {
      setLoading(false);
    }
  };

  // Analyze Image File
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!apiKey) {
      setErrorMsg('Please save your Gemini API Key in Settings first.');
      setShowKeyModal(true);
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setLoadingMessage('Uploading and processing image...');

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64Str = (reader.result as string).split(',')[1];
        setLoadingMessage('Gemini visual match analysis in progress (Gemini 3.5 Flash)...');
        
        const parsedData = await parseMatchImage(base64Str, file.type, apiKey);
        setMatchData(parsedData);
        setCurrentTab('summary');
      } catch (err: any) {
        console.error(err);
        setErrorMsg(err.message || 'Failed to analyze scoreboard image.');
      } finally {
        setLoading(false);
      }
    };
    reader.onerror = () => {
      setErrorMsg('Failed to read the upload file.');
      setLoading(false);
    };
    reader.readAsDataURL(file);
  };

  const loadMockMatch = (data: MatchData) => {
    setMatchData(data);
    setCurrentTab('summary');
    setErrorMsg('');
  };

  const displayedData = matchData || mockIndVsAus;

  return (
    <div className="bg-background text-on-background min-h-screen font-body-md relative flex flex-col">
      {/* Background grid patterns */}
      <div className="absolute inset-0 bg-grid-pattern pointer-events-none z-0" />

      {/* TopNavBar */}
      <header className="fixed top-0 w-full bg-surface/60 backdrop-blur-xl border-b border-white/10 shadow-[0_0_20px_rgba(75,226,119,0.05)] z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full max-w-[1600px] mx-auto">
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => setCurrentTab('setup')}>
            <span className="font-headline-lg text-headline-lg font-extrabold text-primary tracking-tight">Velocity Analytics</span>
          </div>
          
          {/* Top Tabs (for Desktop/tablet) */}
          <nav className="hidden md:flex gap-6">
            <button
              className={`font-headline-lg text-headline-lg pb-1 border-b-2 transition-colors cursor-pointer ${
                currentTab !== 'setup' ? 'text-primary border-primary' : 'text-on-surface-variant border-transparent hover:text-primary'
              }`}
              onClick={() => {
                if (currentTab === 'setup') {
                  setCurrentTab('summary');
                }
              }}
            >
              Dashboard
            </button>
            <button
              className={`font-headline-lg text-headline-lg pb-1 border-b-2 transition-colors cursor-pointer ${
                currentTab === 'setup' ? 'text-primary border-primary' : 'text-on-surface-variant border-transparent hover:text-primary'
              }`}
              onClick={() => setCurrentTab('setup')}
            >
              Archive
            </button>
          </nav>

          <div className="flex items-center gap-4">
            {currentTab !== 'setup' && (
              <button
                className="bg-primary text-on-primary-fixed font-bold py-4 px-6 rounded-lg text-xs hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-1 cursor-pointer"
                onClick={() => setCurrentTab('setup')}
              >
                <span className="material-symbols-outlined text-[16px]">add</span> ANALYZE MATCH
              </button>
            )}
            
            <button
              className="text-on-surface-variant hover:text-primary transition-colors active:scale-95 duration-200 cursor-pointer"
              onClick={() => setShowKeyModal(true)}
            >
              <span className="material-symbols-outlined">settings</span>
            </button>
            <div className="w-10 h-10 rounded-full bg-surface-container-high border border-white/10 overflow-hidden">
              <img 
                className="w-full h-full object-cover" 
                alt="Analyst Pro" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuB1aRytt_BWJJ0yunYt0aWsR3buIokylcDSupdvtzHDZVMttNv7Z11cTqNOTgAN3jG5P11b2drLrIAMALr-v08QfbCgU05Z5KZizO7RHfNnvrvx3GoZ_C5yN5XKWmejas1tSGCGjbRfry29-EKseheo4bWpABqvCxaTiqp6AsPlGtC0hMUDrKILkbZSq3TI43d9mTErVlsjwY-H08lxVSlLHMaUe2iqocnq_b4pFuyGWycqx9raEey3TPi4QC1_Pz1D6P648kec_g" 
              />
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 pt-[72px]">
        {/* SideNavBar (Desktop Only) - Shows only when dashboard is active */}
        {currentTab !== 'setup' && (
          <aside className="hidden md:flex fixed left-0 h-[calc(100vh-72px)] w-64 top-[72px] flex-col gap-4 py-6 bg-surface-container/40 backdrop-blur-xl border-r border-white/10 z-40">
            <div className="px-6 mb-6">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-surface-bright ring-1 ring-white/10">
                  <img 
                    alt="User Profile" 
                    className="w-full h-full object-cover" 
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuAlYJiF8wYSQbvTbumo6_asm2ijFjFUB4WauPA2VNO2tZezyBnHBiuWgGCEjyYouvTYHFxDnElRXYA_gmebZjqQqq1b4ipgiMGJuK9344VOnuabI0gZ3UuwhCEC3CQAyCxX1YT0a25Oc23YJKZg77nH2gRCecf-wxzQ2QTRofUiwCtIFDThsmLweOtZmsQ9ISgtJ72HLb0-gQEqgSs0tuMJfxp2p6yQwlPYurK4aI7cuS1Xw9j3OHe9aveq6tY-CGHNS5Yf8ufv4Q"
                  />
                </div>
                <div>
                  <div className="font-title-md text-sm text-primary font-bold">Cricket Hub</div>
                  <div className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Pro Access</div>
                </div>
              </div>
            </div>
            <nav className="flex flex-col">
              <button
                className={`flex items-center gap-4 px-6 py-4 transition-all text-left cursor-pointer w-full ${
                  currentTab === 'summary'
                    ? 'text-primary font-bold border-r-4 border-primary bg-primary/5'
                    : 'text-on-surface-variant hover:bg-white/5'
                }`}
                onClick={() => setCurrentTab('summary')}
              >
                <span className="material-symbols-outlined">analytics</span>
                <span className="font-title-md text-title-md">Summary</span>
              </button>
              <button
                className={`flex items-center gap-4 px-6 py-4 transition-all text-left cursor-pointer w-full ${
                  currentTab === 'players'
                    ? 'text-primary font-bold border-r-4 border-primary bg-primary/5'
                    : 'text-on-surface-variant hover:bg-white/5'
                }`}
                onClick={() => setCurrentTab('players')}
              >
                <span className="material-symbols-outlined">groups</span>
                <span className="font-title-md text-title-md">Players</span>
              </button>
              <button
                className={`flex items-center gap-4 px-6 py-4 transition-all text-left cursor-pointer w-full ${
                  currentTab === 'comparative'
                    ? 'text-primary font-bold border-r-4 border-primary bg-primary/5'
                    : 'text-on-surface-variant hover:bg-white/5'
                }`}
                onClick={() => setCurrentTab('comparative')}
              >
                <span className="material-symbols-outlined">compare_arrows</span>
                <span className="font-title-md text-title-md">Comparative</span>
              </button>
            </nav>
          </aside>
        )}

        {/* Main Canvas Area */}
        <main
          className={`flex-grow px-4 md:px-6 pb-10 max-w-[1600px] mx-auto w-full z-10 ${
            currentTab !== 'setup' ? 'md:ml-64' : ''
          }`}
        >
          {/* Error Alert Box */}
          {errorMsg && (
            <div className="mt-4 bg-error/10 border border-error/20 p-4 rounded-xl flex items-center gap-4 max-w-4xl mx-auto">
              <span className="material-symbols-outlined text-error">warning</span>
              <p className="text-sm text-error font-medium">{errorMsg}</p>
            </div>
          )}

          {/* LOADING SCREEN */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-10 min-h-[60vh] text-center">
              <div className="w-16 h-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin mb-6" />
              <h2 className="font-title-md text-title-md text-white mb-1">Velocity AI Analysis</h2>
              <p className="font-body-md text-on-surface-variant text-sm max-w-md animate-pulse">{loadingMessage}</p>
            </div>
          ) : !matchData && currentTab !== 'setup' ? (
            <div className="flex flex-col items-center justify-center py-20 text-center glass-panel rounded-xl max-w-4xl mx-auto mt-8 p-10">
              <span className="material-symbols-outlined text-primary text-6xl mb-4">sports_cricket</span>
              <h2 className="font-headline-lg text-headline-lg text-white mb-2">No Match Scorecard Analyzed</h2>
              <p className="font-body-md text-on-surface-variant max-w-md mb-6 text-sm">
                Please enter scoreboard to view analysis.
              </p>
              <button
                className="bg-primary text-on-primary-fixed font-bold py-3 px-6 rounded-lg hover:scale-105 active:scale-95 transition-all cursor-pointer text-xs"
                onClick={() => setCurrentTab('setup')}
              >
                GO TO SETUP / ARCHIVE
              </button>
            </div>
          ) : (
            <>
              {/* TAB 1: SETUP HUB */}
              {currentTab === 'setup' && (
                <div className="max-w-[1200px] mx-auto pt-8">
                  {/* Hero Header */}
                  <section className="flex flex-col items-center text-center mb-10">
                    <h1 className="font-display-lg text-display-lg mb-4 text-on-surface">
                      Master the <span className="text-primary">Velocity</span> of the Game
                    </h1>
                    <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl mb-10">
                      High-performance cricket intelligence at your fingertips. Input a match URL or upload scoreboard visuals to unlock professional-grade player insights and predictive analytics.
                    </p>

                    {/* Bento Box Setup Controls */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full">
                      {/* URL Card */}
                      <div className="lg:col-span-7 glass-card p-6 rounded-xl flex flex-col gap-4 text-left">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-primary">link</span>
                          <h2 className="font-title-md text-title-md">Live Scoreboard Integration</h2>
                        </div>
                        <div className="relative">
                          <input
                            className="w-full bg-surface-container-lowest border-b border-white/20 focus:border-primary outline-none py-4 px-4 text-on-surface transition-all font-body-md placeholder:text-on-surface-variant/40"
                            placeholder="Paste Cricbuzz Scoreboard URL here..."
                            type="text"
                            value={scorecardUrl}
                            onChange={(e) => setScorecardUrl(e.target.value)}
                          />
                        </div>
                        <p className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest opacity-60">
                          Example: cricbuzz.com/live-cricket-scorecard/...
                        </p>
                        <div className="mt-auto pt-6">
                          <button
                            className="w-full bg-primary text-on-primary-fixed font-bold py-4 px-6 rounded-lg flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all shadow-[0_0_30px_rgba(75,226,119,0.2)] cursor-pointer"
                            onClick={handleAnalyzeUrl}
                          >
                            <span className="material-symbols-outlined">analytics</span>
                            ANALYZE MATCH
                          </button>
                        </div>
                      </div>

                      {/* Image Upload Zone */}
                      <div
                        className="lg:col-span-5 glass-card p-6 rounded-xl flex flex-col items-center justify-center text-center border-dashed border-2 border-white/10 hover:border-primary/50 transition-colors group cursor-pointer relative overflow-hidden"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <span className="material-symbols-outlined text-primary text-5xl mb-4 group-hover:scale-110 transition-transform">
                          cloud_upload
                        </span>
                        <h3 className="font-title-md text-title-md mb-1 text-white">Visual Capture</h3>
                        <p className="font-body-md text-body-md text-on-surface-variant max-w-xs text-sm">
                          Drag and drop match screenshots or browse local storage
                        </p>
                        <div className="mt-4 flex gap-2">
                          <span className="px-2 py-1 bg-surface-container-high rounded-full font-label-sm text-label-sm text-on-surface-variant border border-white/10">JPG</span>
                          <span className="px-2 py-1 bg-surface-container-high rounded-full font-label-sm text-label-sm text-on-surface-variant border border-white/10">PNG</span>
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          ref={fileInputRef}
                          onChange={handleImageUpload}
                        />
                      </div>
                    </div>
                  </section>

                  {/* Mock Matches Pre-loads */}
                  <section className="mt-10">
                    <div className="flex justify-between items-end mb-4">
                      <h3 className="font-title-md text-title-md border-l-4 border-primary pl-md text-white">Recent Match Analyses</h3>
                      <button className="font-label-sm text-label-sm text-primary hover:underline cursor-pointer">VIEW ALL ARCHIVE</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {/* Stat Card 1 */}
                      <div
                        className="glass-card p-4 rounded-xl flex items-center gap-4 border border-white/5 hover:border-white/20 transition-all cursor-pointer glow-hover"
                        onClick={() => loadMockMatch(mockIndVsAus)}
                      >
                        <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                          <img 
                            className="w-full h-full object-cover" 
                            alt="IND vs SA"
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBKO6DUKileNlbqcBEVBOZisdKeApMEsTTOLs5RZTJV7YO9dUHEVPxmPZl2H2ZSNNfdsr3yBbwEXNW9j8sbuzyZhHl08hJ3JF_KffJqSaSMoOU4aTpnZMV2E_JTBcuTOmyRyaOe7pdr5y3tTIml3o959Qfc-lfzBIcs938OowMF1-QHCHAFk0RCHyGgIQGyZKuL7orGb9wdVKsdIlAVTfQXpeflvsyZl-XAqtJdErWQShmXpRDEtlSd0ArG3tIrbuAryLvyLFy7Pg"
                          />
                        </div>
                        <div>
                          <div className="font-label-sm text-label-sm text-primary">IND vs SA</div>
                          <div className="font-title-md text-title-md">T20 WC Final</div>
                          <div className="font-label-sm text-label-sm text-on-surface-variant opacity-60">29 Jun, 2024</div>
                        </div>
                      </div>

                      {/* Stat Card 2 */}
                      <div
                        className="glass-card p-4 rounded-xl flex items-center gap-4 border border-white/5 hover:border-white/20 transition-all cursor-pointer glow-hover"
                        onClick={() => loadMockMatch(mockEngVsSa)}
                      >
                        <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                          <img 
                            className="w-full h-full object-cover" 
                            alt="IND vs PAK"
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCqVlYR8pNheFy6xTmC8BSAGpU9-3wRWJt2Y18Io0ysdMG3GoSZE53U84Vvr1vMU9s0ZnysSYzNLbjkSnKInP8s4f5RFIRQxdBoS5TVRLQL_bHsHbhj1OWqgrbTqHK5S6_ZEyLFG85UltmgXaPRj7vHGTrh73CEbLp4yXUHDVFDueL1AMbqxJ3zn6A_zsJuKwm6ky6VyqLkgkxZGTntmmS82llLB3rCA0_CyrHG1v7ykd9kICiexonLqFBdco-PXMtodfmBY4tNOg"
                          />
                        </div>
                        <div>
                          <div className="font-label-sm text-label-sm text-primary">IND vs PAK</div>
                          <div className="font-title-md text-title-md">T20 World Cup</div>
                          <div className="font-label-sm text-label-sm text-on-surface-variant opacity-60">9 Jun, 2024</div>
                        </div>
                      </div>

                      {/* Stat Card 3 */}
                      <div
                        className="glass-card p-4 rounded-xl flex items-center gap-4 border border-white/5 hover:border-white/20 transition-all cursor-pointer glow-hover"
                        onClick={() => loadMockMatch(mockMiVsCsk)}
                      >
                        <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                          <img 
                            className="w-full h-full object-cover" 
                            alt="CSK vs RCB"
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCPZv9a6Tcy1gvOHOhBeRh1AL6JJ-BzbyXVI72K-2p3C2tjN3B5cIqmSx6vs-sGPnseW5dzJjyeuIrRkXXhrZEm3hOEw9sdI_nJDbC7bFRbCcYYEUsSTuToM3nBjHNfsx8V684VVx5YnCrmmmO1Ea2DhY0nmedMuwfJS8WUnj9Gz-ryyoEHSALgtHeUN3XXIB1bwZq93zLzEGcu7HIQ3JWnz3FF9Sc1AKzCPr0RtiovosAPrW6gvOGi5xbH4jkhTC7Ng0fSURwjQ"
                          />
                        </div>
                        <div>
                          <div className="font-label-sm text-label-sm text-primary">CSK vs RCB</div>
                          <div className="font-title-md text-title-md">IPL Opener</div>
                          <div className="font-label-sm text-label-sm text-on-surface-variant opacity-60">22 Mar, 2024</div>
                        </div>
                      </div>
                    </div>
                  </section>
                </div>
              )}

              {/* TAB 2: MATCH DASHBOARD */}
              {currentTab === 'summary' && (
                <div className="pt-4">
                  {/* Scoreboard Banner */}
                  <section className="glass-panel rounded-xl p-6 flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-1/3 h-full opacity-10 bg-gradient-to-l from-primary/10 to-transparent" />
                    
                    <div className="flex items-center gap-10 z-10">
                      <div className="text-center">
                        <div className="w-16 h-16 rounded-full bg-secondary-container flex items-center justify-center mb-2 shadow-lg border border-white/10">
                          <span className="material-symbols-outlined text-3xl text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>sports_cricket</span>
                        </div>
                        <span className="font-title-md text-on-surface font-bold">{displayedData.matchDetails.team1}</span>
                      </div>
                      
                      <div className="flex flex-col items-center">
                        <span className="font-data-lg text-display-lg text-primary">{displayedData.matchDetails.team1Score}</span>
                        <span className="font-label-sm text-on-surface-variant uppercase">Overs {displayedData.matchDetails.team1Overs}</span>
                      </div>
                    </div>

                    <div className="flex flex-col items-center z-10 text-center py-2 md:py-0">
                      <div className="bg-surface-container-highest px-4 py-1 rounded-full mb-2 border border-white/5">
                        <span className="font-label-sm text-primary uppercase tracking-widest font-bold">
                          {displayedData.matchDetails.matchStatus}
                        </span>
                      </div>
                      <div className="font-headline-lg text-headline-lg text-on-surface">{displayedData.matchDetails.team1} vs {displayedData.matchDetails.team2}</div>
                      <div className="text-on-surface-variant text-sm font-label-sm mt-1">{displayedData.matchDetails.venue}</div>
                      <div className="text-secondary text-sm font-semibold mt-2">{displayedData.matchDetails.resultSummary}</div>
                    </div>

                    <div className="flex items-center gap-10 z-10">
                      <div className="flex flex-col items-center">
                        <span className="font-data-lg text-display-lg text-secondary">{displayedData.matchDetails.team2Score}</span>
                        <span className="font-label-sm text-on-surface-variant uppercase">Overs {displayedData.matchDetails.team2Overs}</span>
                      </div>

                      <div className="text-center">
                        <div className="w-16 h-16 rounded-full bg-surface-container-highest flex items-center justify-center mb-2 shadow-lg border border-white/10">
                          <span className="material-symbols-outlined text-3xl text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>flag</span>
                        </div>
                        <span className="font-title-md text-on-surface font-bold">{displayedData.matchDetails.team2}</span>
                      </div>
                    </div>
                  </section>

                  {/* Analytics Dashboard Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
                    {/* Left 8-col Area */}
                    <div className="lg:col-span-8 flex flex-col gap-6">
                      {/* Run Rate Graph */}
                      <div className="glass-panel rounded-xl p-6 glow-primary">
                        <div className="flex justify-between items-center mb-6 border-b border-white/5 pb-2">
                          <h3 className="font-title-md text-on-surface flex items-center gap-2 font-bold text-white">
                            <span className="material-symbols-outlined text-primary">show_chart</span>
                            Run Rate Comparison
                          </h3>
                          <div className="flex gap-4">
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full bg-primary" />
                              <span className="text-xs font-label-sm text-on-surface">{displayedData.matchDetails.team1}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full bg-secondary" />
                              <span className="text-xs font-label-sm text-on-surface">{displayedData.matchDetails.team2}</span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-4">
                          <LineChart
                            data={displayedData.runRateComparison.map(pt => ({
                              x: pt.over,
                              y1: pt.team1RunsCumulative,
                              y2: pt.team2RunsCumulative,
                            }))}
                            label1={displayedData.matchDetails.team1}
                            label2={displayedData.matchDetails.team2}
                            color1="#4be277"
                            color2="#adc6ff"
                          />
                        </div>
                      </div>

                      {/* Partnerships & Run Distribution Bento row */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Top Partnerships */}
                        <div className="glass-panel rounded-xl p-6">
                          <h3 className="font-title-md text-on-surface flex items-center gap-2 mb-6 border-b border-white/5 pb-2 font-bold text-white">
                            <span className="material-symbols-outlined text-primary">bar_chart</span>
                            Top Partnerships
                          </h3>
                          <div className="mt-4">
                            <PartnershipBarChart partnerships={displayedData.topPartnerships} />
                          </div>
                        </div>

                        {/* Run Distribution */}
                        <div className="glass-panel rounded-xl p-6">
                          <h3 className="font-title-md text-on-surface flex items-center gap-2 mb-6 border-b border-white/5 pb-2 font-bold text-white">
                            <span className="material-symbols-outlined text-primary">pie_chart</span>
                            Run Distribution
                          </h3>
                          <div className="mt-4 flex items-center h-full">
                            <DonutChart
                              boundariesPercent={displayedData.runDistribution.boundariesPercent}
                              singlesPercent={displayedData.runDistribution.singlesPercent}
                              extrasPercent={displayedData.runDistribution.extrasPercent}
                              totalRuns={displayedData.runDistribution.totalRuns}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right Timeline Card */}
                    <div className="lg:col-span-4 glass-panel rounded-xl p-6 flex flex-col h-full min-h-[500px]">
                      <h3 className="font-title-md text-on-surface flex items-center gap-2 mb-6 border-b border-white/5 pb-2 font-bold text-white">
                        <span className="material-symbols-outlined text-primary">history</span>
                        Key Moments
                      </h3>
                      
                      <div className="flex-grow overflow-y-auto custom-scrollbar pr-2 max-h-[540px]">
                        <div className="relative border-l border-white/10 ml-3 pl-6 space-y-6 pt-2">
                          {displayedData.keyMoments.map((moment, idx) => (
                            <div key={idx} className="relative">
                              <div
                                className={`absolute -left-[33px] top-1 w-4 h-4 rounded-full border-4 border-background ${
                                  moment.type === 'wicket' ? 'bg-primary' : moment.type === 'milestone' ? 'bg-secondary' : 'bg-white/20'
                                }`}
                              />
                              <div className="flex flex-col gap-1">
                                <span className="font-label-sm text-[10px] text-primary font-bold uppercase">{moment.over}</span>
                                <p className="font-title-md text-sm text-white font-semibold">{moment.title}</p>
                                <p className="text-xs text-on-surface-variant leading-relaxed">{moment.description}</p>
                                {moment.isCritical && (
                                  <div className="mt-2 flex gap-2">
                                    <span className="px-2 py-0.5 rounded bg-error-container/20 text-error text-[8px] font-bold uppercase tracking-wider">
                                      Critical
                                    </span>
                                    <span className="px-2 py-0.5 rounded bg-white/5 text-on-surface-variant text-[8px] font-bold uppercase tracking-wider">
                                      Replay
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Secondary Stats Strip */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-6">
                    <div className="glass-panel p-4 rounded-xl text-center">
                      <span className="text-xs font-label-sm text-on-surface-variant uppercase tracking-wider">Current RR</span>
                      <div className="font-data-lg text-primary text-2xl font-bold mt-1">{displayedData.secondaryStats.currentRR}</div>
                    </div>
                    <div className="glass-panel p-4 rounded-xl text-center">
                      <span className="text-xs font-label-sm text-on-surface-variant uppercase tracking-wider">Projected Score</span>
                      <div className="font-data-lg text-secondary text-2xl font-bold mt-1">{displayedData.secondaryStats.projectedScore}</div>
                    </div>
                    <div className="glass-panel p-4 rounded-xl text-center">
                      <span className="text-xs font-label-sm text-on-surface-variant uppercase tracking-wider">Dot Ball %</span>
                      <div className="font-data-lg text-tertiary text-2xl font-bold mt-1">{displayedData.secondaryStats.dotBallPercentage}</div>
                    </div>
                    <div className="glass-panel p-4 rounded-xl text-center">
                      <span className="text-xs font-label-sm text-on-surface-variant uppercase tracking-wider">Win Prob</span>
                      <div className="font-data-lg text-primary text-2xl font-bold mt-1">{displayedData.secondaryStats.winProbability}%</div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: PLAYER SPOTLIGHT */}
              {currentTab === 'players' && (
                <div className="pt-4">
                  {/* Hero Match Spotlight (Player of the Match) */}
                  <section className="mb-10">
                    <div className="relative glass-card rounded-xl overflow-hidden min-h-[480px] flex flex-col md:flex-row items-stretch neon-glow-primary">
                      <div className="absolute inset-0 z-0 opacity-10 bg-gradient-to-br from-primary/20 via-transparent to-secondary/10" />
                      
                      {/* Portrait Icon / Placeholder */}
                      <div className="relative z-10 w-full md:w-5/12 h-full flex justify-center items-end bg-surface-container-low/30">
                        {displayedData.playerOfMatch.portraitUrl ? (
                          <img 
                            alt={displayedData.playerOfMatch.name} 
                            className="h-[400px] md:h-[500px] object-contain drop-shadow-[0_0_40px_rgba(75,226,119,0.3)] z-20" 
                            src={displayedData.playerOfMatch.portraitUrl}
                          />
                        ) : (
                          <div className="w-48 h-48 rounded-full border-4 border-primary/20 bg-primary/5 flex items-center justify-center drop-shadow-[0_0_40px_rgba(75,226,119,0.3)] my-6">
                            <span className="material-symbols-outlined text-primary text-7xl select-none" style={{ fontVariationSettings: "'FILL' 1" }}>
                              account_circle
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Player Details */}
                      <div className="relative z-20 w-full md:w-7/12 p-10 flex flex-col justify-center">
                        <div className="inline-block self-start px-4 py-1 bg-primary text-on-primary font-label-sm text-[10px] rounded-full mb-4 uppercase tracking-widest font-bold">
                          Player of the Match
                        </div>
                        <h1 className="font-display-lg text-display-lg text-on-surface mb-1">{displayedData.playerOfMatch.name}</h1>
                        <p className="font-title-md text-title-md text-primary mb-10 flex items-center gap-2">
                          <span className="font-bold">{displayedData.playerOfMatch.runs} ({displayedData.playerOfMatch.balls})</span>
                          <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
                          <span className="text-on-surface-variant">Strike Rate: <span className="text-white">{displayedData.playerOfMatch.strikeRate}</span></span>
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
                          <div className="p-4 glass-card rounded-lg bg-white/5 border-white/5">
                            <div className="font-label-sm text-[10px] text-on-surface-variant mb-1 uppercase tracking-wider">Boundaries</div>
                            <div className="font-data-lg text-data-lg text-on-surface flex items-baseline gap-1">
                              {displayedData.playerOfMatch.boundaries4s}<span className="text-primary text-xs font-bold">x4</span>
                              <span className="mx-1 text-white/10">|</span> 
                              {displayedData.playerOfMatch.boundaries6s}<span className="text-secondary text-xs font-bold">x6</span>
                            </div>
                          </div>
                          <div className="p-4 glass-card rounded-lg bg-white/5 border-white/5">
                            <div className="font-label-sm text-[10px] text-on-surface-variant mb-1 uppercase tracking-wider">Dot Ball %</div>
                            <div className="font-data-lg text-data-lg text-on-surface">{displayedData.playerOfMatch.dotBallPercentage}</div>
                          </div>
                          <div className="p-4 glass-card rounded-lg bg-white/5 border-white/5 ring-1 ring-primary/20">
                            <div className="font-label-sm text-[10px] text-primary mb-1 uppercase tracking-wider">Impact Score</div>
                            <div className="font-data-lg text-data-lg text-on-surface">{displayedData.playerOfMatch.impactScore}<span className="text-sm text-on-surface-variant font-normal">/10</span></div>
                          </div>
                        </div>

                        <button className="self-start px-xl py-4 bg-primary text-on-primary font-title-md text-title-md rounded-lg font-bold flex items-center gap-2 active:scale-95 transition-all shadow-lg shadow-primary/20 hover:shadow-primary/40 cursor-pointer">
                          View Detailed Insights
                          <span className="material-symbols-outlined">trending_up</span>
                        </button>
                      </div>
                    </div>
                  </section>

                  {/* Top Performers Grid (Radar Charts) */}
                  <section className="mb-10">
                    <h2 className="font-headline-lg text-headline-lg text-on-surface mb-6">Match Analytics</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {displayedData.players.slice(1, 4).map((player, idx) => (
                        <div key={idx} className="glass-card rounded-xl p-6 flex flex-col gap-6 bg-surface-container-low/40 border border-white/5">
                          <div className="flex justify-between items-center border-b border-white/5 pb-2">
                            <div className="flex gap-4 items-center">
                              <div className="w-12 h-12 rounded-full overflow-hidden bg-surface-bright ring-2 ring-white/10">
                                {player.portraitUrl ? (
                                  <img alt={player.name} className="w-full h-full object-cover" src={player.portraitUrl} />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-on-surface-variant bg-surface-container-high">
                                    <span className="material-symbols-outlined text-lg">person</span>
                                  </div>
                                )}
                              </div>
                              <div>
                                <div className="font-title-md text-on-surface font-bold">{player.name}</div>
                                <div className="font-label-sm text-[10px] text-on-surface-variant uppercase">{player.role}</div>
                              </div>
                            </div>
                            <div className="text-right">
                              {player.runs && player.runs !== '0' && player.runs !== '-' ? (
                                <>
                                  <div className="font-data-lg text-2xl text-primary leading-tight">{player.runs}</div>
                                  <div className="font-label-sm text-[10px] text-on-surface-variant">({player.balls} balls)</div>
                                </>
                              ) : (
                                <>
                                  <div className="font-data-lg text-2xl text-secondary leading-tight">{player.wickets} Wkts</div>
                                  <div className="font-label-sm text-[10px] text-on-surface-variant">({player.overs} overs)</div>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="my-2">
                            <RadarChart
                              val1={player.radarStats.val1}
                              val2={player.radarStats.val2}
                              val3={player.radarStats.val3}
                              val4={player.radarStats.val4}
                              label1={player.radarStats.label1}
                              label2={player.radarStats.label2}
                              label3={player.radarStats.label3}
                              label4={player.radarStats.label4}
                              color={idx % 2 === 0 ? '#adc6ff' : '#ffba61'}
                              fillColor={idx % 2 === 0 ? 'rgba(173, 198, 255, 0.15)' : 'rgba(255, 186, 97, 0.15)'}
                            />
                          </div>

                          <div className="border-t border-white/10 pt-4 flex justify-between items-center text-xs">
                            <span className="font-label-sm text-[10px] text-on-surface-variant uppercase font-bold">
                              {player.runs && player.runs !== '0' && player.runs !== '-' ? 'Strike Rate' : 'Control %'}
                            </span>
                            <span className="font-data-lg text-secondary">
                              {player.runs && player.runs !== '0' && player.runs !== '-' ? player.strikeRate : '88%'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Detailed Performance Table */}
                  <section className="mb-10">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-6 gap-4">
                      <div>
                        <h2 className="font-headline-lg text-headline-lg text-on-surface">Player Performance Index</h2>
                        <p className="text-on-surface-variant text-sm mt-1">Comprehensive match statistics for all active players.</p>
                      </div>
                      <div className="flex gap-2 w-full sm:w-auto">
                        <button className="flex-1 sm:flex-none px-4 py-2 glass-card rounded-lg text-on-surface-variant hover:text-primary font-label-sm text-label-sm transition-all flex items-center justify-center gap-1 cursor-pointer">
                          <span className="material-symbols-outlined text-[18px]">filter_list</span> Filter
                        </button>
                        <button className="flex-1 sm:flex-none px-4 py-2 glass-card rounded-lg text-on-surface-variant hover:text-primary font-label-sm text-label-sm transition-all flex items-center justify-center gap-1 cursor-pointer">
                          <span className="material-symbols-outlined text-[18px]">download</span> Export CSV
                        </button>
                      </div>
                    </div>
                    <div className="glass-card rounded-xl overflow-hidden border border-white/5">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[800px]">
                          <thead>
                            <tr className="bg-white/5">
                              <th className="px-6 py-4 font-label-sm text-[10px] text-on-surface-variant uppercase tracking-widest border-b border-white/10">Player Details</th>
                              <th className="px-6 py-4 font-label-sm text-[10px] text-on-surface-variant uppercase tracking-widest border-b border-white/10">Role</th>
                              <th className="px-6 py-4 font-label-sm text-[10px] text-on-surface-variant uppercase tracking-widest border-b border-white/10 text-right">Runs</th>
                              <th className="px-6 py-4 font-label-sm text-[10px] text-on-surface-variant uppercase tracking-widest border-b border-white/10 text-right">Strike Rate</th>
                              <th className="px-6 py-4 font-label-sm text-[10px] text-on-surface-variant uppercase tracking-widest border-b border-white/10 text-right">Wickets</th>
                              <th className="px-6 py-4 font-label-sm text-[10px] text-on-surface-variant uppercase tracking-widest border-b border-white/10 text-right">Economy</th>
                              <th className="px-6 py-4 font-label-sm text-[10px] text-on-surface-variant uppercase tracking-widest border-b border-white/10 text-center">Live Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            {displayedData.players.map((player, idx) => (
                              <tr key={idx} className="hover:bg-white/5 transition-colors">
                                <td className="px-6 py-4">
                                  <div className="flex items-center gap-4">
                                    <div className="w-9 h-9 rounded bg-surface-bright flex-shrink-0 overflow-hidden ring-1 ring-white/10">
                                      {player.portraitUrl ? (
                                        <img alt={player.name} className="w-full h-full object-cover" src={player.portraitUrl} />
                                      ) : (
                                        <div className="w-full h-full flex items-center justify-center text-on-surface-variant">
                                          <span className="material-symbols-outlined">person</span>
                                        </div>
                                      )}
                                    </div>
                                    <span className="font-title-md text-sm font-bold text-white">{player.name}</span>
                                  </div>
                                </td>
                                <td className="px-6 py-4 font-body-md text-sm text-on-surface-variant">{player.role}</td>
                                <td className="px-6 py-4 font-data-lg text-sm text-right text-white">{player.runs || '-'}</td>
                                <td className="px-6 py-4 font-data-lg text-sm text-right text-primary font-bold">{player.strikeRate || '-'}</td>
                                <td className="px-6 py-4 font-data-lg text-sm text-right text-secondary font-bold">{player.wickets || '-'}</td>
                                <td className="px-6 py-4 font-data-lg text-sm text-right text-on-surface-variant">{player.economy || '-'}</td>
                                <td className="px-6 py-4 text-center">
                                  <span
                                    className={`inline-flex px-3 py-1 text-[10px] font-bold rounded-full ${
                                      player.status === 'ACTIVE'
                                        ? 'bg-primary/10 border border-primary/20 text-primary'
                                        : player.status === 'BOWLING'
                                        ? 'bg-secondary/10 border border-secondary/20 text-secondary'
                                        : 'bg-on-surface-variant/10 border border-on-surface-variant/20 text-on-surface-variant'
                                    }`}
                                  >
                                    {player.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </section>
                </div>
              )}

              {/* TAB 4: COMPARATIVE ANALYSIS */}
              {currentTab === 'comparative' && (
                <div className="pt-4">
                  {/* Header */}
                  <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                    <div>
                      <span className="font-label-sm text-label-sm text-primary uppercase tracking-widest font-bold">Performance Layer</span>
                      <h1 className="font-headline-lg text-headline-lg text-on-surface mt-1">Comparative Analysis</h1>
                      <p className="text-on-surface-variant max-w-2xl mt-1 text-sm">
                        Contrasting real-time match progression against historical venue benchmarks and seasonal averages.
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <div className="glass-panel px-4 py-2 rounded-lg flex items-center gap-2 text-xs">
                        <span className="w-3 h-3 rounded-full bg-primary animate-pulse" />
                        <span className="font-label-sm text-label-sm font-semibold">LIVE MATCH DATA</span>
                      </div>
                      <div className="glass-panel px-4 py-2 rounded-lg flex items-center gap-2 text-xs">
                        <span className="w-3 h-3 rounded-full bg-secondary" />
                        <span className="font-label-sm text-label-sm font-semibold">HISTORICAL AVG</span>
                      </div>
                    </div>
                  </div>

                  {/* Bento Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Win Probability Shift */}
                    <div className="lg:col-span-8 glass-panel rounded-xl p-6 flex flex-col gap-6">
                      <div className="flex justify-between items-center border-b border-white/5 pb-2">
                        <h3 className="font-title-md text-title-md text-on-surface">Win Probability Shift</h3>
                        <div className="flex gap-4">
                          <button className="font-label-sm text-label-sm text-primary hover:underline cursor-pointer">10 Over View</button>
                          <button className="font-label-sm text-label-sm text-on-surface-variant hover:text-on-surface cursor-pointer">Match Full</button>
                        </div>
                      </div>

                      <div className="mt-4">
                        <LineChart
                          data={displayedData.winProbabilityShift.map(pt => ({
                            x: pt.over,
                            y1: pt.liveProb,
                            y2: pt.histAvgProb,
                          }))}
                          color1="#4be277"
                          color2="#adc6ff"
                          isDashed2={true}
                          minY={0}
                          maxY={100}
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-4 border-t border-white/5 pt-4 text-center mt-4">
                        <div>
                          <p className="font-label-sm text-label-sm text-on-surface-variant uppercase">Current RR</p>
                          <p className="font-data-lg text-data-lg text-primary font-bold mt-0.5">{displayedData.secondaryStats.currentRR}</p>
                        </div>
                        <div className="border-x border-white/10">
                          <p className="font-label-sm text-label-sm text-on-surface-variant uppercase">Projected</p>
                          <p className="font-data-lg text-data-lg text-white font-bold mt-0.5">{displayedData.secondaryStats.projectedScore}</p>
                        </div>
                        <div>
                          <p className="font-label-sm text-label-sm text-on-surface-variant uppercase">Target</p>
                          <p className="font-data-lg text-data-lg text-secondary font-bold mt-0.5">{displayedData.venueBenchmark.winningScore}</p>
                        </div>
                      </div>
                    </div>

                    {/* Key Metrics vs Benchmark */}
                    <div className="lg:col-span-4 glass-panel rounded-xl p-6 flex flex-col gap-6 justify-between">
                      <div>
                        <h3 className="font-title-md text-title-md text-on-surface">Key Metrics vs Benchmark</h3>
                        <div className="space-y-6 pt-2">
                          {/* Powerplay Control */}
                          <div className="space-y-2">
                            <div className="flex justify-between font-label-sm text-label-sm uppercase">
                              <span>Powerplay Control</span>
                              <span className="text-primary font-bold">{displayedData.benchmarkMetrics.powerplayControl.live}%</span>
                            </div>
                            <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden flex">
                              <div className="h-full bg-primary" style={{ width: `${displayedData.benchmarkMetrics.powerplayControl.live}%` }} />
                            </div>
                            <div className="h-1 w-full bg-transparent flex">
                              <div className="h-full bg-secondary/40" style={{ width: `${displayedData.benchmarkMetrics.powerplayControl.benchmark}%` }} />
                            </div>
                            <p className="font-label-sm text-label-sm text-on-surface-variant opacity-60">Venue Historic: {displayedData.benchmarkMetrics.powerplayControl.benchmark}%</p>
                          </div>

                          {/* Boundary Frequency */}
                          <div className="space-y-2">
                            <div className="flex justify-between font-label-sm text-label-sm uppercase">
                              <span>Boundary Freq (Balls)</span>
                              <span className="text-primary font-bold">{(displayedData.benchmarkMetrics.boundaryFrequency.live / 10).toFixed(1)}</span>
                            </div>
                            <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden flex">
                              <div className="h-full bg-primary" style={{ width: `${displayedData.benchmarkMetrics.boundaryFrequency.live}%` }} />
                            </div>
                            <div className="h-1 w-full bg-transparent flex">
                              <div className="h-full bg-secondary/40" style={{ width: `${displayedData.benchmarkMetrics.boundaryFrequency.benchmark}%` }} />
                            </div>
                            <p className="font-label-sm text-label-sm text-on-surface-variant opacity-60">Venue Historic: {(displayedData.benchmarkMetrics.boundaryFrequency.benchmark / 10).toFixed(1)}</p>
                          </div>

                          {/* Spin Impact */}
                          <div className="space-y-2">
                            <div className="flex justify-between font-label-sm text-label-sm uppercase">
                              <span>Spin Impact Score</span>
                              <span className="text-error font-bold">{displayedData.benchmarkMetrics.spinImpactScore.live}</span>
                            </div>
                            <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden flex">
                              <div className="h-full bg-error" style={{ width: `${displayedData.benchmarkMetrics.spinImpactScore.live}%` }} />
                            </div>
                            <div className="h-1 w-full bg-transparent flex">
                              <div className="h-full bg-secondary/40" style={{ width: `${displayedData.benchmarkMetrics.spinImpactScore.benchmark}%` }} />
                            </div>
                            <p className="font-label-sm text-label-sm text-on-surface-variant opacity-60">Venue Historic: {displayedData.benchmarkMetrics.spinImpactScore.benchmark}</p>
                          </div>
                        </div>
                      </div>

                      <div className="pt-6 border-t border-white/5">
                        <div className="flex items-center gap-4 p-4 bg-primary/5 rounded-lg border border-primary/20">
                          <span className="material-symbols-outlined text-primary text-xl">insights</span>
                          <p className="font-label-sm text-label-sm text-on-surface leading-normal">{displayedData.benchmarkMetrics.insightText}</p>
                        </div>
                      </div>
                    </div>

                    {/* Tournament Momentum Bars and Dot Balls */}
                    <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Scoring momentum */}
                      <div className="glass-panel rounded-xl p-6">
                        <div className="flex justify-between items-center mb-6">
                          <h3 className="font-title-md text-title-md text-on-surface">Scoring Momentum</h3>
                          <span className="font-label-sm text-label-sm text-on-surface-variant">Tournament Avg: 5.1/over</span>
                        </div>
                        <div className="mt-4">
                          <ScoringMomentum momentum={displayedData.scoringMomentum} />
                        </div>
                      </div>

                      {/* Dot ball pressure */}
                      <div className="glass-panel rounded-xl p-6">
                        <div className="flex justify-between items-center mb-6">
                          <h3 className="font-title-md text-title-md text-on-surface">Dot Ball Pressure</h3>
                          <span className="font-label-sm text-label-sm text-secondary">Target: &lt; 30%</span>
                        </div>
                        <div className="mt-4">
                          <ScoringMomentum momentum={displayedData.dotBallPressure} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Innings comparison snapshots */}
                  <section className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Current Innings snapshot */}
                    <div className="glass-panel rounded-xl overflow-hidden group hover:border-primary/30 transition-all border border-white/5">
                      <div className="h-32 relative">
                        <img 
                          className="w-full h-full object-cover" 
                          alt="Current Innings" 
                          src="https://lh3.googleusercontent.com/aida-public/AB6AXuAgvIiNBCefp0aMOBc5ezb1_XUxydMkJCr_-PlgiHLR7_I-7FXbWkXnkg5BURnJ71Bi7s7NxPY4aiGzrNYi1446PoNhyHNulke8Entw0cSoBN56UsDqM7Yhc35Yzr3OCA8mmf11cD9B92NDlw7v3h908zE3DpmxbbnaQaVjJ_0qALt4jE2JNTIUSgf7NRqx3mKiaKynONa5t-CMG2Kkq8DaFxgqRf5F1hyqCXsBWvtdKcPbK0D-gLTYi6HEEqK_NCzAfwi3UqhZmw"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-surface-container to-transparent" />
                        <div className="absolute bottom-md left-lg">
                          <h4 className="font-title-md text-title-md text-on-surface">Current Innings</h4>
                          <p className="font-label-sm text-label-sm text-primary uppercase">{displayedData.inningsSnapshot.teamName}</p>
                        </div>
                      </div>
                      
                      <div className="p-6 grid grid-cols-2 gap-6 font-label-sm text-sm">
                        <div>
                          <p className="font-label-sm text-label-sm text-on-surface-variant uppercase">Total Score</p>
                          <p className="font-data-lg text-data-lg text-primary mt-1">
                            {displayedData.inningsSnapshot.totalScore}{' '}
                            <span className="text-sm font-normal opacity-60">({displayedData.inningsSnapshot.overs})</span>
                          </p>
                        </div>
                        <div>
                          <p className="font-label-sm text-label-sm text-on-surface-variant uppercase">Run Rate</p>
                          <p className="font-data-lg text-data-lg text-on-surface mt-1">{displayedData.inningsSnapshot.runRate}</p>
                        </div>
                        <div>
                          <p className="font-label-sm text-label-sm text-on-surface-variant uppercase">Last 5 Overs</p>
                          <p className="font-data-lg text-data-lg text-on-surface mt-1">{displayedData.inningsSnapshot.last5Overs}</p>
                        </div>
                        <div>
                          <p className="font-label-sm text-label-sm text-on-surface-variant uppercase">Partnership</p>
                          <p className="font-data-lg text-data-lg text-on-surface mt-1">{displayedData.inningsSnapshot.partnership}</p>
                        </div>
                      </div>
                    </div>

                    {/* Historical venue snapshot */}
                    <div className="glass-panel rounded-xl overflow-hidden group hover:border-secondary/30 transition-all border border-white/5">
                      <div className="h-32 relative">
                        <img 
                          className="w-full h-full object-cover grayscale" 
                          alt="Venue History" 
                          src="https://lh3.googleusercontent.com/aida-public/AB6AXuCLCaUBXFuGqUqIu1L3yjFQ4qxBPyUKvmzKjTn4Sd3CRHz5zpHO4C2iMlWy4uhq6Ny79l8oq8VHvQpvM35v2-T4B6-IsFwaNnYmWOoww7vBo2k3d0zeimkApdqzZFgs1iJZMIKcR6ypKNYv8iK3qLzV1zx98hBmRZ7AqnZLS5pktDLLD4hFzpCjb8SMVl8TuaF_mKQUA1ZUFT65VKDlC-CCRO0_4ug2MHicaBusDPMNjR9KdBxQ7dcP1kOq_5Xyox7168zcTZl4OQ"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-surface-container to-transparent" />
                        <div className="absolute bottom-md left-lg">
                          <h4 className="font-title-md text-title-md text-on-surface">Venue History</h4>
                          <p className="font-label-sm text-label-sm text-secondary uppercase">{displayedData.venueBenchmark.venueName}</p>
                        </div>
                      </div>

                      <div className="p-6 grid grid-cols-2 gap-6 font-label-sm text-sm">
                        <div>
                          <p className="font-label-sm text-label-sm text-on-surface-variant uppercase">Avg 1st Innings</p>
                          <p className="font-data-lg text-data-lg text-secondary mt-1">{displayedData.venueBenchmark.avg1stInnings}</p>
                        </div>
                        <div>
                          <p className="font-label-sm text-label-sm text-on-surface-variant uppercase">Avg Run Rate</p>
                          <p className="font-data-lg text-data-lg text-on-surface mt-1">{displayedData.venueBenchmark.avgRunRate}</p>
                        </div>
                        <div>
                          <p className="font-label-sm text-label-sm text-on-surface-variant uppercase">Winning Score</p>
                          <p className="font-data-lg text-data-lg text-on-surface mt-1">{displayedData.venueBenchmark.winningScore}</p>
                        </div>
                        <div>
                          <p className="font-label-sm text-label-sm text-on-surface-variant uppercase">Wkts / 10 Overs</p>
                          <p className="font-data-lg text-data-lg text-on-surface mt-1">{displayedData.venueBenchmark.wktsPer10Overs}</p>
                        </div>
                      </div>
                    </div>
                  </section>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Footer */}
      <footer className={`w-full mt-auto bg-surface-container-lowest border-t border-white/10 z-10 ${currentTab !== 'setup' ? 'md:pl-64' : ''}`}>
        <div className="flex flex-col md:flex-row justify-between items-center px-6 py-6 w-full max-w-[1600px] mx-auto gap-4">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <span className="font-title-md text-title-md text-white font-bold">Velocity Analytics</span>
            <span className="font-label-sm text-[10px] text-on-surface-variant">© 2026 Velocity Analytics. Data sourced from Cricbuzz via Gemini 3.5 Flash.</span>
          </div>
          <div className="flex gap-6">
            <button className="font-label-sm text-xs text-on-surface-variant hover:text-primary transition-all underline cursor-pointer" onClick={() => setCurrentTab('setup')}>Setup</button>
            <span className="text-white/20 select-none">|</span>
            <button className="font-label-sm text-xs text-on-surface-variant hover:text-primary transition-all underline cursor-pointer" onClick={() => setShowKeyModal(true)}>API Settings</button>
          </div>
        </div>
      </footer>

      {/* BYOK Settings Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setShowKeyModal(false)} />
          <div className="glass-card w-full max-w-md p-6 rounded-xl relative z-10">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="font-headline-lg text-xl text-primary font-bold">Settings</h2>
                <p className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-wider font-bold mt-1">Velocity AI Configuration</p>
              </div>
              <button className="text-on-surface-variant hover:text-white transition-colors cursor-pointer" onClick={() => setShowKeyModal(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="font-title-md text-sm text-white font-bold block">Gemini API Key</label>
                <p className="font-body-md text-xs text-on-surface-variant leading-relaxed">
                  Your API key is stored locally in your browser to power match analysis. It is never shared with external servers.
                </p>
                <div className="relative mt-2">
                  <input
                    className="w-full bg-surface-container-lowest border border-white/10 rounded-lg py-2 pl-md pr-10 text-on-surface focus:border-primary outline-none transition-all font-mono text-sm"
                    placeholder="Enter your Gemini Key..."
                    type={showKeyText ? 'text' : 'password'}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                  />
                  <button
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary cursor-pointer select-none"
                    onClick={() => setShowKeyText(!showKeyText)}
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {showKeyText ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <button
                  className="w-full bg-primary text-on-primary-fixed font-bold py-4 px-6 rounded-lg hover:scale-[1.01] active:scale-95 transition-all cursor-pointer shadow-lg shadow-primary/10"
                  onClick={handleSaveApiKey}
                >
                  SAVE CONFIGURATION
                </button>
                {apiKey && (
                  <button
                    className="w-full bg-error/10 hover:bg-error/20 text-error font-bold py-2 px-6 rounded-lg transition-all cursor-pointer text-xs"
                    onClick={handleClearApiKey}
                  >
                    DELETE KEY FROM BROWSER
                  </button>
                )}
                <button
                  className="w-full bg-surface-container-highest text-on-surface font-bold py-2 px-6 rounded-lg hover:bg-surface-bright transition-all cursor-pointer text-xs"
                  onClick={() => setShowKeyModal(false)}
                >
                  CANCEL
                </button>
              </div>

              <div className="pt-4 border-t border-white/10 mt-4">
                <div className="flex items-center gap-4 p-4 bg-primary/10 rounded-lg border border-primary/20">
                  <span className="material-symbols-outlined text-primary text-xl">info</span>
                  <p className="font-label-sm text-[10px] text-primary leading-normal font-semibold">
                    Need a key? Visit Google AI Studio to generate a free Gemini API key.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
