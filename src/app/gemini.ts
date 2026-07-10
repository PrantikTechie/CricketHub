import { MatchData } from './types';

// Strict schema for structured JSON output from Gemini API
const responseSchema = {
  type: "OBJECT",
  properties: {
    matchDetails: {
      type: "OBJECT",
      properties: {
        team1: { type: "STRING" },
        team2: { type: "STRING" },
        team1Score: { type: "STRING" },
        team2Score: { type: "STRING" },
        team1Overs: { type: "STRING" },
        team2Overs: { type: "STRING" },
        matchStatus: { type: "STRING" },
        seriesName: { type: "STRING" },
        venue: { type: "STRING" },
        resultSummary: { type: "STRING" }
      },
      required: ["team1", "team2", "team1Score", "team2Score", "team1Overs", "team2Overs", "matchStatus", "seriesName", "venue", "resultSummary"]
    },
    runRateComparison: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          over: { type: "INTEGER" },
          team1RunsCumulative: { type: "NUMBER" },
          team2RunsCumulative: { type: "NUMBER" }
        },
        required: ["over", "team1RunsCumulative", "team2RunsCumulative"]
      }
    },
    topPartnerships: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          players: { type: "STRING" },
          runs: { type: "INTEGER" },
          balls: { type: "INTEGER" },
          team: { type: "STRING" }
        },
        required: ["players", "runs", "balls", "team"]
      }
    },
    runDistribution: {
      type: "OBJECT",
      properties: {
        boundariesPercent: { type: "INTEGER" },
        singlesPercent: { type: "INTEGER" },
        extrasPercent: { type: "INTEGER" },
        totalRuns: { type: "INTEGER" }
      },
      required: ["boundariesPercent", "singlesPercent", "extrasPercent", "totalRuns"]
    },
    keyMoments: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          over: { type: "STRING" },
          title: { type: "STRING" },
          description: { type: "STRING" },
          type: { type: "STRING", enum: ["wicket", "milestone", "general"] },
          isCritical: { type: "BOOLEAN" }
        },
        required: ["over", "title", "description", "type", "isCritical"]
      }
    },
    secondaryStats: {
      type: "OBJECT",
      properties: {
        currentRR: { type: "STRING" },
        projectedScore: { type: "STRING" },
        dotBallPercentage: { type: "STRING" },
        winProbability: { type: "STRING" }
      },
      required: ["currentRR", "projectedScore", "dotBallPercentage", "winProbability"]
    },
    playerOfMatch: {
      type: "OBJECT",
      properties: {
        name: { type: "STRING" },
        runs: { type: "STRING" },
        // balls faced or bowled
        balls: { type: "STRING" },
        strikeRate: { type: "STRING" },
        boundaries4s: { type: "STRING" },
        boundaries6s: { type: "STRING" },
        dotBallPercentage: { type: "STRING" },
        impactScore: { type: "STRING" }
      },
      required: ["name", "runs", "balls", "strikeRate", "boundaries4s", "boundaries6s", "dotBallPercentage", "impactScore"]
    },
    players: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          name: { type: "STRING" },
          role: { type: "STRING" },
          runs: { type: "STRING" },
          balls: { type: "STRING" },
          strikeRate: { type: "STRING" },
          wickets: { type: "STRING" },
          overs: { type: "STRING" },
          economy: { type: "STRING" },
          status: { type: "STRING", enum: ["ACTIVE", "BOWLING", "BENCHED"] },
          radarStats: {
            type: "OBJECT",
            properties: {
              label1: { type: "STRING" },
              val1: { type: "INTEGER" },
              label2: { type: "STRING" },
              val2: { type: "INTEGER" },
              label3: { type: "STRING" },
              val3: { type: "INTEGER" },
              label4: { type: "STRING" },
              val4: { type: "INTEGER" }
            },
            required: ["label1", "val1", "label2", "val2", "label3", "val3", "label4", "val4"]
          }
        },
        required: ["name", "role", "runs", "balls", "strikeRate", "wickets", "overs", "economy", "status", "radarStats"]
      }
    },
    winProbabilityShift: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          over: { type: "INTEGER" },
          liveProb: { type: "INTEGER" },
          histAvgProb: { type: "INTEGER" }
        },
        required: ["over", "liveProb", "histAvgProb"]
      }
    },
    benchmarkMetrics: {
      type: "OBJECT",
      properties: {
        powerplayControl: {
          type: "OBJECT",
          properties: {
            live: { type: "INTEGER" },
            benchmark: { type: "INTEGER" }
          },
          required: ["live", "benchmark"]
        },
        boundaryFrequency: {
          type: "OBJECT",
          properties: {
            live: { type: "INTEGER" },
            benchmark: { type: "INTEGER" }
          },
          required: ["live", "benchmark"]
        },
        spinImpactScore: {
          type: "OBJECT",
          properties: {
            live: { type: "INTEGER" },
            benchmark: { type: "INTEGER" }
          },
          required: ["live", "benchmark"]
        },
        insightText: { type: "STRING" }
      },
      required: ["powerplayControl", "boundaryFrequency", "spinImpactScore", "insightText"]
    },
    scoringMomentum: {
      type: "ARRAY",
      items: { type: "INTEGER" },
      description: "Array of exactly 10 integers representing over-by-over runs scored in the last 10 overs or key match segments."
    },
    dotBallPressure: {
      type: "ARRAY",
      items: { type: "INTEGER" },
      description: "Array of exactly 10 integers representing over-by-over dot ball percentages across key match segments."
    },
    inningsSnapshot: {
      type: "OBJECT",
      properties: {
        teamName: { type: "STRING" },
        totalScore: { type: "STRING" },
        overs: { type: "STRING" },
        runRate: { type: "STRING" },
        last5Overs: { type: "STRING" },
        partnership: { type: "STRING" }
      },
      required: ["teamName", "totalScore", "overs", "runRate", "last5Overs", "partnership"]
    },
    venueBenchmark: {
      type: "OBJECT",
      properties: {
        venueName: { type: "STRING" },
        avg1stInnings: { type: "STRING" },
        avgRunRate: { type: "STRING" },
        winningScore: { type: "STRING" },
        wktsPer10Overs: { type: "STRING" }
      },
      required: ["venueName", "avg1stInnings", "avgRunRate", "winningScore", "wktsPer10Overs"]
    }
  },
  required: [
    "matchDetails",
    "runRateComparison",
    "topPartnerships",
    "runDistribution",
    "keyMoments",
    "secondaryStats",
    "playerOfMatch",
    "players",
    "winProbabilityShift",
    "benchmarkMetrics",
    "scoringMomentum",
    "dotBallPressure",
    "inningsSnapshot",
    "venueBenchmark"
  ]
};

const PROMPT_INSTRUCTIONS = `
You are an expert sports data analyst.
You will be provided with raw data representing a cricket match (either an HTML page containing scorecards, text summaries, and stats, OR a scoreboard screenshot image).

Your goal is to parse this content and extract all relevant cricket match details.
Because the raw data may not contain all comparative, over-by-over, and radar metrics in a structured format, you must synthetically generate authentic, consistent data that aligns perfectly with the actual match outcome:

1. matchDetails: Extract team names, final scores, overs, status, venue, league/series name, and result summary.
2. runRateComparison: Synthesize cumulative runs for both teams over a sequence of 5-10 intervals (up to final overs) matching the actual scoring rates.
3. topPartnerships: List the top partnerships of the match (naming 2-3 key batting stands, runs, balls, and which team).
4. runDistribution: Estimate boundaries percentage (4s and 6s runs contribution), singles/twos, and extras based on the scoreboard totals.
5. keyMoments: List 4-6 critical match timeline events. Tag type as 'wicket', 'milestone', or 'general'. Specify the over.
6. secondaryStats: Calculate current/final run rate, projected score (if live, else total score), dot ball %, and winning probability.
7. playerOfMatch: Identify the Player of the Match (or highest contributor). Estimate boundary count, dot balls faced (or bowled), strike rate, and a subjective impact score out of 10.
8. players: List the key 3-8 players. For each player:
   - Provide role, score stats (runs/balls or wickets/overs/economy).
   - Set status to 'ACTIVE', 'BOWLING', or 'BENCHED' depending on the match state.
   - For radarStats, specify 4 metrics appropriate for their role (e.g. STRIKE RATE, CONSISTENCY, POWER, PRESSURE for batsmen; ECONOMY, WICKETS, SPEED, CONTROL for bowlers; UTILITY, CLUTCH, AGILITY, PRECISION for all-rounders) and values from 10 to 100.
9. winProbabilityShift: Synthesize an over-by-over swing pattern (e.g., overs 0 to 50 or 20) showing live probability percent vs historical venue average.
10. benchmarkMetrics: Compare control percentage, boundary frequency, and spin impact vs historical venue average. Write an analytical insight text summarizing who dominated.
11. scoringMomentum: Generate 10 values representing runs per over or scoring rate across 10 segments of the match.
12. dotBallPressure: Generate 10 values representing dot ball percentages across 10 segments of the match.
13. inningsSnapshot: Details of the current or most recent innings.
14. venueBenchmark: Benchmarks for the specific venue parsed from the match details.

Ensure the returned object complies strictly with the JSON Schema provided. Do not include markdown code block formatting in the API response (we use responseMimeType: "application/json").
`;

export async function parseMatchHtml(htmlText: string, apiKey: string): Promise<MatchData> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`;

  const requestBody = {
    contents: [
      {
        parts: [
          { text: PROMPT_INSTRUCTIONS },
          { text: `Here is the Cricbuzz HTML source code:\n\n${htmlText}` }
        ]
      }
    ],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: responseSchema
    }
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API Error: ${response.statusText} (${response.status}) - ${errText}`);
  }

  const json = await response.json();
  const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!rawText) {
    throw new Error("Empty response from Gemini API");
  }

  return JSON.parse(rawText) as MatchData;
}

export async function parseMatchImage(base64Image: string, mimeType: string, apiKey: string): Promise<MatchData> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`;

  const requestBody = {
    contents: [
      {
        parts: [
          { text: PROMPT_INSTRUCTIONS },
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Image
            }
          }
        ]
      }
    ],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: responseSchema
    }
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API Error: ${response.statusText} (${response.status}) - ${errText}`);
  }

  const json = await response.json();
  const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!rawText) {
    throw new Error("Empty response from Gemini API");
  }

  return JSON.parse(rawText) as MatchData;
}
