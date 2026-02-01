#!/usr/bin/env python3
"""
Flask API Wrapper for SAT Advisor Multi-Agent System
Run with: python app.py
Then your React frontend can call http://localhost:5000/analyze
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import asyncio
import aiohttp
import json
import os
import random
import re

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Load data files
detailed_plans = []

def load_data():
    global detailed_plans
    
    # Try different paths for data files
    data_paths = [
        'data/sat_services_detailed.json',
        '../data/sat_services_detailed.json',
        'data/sat_services.json',
        '../data/sat_services.json'
    ]
    
    for path in data_paths:
        if os.path.exists(path):
            with open(path, 'r') as f:
                detailed_plans = json.load(f)
            print(f"✅ Loaded {len(detailed_plans)} plans from {path}")
            return
    
    print("⚠️ No data files found, using sample data")
    # Sample fallback data
    detailed_plans = [
        {
            "name": "SAT Elite Prep Program",
            "provider": "Princeton Review",
            "total_cost": 1499,
            "total_hours": 80,
            "mode": "Live Online",
            "improvement": "200+ points",
            "duration": "8 weeks",
            "class_size": "12 students max",
            "moneyback_guarantee": True,
            "credibility": "High",
            "success_rate": 92,
            "cost_per_hour": 18.74,
            "features": "80 hours of live instruction, 8 full-length practice tests, 24/7 tutor access",
            "provider_info": "Princeton Review is a leading test preparation company.",
            "guarantee_conditions": "If your score does not improve by at least 200 points, receive a full refund.",
            "link": "https://princetonreview.com/sat"
        }
        # Add more sample plans as needed
    ]

load_data()

class AIAgent:
    """AI Agent that uses Ollama"""
    
    def __init__(self, name, specialty):
        self.name = name
        self.specialty = specialty
        self.agent_score_weights = {
            "Budget & Value Agent": 0.4,
            "Time & Schedule Agent": 0.3,
            "Learning Format Agent": 0.3
        }
    
    async def analyze(self, user_data, all_plans):
        """Analyze and score ALL plans"""
        relevant_plans = self.filter_relevant_plans(user_data, all_plans)
        
        if not relevant_plans:
            return {
                'agent': self.name,
                'specialty': self.specialty,
                'recommended_plan': None,
                'scored_plans': {},
                'reason': "No plans match"
            }
        
        # Create prompt with ALL relevant plans
        prompt = self.create_scoring_prompt(user_data, relevant_plans)
        
        try:
            # Call Ollama for scoring
            async with aiohttp.ClientSession() as session:
                async with session.post(
                    "http://localhost:11434/api/generate",
                    json={
                        "model": "llama2:latest",
                        "prompt": prompt,
                        "stream": False,
                        "options": {"temperature": 0.7, "max_tokens": 250}
                    },
                    timeout=aiohttp.ClientTimeout(total=30)
                ) as response:
                    
                    if response.status == 200:
                        data = await response.json()
                        response_text = data.get('response', '').strip()
                        
                        # Parse scores from AI response
                        scored_plans = self.parse_scores(response_text, relevant_plans)
                        
                        # Also pick a top recommendation
                        top_plan = self.extract_top_recommendation(response_text, relevant_plans)
                        
                        return {
                            'agent': self.name,
                            'specialty': self.specialty,
                            'recommended_plan': top_plan,
                            'scored_plans': scored_plans,
                            'reason': response_text[:150] + "..." if len(response_text) > 150 else response_text
                        }
        
        except Exception as e:
            print(f"⚠️ Ollama error for {self.name}: {e} - Using fallback scoring")
            return self.mock_scoring(user_data, relevant_plans)
        
        return self.mock_scoring(user_data, relevant_plans)
    
    def mock_scoring(self, user_data, relevant_plans):
        """Fallback scoring when Ollama not available"""
        scored_plans = {}
        
        for plan in relevant_plans:
            base_score = 0.5
            
            if "Budget" in self.name:
                cost = plan.get('total_cost', 0)
                max_cost = max(p.get('total_cost', 1) for p in relevant_plans if isinstance(p.get('total_cost'), (int, float)))
                if max_cost > 0:
                    cost_score = 1.0 - (cost / max_cost)
                    base_score = 0.3 + (cost_score * 0.7)
            
            elif "Time" in self.name:
                plan_hours = plan.get('total_hours', 0)
                user_hours = (user_data.get('hours_per_week') or 10) * (user_data.get('weeks_available') or 8)
                if user_hours > 0 and isinstance(plan_hours, (int, float)):
                    time_fit = min(plan_hours / user_hours, 1.0) if plan_hours <= user_hours else 0.5
                    base_score = 0.4 + (time_fit * 0.6)
            
            elif "Format" in self.name:
                preferred = user_data.get('preferred_format', 'Any')
                plan_mode = plan.get('mode', '').lower()
                
                if preferred == 'Any' or preferred == '':
                    format_score = 0.8
                elif preferred.lower() in plan_mode.lower():
                    format_score = 1.0
                else:
                    format_score = 0.3
                
                base_score = 0.4 + (format_score * 0.6)
            
            final_score = min(1.0, max(0.1, base_score + random.uniform(-0.1, 0.1)))
            scored_plans[plan['name']] = final_score
        
        if scored_plans:
            top_plan_name = max(scored_plans.items(), key=lambda x: x[1])[0]
            top_plan = next((p for p in relevant_plans if p['name'] == top_plan_name), None)
        else:
            top_plan = None
        
        return {
            'agent': self.name,
            'specialty': self.specialty,
            'recommended_plan': top_plan,
            'scored_plans': scored_plans,
            'reason': f"{self.specialty} analysis complete"
        }
    
    def filter_relevant_plans(self, user_data, all_plans):
        """Filter plans within budget"""
        relevant = []
        user_budget = user_data.get('budget') or float('inf')
        
        for plan in all_plans:
            cost = plan.get('total_cost', 0)
            if isinstance(cost, (int, float)) and cost <= user_budget:
                relevant.append(plan)
        
        return relevant if relevant else all_plans
    
    def create_scoring_prompt(self, user_data, plans):
        """Create prompt for scoring multiple plans"""
        plans_text = "\n".join([
            f"- {p['name']}: ${p.get('total_cost', 'N/A')}, {p.get('total_hours', 'N/A')} hours, "
            f"{p.get('mode', 'N/A')}, {p.get('improvement', 'N/A')} improvement"
            for p in plans[:15]
        ])
        
        return f"""As a {self.specialty}, analyze these SAT prep plans for a student with:
Budget: ${user_data.get('budget', 'Flexible')}
Target improvement: {user_data.get('target', 'Any')} points
Preferred format: {user_data.get('preferred_format', 'Any')}

Plans to analyze:
{plans_text}

Score each plan from 0.0 to 1.0 based on {self.specialty}.
Return ONLY a list in this format:
Plan Name: 0.XX
Plan Name: 0.XX
...
Also recommend ONE best plan."""
    
    def parse_scores(self, response_text, plans):
        """Parse scores from AI response"""
        scores = {}
        lines = response_text.strip().split('\n')
        
        for line in lines:
            if ':' in line:
                parts = line.split(':')
                if len(parts) >= 2:
                    plan_name = parts[0].strip()
                    score_str = parts[1].strip()
                    
                    try:
                        numbers = re.findall(r"[-+]?\d*\.\d+|\d+", score_str)
                        if numbers:
                            score = float(numbers[0])
                            if 0 <= score <= 1:
                                scores[plan_name] = score
                    except:
                        continue
        
        if not scores:
            for plan in plans:
                scores[plan['name']] = 0.5
        
        return scores
    
    def extract_top_recommendation(self, response_text, plans):
        """Extract top recommended plan"""
        response_lower = response_text.lower()
        
        for plan in plans:
            plan_name = plan.get('name', '').lower()
            if plan_name in response_lower:
                return plan
        
        return None


class BudgetValueAgent(AIAgent):
    def __init__(self):
        super().__init__("Budget & Value Agent", "Cost-effectiveness analysis")


class TimeCommitmentAgent(AIAgent):
    def __init__(self):
        super().__init__("Time & Schedule Agent", "Time commitment analysis")


class LearningFormatAgent(AIAgent):
    def __init__(self):
        super().__init__("Learning Format Agent", "Teaching style matching")


async def run_multi_agent_analysis(user_data):
    """Run all AI agents"""
    agents = [
        BudgetValueAgent(),
        TimeCommitmentAgent(),
        LearningFormatAgent()
    ]
    
    tasks = [agent.analyze(user_data, detailed_plans) for agent in agents]
    results = await asyncio.gather(*tasks)
    
    return results


def calculate_final_scores(agent_results, all_plans):
    """Calculate final scores for ALL plans"""
    final_scores = {}
    plan_details = {p['name']: p for p in all_plans}
    
    agent_weights = {
        "Budget & Value Agent": 0.4,
        "Time & Schedule Agent": 0.3,
        "Learning Format Agent": 0.3
    }
    
    for plan_name in plan_details.keys():
        final_scores[plan_name] = 0.0
    
    for result in agent_results:
        agent_name = result['agent']
        weight = agent_weights.get(agent_name, 0.33)
        scored_plans = result.get('scored_plans', {})
        
        for plan_name, score in scored_plans.items():
            if plan_name in final_scores:
                final_scores[plan_name] += score * weight
    
    vote_counts = {}
    for result in agent_results:
        if result['recommended_plan']:
            plan_name = result['recommended_plan'].get('name')
            if plan_name:
                vote_counts[plan_name] = vote_counts.get(plan_name, 0) + 1
    
    sorted_plans = sorted(
        final_scores.items(),
        key=lambda x: (-x[1], -vote_counts.get(x[0], 0), x[0])
    )
    
    return [
        {
            'name': plan_name,
            'score': score,
            'votes': vote_counts.get(plan_name, 0),
            'details': plan_details.get(plan_name)
        }
        for plan_name, score in sorted_plans
    ]


def format_plan_for_frontend(ranked_plan):
    """Convert plan to frontend Course format"""
    plan = ranked_plan.get('details', {})
    if not plan:
        return None
    
    # Map mode to format
    mode = plan.get('mode', 'Mixed')
    format_map = {
        'live online': 'Live Online',
        'pre-recorded': 'Self-paced',
        'one-on-one': 'One-on-One',
        'tutoring': 'One-on-One',
        'self-paced': 'Self-paced',
    }
    
    course_format = 'Mixed'
    for key, value in format_map.items():
        if key in mode.lower():
            course_format = value
            break
    
    # Map guarantee
    guarantee = 'None'
    if plan.get('moneyback_guarantee'):
        guarantee = 'Full'
    elif 'partial' in str(plan.get('guarantee_conditions', '')).lower():
        guarantee = 'Partial'
    
    # Map credibility
    credibility = plan.get('credibility', 'Medium')
    if credibility not in ['Low', 'Medium', 'High']:
        credibility = 'Medium'
    
    return {
        'id': str(hash(plan.get('name', ''))),
        'name': plan.get('name', 'Unknown'),
        'provider': plan.get('provider', 'Unknown'),
        'cost': plan.get('total_cost', 0),
        'totalHours': plan.get('total_hours', 0),
        'format': course_format,
        'improvementPromise': plan.get('improvement', 'Score improvement'),
        'duration': plan.get('duration', 'Flexible'),
        'classSize': plan.get('class_size', 'Varies'),
        'guarantee': guarantee,
        'credibility': credibility,
        'successRate': plan.get('success_rate', 80),
        'costPerHour': plan.get('cost_per_hour', 0) or (plan.get('total_cost', 0) / max(plan.get('total_hours', 1), 1)),
        'features': plan.get('features', '').split(', ') if isinstance(plan.get('features'), str) else plan.get('features', []),
        'providerInfo': plan.get('provider_info', ''),
        'guaranteeConditions': plan.get('guarantee_conditions', ''),
        'link': plan.get('link', ''),
        'aiScore': ranked_plan.get('score', 0),
        'aiVotes': ranked_plan.get('votes', 0)
    }


@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'ok',
        'plans_loaded': len(detailed_plans)
    })


@app.route('/analyze', methods=['POST', 'OPTIONS'])
def analyze():
    """Main analysis endpoint"""
    if request.method == 'OPTIONS':
        return '', 204
    
    try:
        data = request.json
        preferences = data.get('preferences', {})
        
        print(f"\n{'='*60}")
        print(f"📊 Received request from frontend")
        print(f"Preferences: {json.dumps(preferences, indent=2)}")
        print(f"{'='*60}")
        
        # Map frontend preferences to backend format
        user_data = {
            'budget': preferences.get('maxBudget') or float('inf'),
            'target': preferences.get('targetImprovement'),
            'hours_per_week': preferences.get('hoursPerWeek'),
            'weeks_available': preferences.get('weeksUntilExam'),
            'preferred_format': preferences.get('preferredFormat', 'Any')
        }
        
        # Run async analysis
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        
        try:
            agent_results = loop.run_until_complete(run_multi_agent_analysis(user_data))
        finally:
            loop.close()
        
        # Calculate final rankings
        ranked_plans = calculate_final_scores(agent_results, detailed_plans)
        
        # Format for frontend
        formatted_results = []
        for ranked in ranked_plans[:10]:  # Top 10
            formatted = format_plan_for_frontend(ranked)
            if formatted:
                formatted_results.append(formatted)
        
        # Prepare agent analysis summary
        agent_analysis = {}
        for result in agent_results:
            agent_key = result['agent'].replace(' Agent', '').lower().replace(' & ', '_').replace(' ', '_')
            if result['recommended_plan']:
                agent_analysis[agent_key] = {
                    'topPick': f"{result['recommended_plan'].get('name')} ({result['recommended_plan'].get('provider', '')})",
                    'reasoning': result.get('reason', '')
                }
        
        print(f"\n✅ Returning {len(formatted_results)} results")
        
        return jsonify({
            'success': True,
            'results': formatted_results,
            'agentAnalysis': agent_analysis,
            'totalAnalyzed': len(ranked_plans)
        })
    
    except Exception as e:
        print(f"❌ Error: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


if __name__ == '__main__':
    print("\n" + "="*60)
    print("🚀 SAT Advisor API Server")
    print("="*60)
    print(f"📊 Loaded {len(detailed_plans)} plans")
    print("🌐 Starting server on http://localhost:5000")
    print("📡 Frontend can call POST http://localhost:5000/analyze")
    print("="*60 + "\n")
    
    app.run(host='0.0.0.0', port=5000, debug=True)
