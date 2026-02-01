import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface UserPreferences {
  exam: 'SAT' | 'MCAT' | 'LSAT';
  maxBudget: number | null;
  targetImprovement: number | null;
  hoursPerWeek: number | null;
  weeksUntilExam: number | null;
  preferredFormat: string;
  providerPreference?: string;
  guaranteeRequired?: 'Yes' | 'No' | "Doesn't matter";
  maxClassSize?: number | null;
  courseDuration?: string;
  filterSelfPaced?: boolean;
  onlyMoneyBack?: boolean;
}

interface Course {
  id: string;
  name: string;
  provider: string;
  cost: number;
  totalHours: number;
  format: string;
  improvementPromise: string;
  duration: string;
  classSize: string;
  guarantee: string;
  credibility: string;
  successRate: number;
  costPerHour: number;
  features: string[];
  providerInfo: string;
  guaranteeConditions: string;
  link: string;
}

interface AgentResult {
  agent: string;
  specialty: string;
  scores: Record<string, number>;
  topPick: string | null;
  reasoning: string;
}

// Mock course data (same as frontend)
const courseData: Record<string, Course[]> = {
  SAT: [
    { id: '1', name: 'SAT Elite Prep Program', provider: 'Princeton Review', cost: 1499, totalHours: 80, format: 'Live Online', improvementPromise: '200+ points guaranteed', duration: '8 weeks', classSize: '12 students max', guarantee: 'Full', credibility: 'High', successRate: 92, costPerHour: 18.74, features: ['80 hours of live instruction', '8 full-length practice tests', '24/7 tutor access', 'Personalized study plan'], providerInfo: 'Princeton Review is a leading test preparation company.', guaranteeConditions: 'If your score does not improve by at least 200 points, receive a full refund.', link: 'https://princetonreview.com/sat' },
    { id: '2', name: 'SAT Advantage Course', provider: 'Kaplan', cost: 999, totalHours: 60, format: 'Mixed', improvementPromise: '150+ points or money back', duration: '6 weeks', classSize: '18 students max', guarantee: 'Full', credibility: 'High', successRate: 88, costPerHour: 16.65, features: ['60 hours of instruction', '6 practice tests', 'On-demand video lessons'], providerInfo: 'Kaplan has been in test prep since 1938.', guaranteeConditions: 'Score improvement of 150+ points guaranteed.', link: 'https://kaplan.com/sat' },
    { id: '3', name: 'SAT Bootcamp Intensive', provider: 'PrepScholar', cost: 397, totalHours: 40, format: 'Self-paced', improvementPromise: '160+ points average improvement', duration: '4-8 weeks flexible', classSize: 'Self-paced', guarantee: 'Partial', credibility: 'Medium', successRate: 85, costPerHour: 9.93, features: ['40+ hours of video content', 'Adaptive learning technology'], providerInfo: 'PrepScholar offers affordable test prep.', guaranteeConditions: 'If you complete the program and do not improve by 100+ points, receive a 50% refund.', link: 'https://prepscholar.com/sat' },
    { id: '4', name: 'SAT Private Tutoring', provider: 'Varsity Tutors', cost: 2499, totalHours: 30, format: 'One-on-One', improvementPromise: 'Personalized improvement plan', duration: 'Flexible scheduling', classSize: '1-on-1', guarantee: 'None', credibility: 'High', successRate: 95, costPerHour: 83.30, features: ['30 hours of 1-on-1 tutoring', 'Customized curriculum'], providerInfo: 'Varsity Tutors connects students with top-tier tutors.', guaranteeConditions: 'No formal guarantee.', link: 'https://varsitytutors.com/sat' },
    { id: '5', name: 'SAT Complete Prep', provider: 'Khan Academy', cost: 0, totalHours: 50, format: 'Self-paced', improvementPromise: 'Official SAT practice', duration: 'Unlimited access', classSize: 'Self-paced', guarantee: 'None', credibility: 'High', successRate: 75, costPerHour: 0, features: ['Free unlimited access', 'Official College Board partnership'], providerInfo: 'Khan Academy partners with College Board.', guaranteeConditions: 'Free service with no guarantee.', link: 'https://khanacademy.org/sat' },
    { id: '6', name: 'SAT Self-Paced Plus', provider: 'Magoosh', cost: 129, totalHours: 35, format: 'Self-paced', improvementPromise: '100+ points improvement', duration: '12 months access', classSize: 'Self-paced', guarantee: 'Partial', credibility: 'Medium', successRate: 78, costPerHour: 3.69, features: ['200+ video lessons', '1,500+ practice questions'], providerInfo: 'Magoosh offers affordable, effective test prep.', guaranteeConditions: 'Score improvement guarantee or full refund.', link: 'https://magoosh.com/sat' },
    { id: '7', name: 'SAT Ultimate', provider: 'Princeton Review', cost: 1899, totalHours: 100, format: 'Live Online', improvementPromise: '200+ points guaranteed', duration: '10 weeks', classSize: '15 students max', guarantee: 'Full', credibility: 'High', successRate: 94, costPerHour: 18.99, features: ['100 hours of live instruction', '10 practice tests', '4 hours of 1-on-1 tutoring'], providerInfo: 'Princeton Review Ultimate combines live classes with personalized tutoring.', guaranteeConditions: 'Full refund if score does not improve by 200+ points.', link: 'https://princetonreview.com/sat' },
    { id: '8', name: 'SAT Prep Course', provider: 'Testive', cost: 349, totalHours: 25, format: 'Mixed', improvementPromise: 'Personalized coaching', duration: '3 months', classSize: 'Self-paced + Coach', guarantee: 'None', credibility: 'Medium', successRate: 80, costPerHour: 13.96, features: ['Weekly coaching calls', 'Adaptive practice tests'], providerInfo: 'Testive combines technology with human coaching.', guaranteeConditions: 'No formal guarantee.', link: 'https://testive.com/sat' },
    { id: '9', name: 'SAT Group Classes', provider: 'C2 Education', cost: 1200, totalHours: 48, format: 'Live Online', improvementPromise: 'Average 180+ point improvement', duration: '8 weeks', classSize: '8 students max', guarantee: 'Partial', credibility: 'High', successRate: 87, costPerHour: 25.00, features: ['Small group instruction', 'Diagnostic testing'], providerInfo: 'C2 Education has 200+ centers nationwide.', guaranteeConditions: 'Partial refund if goals not met.', link: 'https://c2educate.com/sat' },
    { id: '10', name: 'SAT Essentials', provider: 'Barrons', cost: 79, totalHours: 20, format: 'Self-paced', improvementPromise: 'Solid foundation prep', duration: '6 months access', classSize: 'Self-paced', guarantee: 'None', credibility: 'Medium', successRate: 70, costPerHour: 3.95, features: ['Comprehensive study guide', '3 practice tests'], providerInfo: 'Barrons has been a trusted name in test prep.', guaranteeConditions: 'No guarantee.', link: 'https://barronstestprep.com/sat' },
  ],
  MCAT: [
    { id: 'm1', name: 'MCAT Complete Course', provider: 'Kaplan', cost: 2699, totalHours: 342, format: 'Live Online', improvementPromise: 'Higher score guaranteed', duration: '6 months access', classSize: '24 students max', guarantee: 'Full', credibility: 'High', successRate: 92, costPerHour: 7.89, features: ['42 hours of live instruction', '300+ video lessons', '17 full-length practice tests'], providerInfo: 'Kaplan has decades of experience.', guaranteeConditions: 'Score improvement guaranteed.', link: 'https://kaplan.com/mcat' },
    { id: 'm2', name: 'MCAT Live Online', provider: 'Blueprint', cost: 1999, totalHours: 200, format: 'Live Online', improvementPromise: '510+ score guarantee', duration: '6 months access', classSize: '20 students max', guarantee: 'Full', credibility: 'High', successRate: 90, costPerHour: 10.00, features: ['40 hours of live classes', '160 learning modules', '15 full-length practice tests'], providerInfo: 'Blueprint MCAT is known for engaging video lessons.', guaranteeConditions: 'Score 510+ or retake for free.', link: 'https://blueprintprep.com/mcat' },
    { id: 'm3', name: 'MCAT Ultimate', provider: 'Princeton Review', cost: 2899, totalHours: 623, format: 'Live Online', improvementPromise: '515+ score guarantee', duration: '12 months access', classSize: '18 students max', guarantee: 'Full', credibility: 'High', successRate: 91, costPerHour: 4.65, features: ['123 hours of live instruction', '500+ video lessons'], providerInfo: 'Princeton Review offers comprehensive MCAT prep.', guaranteeConditions: 'Full refund if score does not improve by 15+ points.', link: 'https://princetonreview.com/mcat' },
    { id: 'm4', name: 'MCAT Self-Paced', provider: 'Magoosh', cost: 399, totalHours: 380, format: 'Self-paced', improvementPromise: 'Comprehensive content review', duration: '12 months access', classSize: 'Self-paced', guarantee: 'Full', credibility: 'Medium', successRate: 82, costPerHour: 1.05, features: ['380+ video lessons', '3 full-length practice tests'], providerInfo: 'Magoosh offers affordable MCAT prep.', guaranteeConditions: '7-day money back guarantee.', link: 'https://magoosh.com/mcat' },
    { id: 'm5', name: 'MCAT Comprehensive', provider: 'Prep101', cost: 2895, totalHours: 276, format: 'Live Online', improvementPromise: 'Intensive preparation', duration: 'Unlimited access', classSize: '16 students max', guarantee: 'Full', credibility: 'High', successRate: 89, costPerHour: 10.49, features: ['146 hours of live instruction', '130+ hours of video content'], providerInfo: 'Prep101 provides the most practice materials.', guaranteeConditions: 'Full refund if not satisfied.', link: 'https://prep101.com/mcat' },
  ],
  LSAT: [
    { id: 'l1', name: 'LSAT Premium Course', provider: 'Kaplan', cost: 1299, totalHours: 174, format: 'Live Online', improvementPromise: 'Higher score guaranteed', duration: '4 months access', classSize: '20 students max', guarantee: 'Full', credibility: 'High', successRate: 88, costPerHour: 7.47, features: ['24 hours of live instruction', '150+ hours of video content'], providerInfo: 'Kaplan delivers all-around LSAT prep.', guaranteeConditions: 'Higher score guaranteed or money back.', link: 'https://kaplan.com/lsat' },
    { id: 'l2', name: 'LSAT Online Anytime', provider: 'Blueprint', cost: 1188, totalHours: 61, format: 'Self-paced', improvementPromise: '15-point average improvement', duration: 'Month-to-month ($99/mo)', classSize: 'Self-paced', guarantee: 'Full', credibility: 'High', successRate: 90, costPerHour: 19.48, features: ['61 interactive lessons', '90+ full-length practice tests'], providerInfo: 'Blueprint uses analytics-driven learning.', guaranteeConditions: 'Cancel anytime.', link: 'https://blueprintprep.com/lsat' },
    { id: 'l3', name: 'LSAT Complete Course', provider: 'PowerScore', cost: 1595, totalHours: 100, format: 'Live Online', improvementPromise: '165+ score guarantee', duration: '10 weeks', classSize: '20 students max', guarantee: 'Full', credibility: 'High', successRate: 89, costPerHour: 15.95, features: ['100 hours of live instruction', 'LSAT Bible trilogy included'], providerInfo: 'PowerScore has trained thousands.', guaranteeConditions: 'Hit 165+ or retake for free.', link: 'https://powerscore.com/lsat' },
    { id: 'l4', name: 'LSAT Self-Paced', provider: 'Princeton Review', cost: 799, totalHours: 150, format: 'Self-paced', improvementPromise: 'Comprehensive preparation', duration: '120 days access', classSize: 'Self-paced', guarantee: 'Full', credibility: 'High', successRate: 85, costPerHour: 5.33, features: ['150+ hours of video content', '75+ practice tests'], providerInfo: 'Princeton Review offers comprehensive LSAT prep.', guaranteeConditions: 'Score improvement guaranteed.', link: 'https://princetonreview.com/lsat' },
    { id: 'l5', name: 'LSAT Premium', provider: 'Magoosh', cost: 199, totalHours: 80, format: 'Self-paced', improvementPromise: 'Affordable quality prep', duration: '12 months access', classSize: 'Self-paced', guarantee: 'Full', credibility: 'Medium', successRate: 82, costPerHour: 2.49, features: ['80+ video lessons', '55+ practice tests'], providerInfo: 'Magoosh offers budget-friendly LSAT prep.', guaranteeConditions: '7-day money back guarantee.', link: 'https://magoosh.com/lsat' },
  ],
};

async function runAgentAnalysis(
  agentName: string,
  specialty: string,
  preferences: UserPreferences,
  courses: Course[],
  apiKey: string
): Promise<AgentResult> {
  const filteredCourses = courses.filter(c => 
    preferences.maxBudget === null || c.cost <= preferences.maxBudget
  );

  if (filteredCourses.length === 0) {
    return {
      agent: agentName,
      specialty,
      scores: {},
      topPick: null,
      reasoning: "No courses match the budget criteria."
    };
  }

  const coursesText = filteredCourses.slice(0, 10).map(c => 
    `- ${c.name} (${c.provider}): $${c.cost}, ${c.totalHours}h, ${c.format}, ${c.successRate}% success, ${c.guarantee} guarantee`
  ).join('\n');

  const prompt = `You are the ${agentName}, specializing in ${specialty}.

Analyze these ${preferences.exam} prep courses for a student with:
- Budget: ${preferences.maxBudget ? `$${preferences.maxBudget}` : 'Flexible'}
- Target improvement: ${preferences.targetImprovement || 'Any'} points
- Hours per week: ${preferences.hoursPerWeek || 'Flexible'}
- Weeks until exam: ${preferences.weeksUntilExam || 'Flexible'}
- Preferred format: ${preferences.preferredFormat || 'Any'}
- Guarantee required: ${preferences.guaranteeRequired || "Doesn't matter"}

Courses:
${coursesText}

Score each course from 0.0 to 1.0 based on ${specialty}. Consider value, fit, and likelihood of success.

Respond in JSON format ONLY:
{
  "scores": {"Course Name": 0.XX, ...},
  "topPick": "Best Course Name",
  "reasoning": "Brief 1-2 sentence explanation"
}`;

  try {
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-3-flash-preview',
        messages: [
          { role: 'system', content: 'You are an expert educational advisor. Always respond with valid JSON only.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      throw new Error(`AI API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '{}';
    
    // Parse JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        agent: agentName,
        specialty,
        scores: parsed.scores || {},
        topPick: parsed.topPick || null,
        reasoning: parsed.reasoning || '',
      };
    }
  } catch (error) {
    console.error(`${agentName} error:`, error);
  }

  // Fallback scoring
  const scores: Record<string, number> = {};
  filteredCourses.forEach(c => {
    let score = 0.5;
    if (agentName.includes('Budget')) {
      const maxCost = Math.max(...filteredCourses.map(x => x.cost));
      score = maxCost > 0 ? 0.3 + (1 - c.cost / maxCost) * 0.7 : 0.5;
    } else if (agentName.includes('Time')) {
      score = 0.4 + (c.successRate / 100) * 0.6;
    } else if (agentName.includes('Format')) {
      const pref = preferences.preferredFormat?.toLowerCase() || '';
      const format = c.format.toLowerCase();
      if (pref === 'any' || pref === 'mixed' || format.includes(pref) || pref === '') {
        score = 0.8;
      } else {
        score = 0.4;
      }
    }
    scores[c.name] = Math.min(1, Math.max(0.1, score + (Math.random() * 0.2 - 0.1)));
  });

  const topPick = Object.entries(scores).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

  return {
    agent: agentName,
    specialty,
    scores,
    topPick,
    reasoning: `${specialty} analysis complete based on user preferences.`,
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { preferences } = await req.json() as { preferences: UserPreferences };
    
    console.log('Received preferences:', preferences);

    const apiKey = Deno.env.get('LOVABLE_API_KEY');
    if (!apiKey) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    const courses = courseData[preferences.exam] || courseData.SAT;

    // Run 3 AI agents in parallel
    const [budgetResult, timeResult, formatResult] = await Promise.all([
      runAgentAnalysis('Budget & Value Agent', 'Cost-effectiveness and value analysis', preferences, courses, apiKey),
      runAgentAnalysis('Time & Schedule Agent', 'Time commitment and scheduling fit', preferences, courses, apiKey),
      runAgentAnalysis('Learning Format Agent', 'Learning style and format matching', preferences, courses, apiKey),
    ]);

    console.log('Agent results received');

    // Calculate final scores with weights
    const weights = {
      'Budget & Value Agent': 0.4,
      'Time & Schedule Agent': 0.3,
      'Learning Format Agent': 0.3,
    };

    const finalScores: Record<string, { score: number; votes: number }> = {};
    const voteCounts: Record<string, number> = {};

    // Count votes
    [budgetResult, timeResult, formatResult].forEach(result => {
      if (result.topPick) {
        voteCounts[result.topPick] = (voteCounts[result.topPick] || 0) + 1;
      }
    });

    // Calculate weighted scores
    courses.forEach(course => {
      let totalScore = 0;
      
      Object.entries(weights).forEach(([agentName, weight]) => {
        const result = [budgetResult, timeResult, formatResult].find(r => r.agent === agentName);
        if (result && result.scores[course.name]) {
          totalScore += result.scores[course.name] * weight;
        }
      });

      finalScores[course.name] = {
        score: totalScore,
        votes: voteCounts[course.name] || 0,
      };
    });

    // Sort courses by score
    const rankedCourses = courses
      .filter(c => preferences.maxBudget === null || c.cost <= preferences.maxBudget)
      .map(course => ({
        ...course,
        aiScore: finalScores[course.name]?.score || 0,
        aiVotes: finalScores[course.name]?.votes || 0,
      }))
      .sort((a, b) => {
        if (b.aiScore !== a.aiScore) return b.aiScore - a.aiScore;
        if (b.aiVotes !== a.aiVotes) return b.aiVotes - a.aiVotes;
        return b.successRate - a.successRate;
      });

    // Apply additional filters
    let filteredResults = rankedCourses;

    if (preferences.filterSelfPaced) {
      filteredResults = filteredResults.filter(c => c.format !== 'Self-paced');
    }

    if (preferences.onlyMoneyBack) {
      filteredResults = filteredResults.filter(c => c.guarantee === 'Full');
    }

    if (preferences.guaranteeRequired === 'Yes') {
      filteredResults = filteredResults.filter(c => c.guarantee !== 'None');
    }

    const response = {
      success: true,
      results: filteredResults.slice(0, 10),
      agentAnalysis: {
        budget: { topPick: budgetResult.topPick, reasoning: budgetResult.reasoning },
        time: { topPick: timeResult.topPick, reasoning: timeResult.reasoning },
        format: { topPick: formatResult.topPick, reasoning: formatResult.reasoning },
      },
      totalAnalyzed: courses.length,
    };

    console.log('Returning', filteredResults.length, 'results');

    return new Response(JSON.stringify(response), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
