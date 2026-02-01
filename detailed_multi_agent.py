"""
DETAILED MULTI-AGENT SAT ADVISOR
Uses detailed JSON data with ALL plans from each company
"""
import asyncio
import aiohttp
import json
from datetime import datetime

print("="*80)
print("🤖 DETAILED MULTI-AGENT SAT ADVISOR")
print("Using COMPLETE data with all specific plans")
print("="*80)

# Load detailed data
try:
    with open('data/sat_services_detailed.json', 'r') as f:
        detailed_plans = json.load(f)
    print(f"✅ Loaded {len(detailed_plans)} detailed SAT prep plans")
except:
    # Fallback to original data
    with open('data/sat_services.json', 'r') as f:
        detailed_plans = json.load(f)
    print(f"⚠️ Loaded {len(detailed_plans)} basic plans (detailed file not found)")

# Show all companies and their plans
print("\n📋 ALL AVAILABLE PLANS BY COMPANY:")
companies = {}
for plan in detailed_plans:
    # Extract company name (first word before space or apostrophe)
    name = plan.get('name', 'Unknown')
    if "'" in name:
        company = name.split("'")[0].strip()
    elif " " in name:
        company = name.split()[0].strip()
    else:
        company = name
    
    if company not in companies:
        companies[company] = []
    
    companies[company].append(plan)

for company, plans in sorted(companies.items()):
    print(f"\n🏢 {company.upper()}: {len(plans)} plan(s)")
    for plan in plans:
        name = plan.get('name', 'Unknown')
        cost = plan.get('total_cost', 'N/A')
        hours = plan.get('total_hours', 'N/A')
        improvement = plan.get('improvement', 'N/A')
        mode = plan.get('mode', 'N/A')
        guarantee = '✓' if plan.get('moneyback_guarantee') else '✗'
        
        # Truncate long names
        display_name = name[:40] + "..." if len(name) > 40 else name
        print(f"  • {display_name}")
        print(f"    💰 ${cost} | ⏰ {hours}hrs | 📈 {improvement}")
        print(f"    🎓 {mode} | ✅ {guarantee}")

def get_user_input():
    """Simple user input with NA options"""
    print("\n" + "="*80)
    print("📝 YOUR SAT PREP NEEDS")
    print("Enter 'NA' for anything you're unsure about")
    print("="*80)
    
    user = {}
    
    # Budget (required)
    while True:
        budget = input("\n💰 Maximum budget ($): ").strip()
        if budget.upper() == 'NA':
            user['budget'] = 10000  # High default
            break
        try:
            user['budget'] = float(budget)
            if user['budget'] < 0:
                print("Budget cannot be negative")
                continue
            break
        except:
            print("Please enter a valid number or NA")
    
    # Target improvement
    target = input("🎯 Target score improvement (points, or NA): ").strip()
    if target.upper() == 'NA' or not target:
        user['target'] = None
    else:
        try:
            user['target'] = int(target)
        except:
            user['target'] = None
    
    # Time availability
    print("\n⏰ TIME AVAILABILITY:")
    hours_week = input("Hours per week you can dedicate (or NA): ").strip()
    if hours_week.upper() == 'NA' or not hours_week:
        user['hours_per_week'] = None
    else:
        try:
            user['hours_per_week'] = float(hours_week)
        except:
            user['hours_per_week'] = None
    
    weeks = input("Weeks until your SAT (or NA): ").strip()
    if weeks.upper() == 'NA' or not weeks:
        user['weeks_available'] = None
    else:
        try:
            user['weeks_available'] = int(weeks)
        except:
            user['weeks_available'] = None
    
    # Learning format preference
    print("\n🎓 PREFERRED LEARNING FORMAT:")
    print("1. Live Online Classes")
    print("2. Self-paced / Pre-recorded")
    print("3. One-on-One Tutoring")
    print("4. Mixed/Any (NA)")
    
    choice = input("Choose 1-4 or NA: ").strip().upper()
    
    format_map = {
        '1': 'Live Online',
        '2': 'Pre-recorded',
        '3': 'One-on-One',
        '4': 'Any',
        'NA': 'Any'
    }
    
    user['preferred_format'] = format_map.get(choice, 'Any')
    
    return user

def display_user_profile(user):
    """Show user's criteria"""
    print(f"\n{'='*80}")
    print("✅ YOUR SEARCH CRITERIA")
    print("="*80)
    
    print(f"💰 Maximum Budget: ${user.get('budget', 'Not specified'):,.0f}")
    
    if user.get('target'):
        print(f"🎯 Target Improvement: +{user['target']} points")
    else:
        print(f"🎯 Target Improvement: Any")
    
    if user.get('hours_per_week') and user.get('weeks_available'):
        total_hours = user['hours_per_week'] * user['weeks_available']
        print(f"⏰ Time Available: {user['hours_per_week']} hrs/week × {user['weeks_available']} weeks = {total_hours} total hours")
    else:
        print(f"⏰ Time Available: Flexible")
    
    print(f"🎓 Preferred Format: {user.get('preferred_format', 'Any')}")

class DetailedAIAgent:
    """AI Agent that works with detailed plan data"""
    
    def __init__(self, name, specialty):
        self.name = name
        self.specialty = specialty
    
    async def analyze(self, user_data, all_plans):
        """Analyze with detailed plans"""
        # Filter relevant plans for this agent's specialty
        relevant_plans = self.filter_relevant_plans(user_data, all_plans)
        
        if not relevant_plans:
            return {
                'agent': self.name,
                'specialty': self.specialty,
                'recommended_plan': None,
                'reason': "No plans match the criteria",
                'confidence': 0.0
            }
        
        # Create prompt with detailed plan info
        prompt = self.create_prompt(user_data, relevant_plans)
        
        try:
            async with aiohttp.ClientSession() as session:
                async with session.post(
                    "http://localhost:11434/api/generate",
                    json={
                        "model": "llama2:latest",
                        "prompt": prompt,
                        "stream": False,
                        "options": {"temperature": 0.7, "max_tokens": 150}
                    },
                    timeout=30
                ) as response:
                    
                    if response.status == 200:
                        data = await response.json()
                        response_text = data.get('response', '').strip()
                        
                        # Extract recommended plan
                        recommended = self.extract_recommendation(response_text, relevant_plans)
                        
                        return {
                            'agent': self.name,
                            'specialty': self.specialty,
                            'recommended_plan': recommended,
                            'reason': response_text[:100] + "..." if len(response_text) > 100 else response_text,
                            'confidence': 0.8
                        }
        
        except Exception as e:
            return {
                'agent': self.name,
                'specialty': self.specialty,
                'recommended_plan': None,
                'reason': f"AI analysis error: {str(e)[:50]}",
                'confidence': 0.3
            }
    
    def filter_relevant_plans(self, user_data, all_plans):
        """Filter plans relevant to this agent's specialty"""
        relevant = []
        
        for plan in all_plans:
            # Basic budget filter
            plan_cost = plan.get('total_cost', 0)
            user_budget = user_data.get('budget', 0)
            
            if plan_cost <= user_budget:
                relevant.append(plan)
        
        return relevant
    
    def create_prompt(self, user_data, plans):
        """Create specialized prompt"""
        raise NotImplementedError
    
    def extract_recommendation(self, analysis_text, plans):
        """Extract which plan was recommended"""
        analysis_lower = analysis_text.lower()
        
        for plan in plans:
            plan_name = plan.get('name', '').lower()
            if plan_name in analysis_lower:
                return plan
        
        # Try partial matching
        for plan in plans:
            plan_name = plan.get('name', '').lower()
            words = plan_name.split()
            for word in words:
                if len(word) > 3 and word in analysis_lower:
                    return plan
        
        return None

class BudgetValueAgent(DetailedAIAgent):
    """Specializes in budget and value analysis"""
    
    def __init__(self):
        super().__init__("💰 Budget & Value Agent", "Cost-effectiveness analysis")
    
    def filter_relevant_plans(self, user_data, all_plans):
        """Filter plans within budget"""
        relevant = []
        user_budget = user_data.get('budget', 0)
        
        for plan in all_plans:
            plan_cost = plan.get('total_cost', 0)
            if isinstance(plan_cost, (int, float)) and plan_cost <= user_budget:
                relevant.append(plan)
        
        # Sort by cost (lowest first for budget agent)
        relevant.sort(key=lambda x: x.get('total_cost', float('inf')))
        return relevant[:10]  # Limit to top 10 for AI analysis
    
    def create_prompt(self, user_data, plans):
        user_budget = user_data.get('budget', 0)
        user_target = user_data.get('target', 'Any')
        
        plans_text = "\n".join([
            f"- {p['name']}: ${p.get('total_cost', 'N/A')} for {p.get('total_hours', 'N/A')} hours "
            f"({p.get('improvement', 'N/A')} improvement, {p.get('mode', 'N/A')})"
            for p in plans[:8]  # Show top 8
        ])
        
        return f"""As a budget and value expert, recommend the BEST VALUE SAT prep plan:

User Budget: ${user_budget:,.0f}
Target Improvement: +{user_target if user_target else 'Any'} points

Available plans (all within budget):
{plans_text}

Consider:
1. Cost per hour (lower is better)
2. Total cost vs. budget
3. Money-back guarantees
4. Improvement track record
5. Features included

Recommend ONE specific plan by its EXACT NAME and explain why it's the best value:"""

class TimeCommitmentAgent(DetailedAIAgent):
    """Specializes in time and schedule analysis"""
    
    def __init__(self):
        super().__init__("⏰ Time & Schedule Agent", "Time commitment analysis")
    
    def filter_relevant_plans(self, user_data, all_plans):
        """Filter plans based on time availability"""
        relevant = []
        user_hours_week = user_data.get('hours_per_week')
        user_weeks = user_data.get('weeks_available')
        
        # If no time data, return all plans within budget
        if not user_hours_week or not user_weeks:
            user_budget = user_data.get('budget', 0)
            for plan in all_plans:
                if plan.get('total_cost', 0) <= user_budget:
                    relevant.append(plan)
            return relevant[:10]
        
        total_user_hours = user_hours_week * user_weeks
        
        for plan in all_plans:
            plan_cost = plan.get('total_cost', 0)
            user_budget = user_data.get('budget', 0)
            
            # Check budget
            if plan_cost > user_budget:
                continue
            
            # Check time
            plan_hours = plan.get('total_hours')
            if not plan_hours or plan_hours == 'N/A':
                # Self-paced plans are always ok
                relevant.append(plan)
            elif isinstance(plan_hours, (int, float)):
                if plan_hours <= total_user_hours:
                    relevant.append(plan)
        
        return relevant[:10]
    
    def create_prompt(self, user_data, plans):
        hours_week = user_data.get('hours_per_week', 'Flexible')
        weeks = user_data.get('weeks_available', 'Flexible')
        
        if hours_week and weeks:
            total_hours = hours_week * weeks
            time_info = f"{hours_week} hours/week × {weeks} weeks = {total_hours} total hours"
        else:
            time_info = "Flexible schedule"
        
        plans_text = "\n".join([
            f"- {p['name']}: {p.get('total_hours', 'N/A')} hours, {p.get('duration', 'N/A')}, {p.get('mode', 'N/A')}"
            for p in plans[:8]
        ])
        
        return f"""As a time management expert, recommend the BEST SCHEDULE-FITTING SAT prep plan:

User Time Available: {time_info}

Available plans:
{plans_text}

Consider:
1. Can the plan be completed in available time?
2. Is it self-paced or fixed schedule?
3. Hours per week required
4. Duration flexibility
5. Session frequency

Recommend ONE specific plan by its EXACT NAME and explain why it fits the schedule best:"""

class LearningFormatAgent(DetailedAIAgent):
    """Specializes in learning format matching"""
    
    def __init__(self):
        super().__init__("🎓 Learning Format Agent", "Teaching style matching")
    
    def filter_relevant_plans(self, user_data, all_plans):
        """Filter plans based on preferred format"""
        relevant = []
        preferred_format = user_data.get('preferred_format', 'Any')
        user_budget = user_data.get('budget', 0)
        
        for plan in all_plans:
            # Check budget
            if plan.get('total_cost', 0) > user_budget:
                continue
            
            # Check format match
            plan_mode = plan.get('mode', '').lower()
            if preferred_format == 'Any':
                relevant.append(plan)
            elif preferred_format == 'Live Online' and 'live' in plan_mode:
                relevant.append(plan)
            elif preferred_format == 'Pre-recorded' and 'pre-recorded' in plan_mode:
                relevant.append(plan)
            elif preferred_format == 'One-on-One' and ('one-on-one' in plan_mode or 'tutoring' in plan_mode):
                relevant.append(plan)
        
        return relevant[:10]
    
    def create_prompt(self, user_data, plans):
        preferred_format = user_data.get('preferred_format', 'Any')
        
        plans_text = "\n".join([
            f"- {p['name']}: {p.get('mode', 'N/A')}, {p.get('class_size', 'N/A')} students, {p.get('improvement', 'N/A')} improvement"
            for p in plans[:8]
        ])
        
        return f"""As a learning style expert, recommend the BEST FORMAT-MATCHING SAT prep plan:

User Preferred Format: {preferred_format}

Available plans:
{plans_text}

Consider:
1. Does the teaching format match preference?
2. Class size (individual vs group)
3. Teaching methodology
4. Support availability
5. Success rate for similar students

Recommend ONE specific plan by its EXACT NAME and explain why the format is ideal:"""

async def run_multi_agent_analysis(user_data):
    """Run all AI agents in parallel"""
    print(f"\n{'='*80}")
    print("🤖 DEPLOYING 3 SPECIALIZED AI AGENTS...")
    print("="*80)
    
    agents = [
        BudgetValueAgent(),
        TimeCommitmentAgent(),
        LearningFormatAgent()
    ]
    
    print(f"\nAgents analyzing your criteria:")
    for agent in agents:
        print(f"  • {agent.name} - {agent.specialty}")
    
    print("\n🌀 Agents analyzing in parallel (calling Ollama AI)...")
    
    tasks = [agent.analyze(user_data, detailed_plans) for agent in agents]
    results = await asyncio.gather(*tasks)
    
    return results

def calculate_consensus(agent_results):
    """Calculate consensus from agent recommendations"""
    plan_votes = {}
    
    for result in agent_results:
        if result['recommended_plan']:
            plan_name = result['recommended_plan'].get('name', 'Unknown')
            plan_votes[plan_name] = plan_votes.get(plan_name, 0) + 1
    
    # Find plan with most votes
    if plan_votes:
        top_plan = max(plan_votes.items(), key=lambda x: x[1])
        return top_plan[0], plan_votes
    else:
        return None, {}

def display_agent_results(results):
    """Show what each agent recommended"""
    print(f"\n{'='*80}")
    print("🧠 AI AGENT RECOMMENDATIONS")
    print("="*80)
    
    for result in results:
        print(f"\n{result['agent']}:")
        print(f"  Specialty: {result['specialty']}")
        print(f"  Confidence: {result['confidence']:.0%}")
        
        if result['recommended_plan']:
            plan = result['recommended_plan']
            print(f"  ✅ Recommends: {plan.get('name', 'Unknown')}")
            print(f"  💰 Cost: ${plan.get('total_cost', 'N/A')}")
            print(f"  ⏰ Hours: {plan.get('total_hours', 'N/A')}")
            print(f"  📈 Improvement: {plan.get('improvement', 'N/A')}")
            
            if result['reason']:
                print(f"  💡 Reason: {result['reason'][:80]}...")
        else:
            print(f"  ❌ No suitable plan found")
            print(f"  Note: {result['reason']}")

def display_final_recommendation(top_plan_name, vote_counts, user_data):
    """Display final consensus recommendation"""
    print(f"\n{'='*80}")
    print("🏆 FINAL CONSENSUS RECOMMENDATION")
    print("="*80)
    
    if not top_plan_name:
        print("\n😕 No clear consensus from AI agents.")
        print("Try adjusting your criteria (e.g., increase budget).")
        return
    
    # Find the recommended plan details
    recommended_plan = None
    for plan in detailed_plans:
        if plan.get('name') == top_plan_name:
            recommended_plan = plan
            break
    
    if not recommended_plan:
        print(f"\n❌ Plan '{top_plan_name}' not found in database.")
        return
    
    # Display recommendation
    votes = vote_counts.get(top_plan_name, 0)
    print(f"\n🎯 RECOMMENDED: {top_plan_name}")
    print(f"   Agreement: {votes} of 3 AI agents recommend this")
    
    print(f"\n📋 PLAN DETAILS:")
    print(f"   💰 Total Cost: ${recommended_plan.get('total_cost', 'N/A')}")
    
    hours = recommended_plan.get('total_hours')
    if hours:
        print(f"   ⏰ Total Hours: {hours}")
    
    print(f"   🎓 Format: {recommended_plan.get('mode', 'N/A')}")
    print(f"   📈 Improvement Promise: {recommended_plan.get('improvement', 'N/A')}")
    print(f"   📅 Duration: {recommended_plan.get('duration', 'N/A')}")
    print(f"   👥 Class Size: {recommended_plan.get('class_size', 'N/A')}")
    print(f"   ✅ Money-back Guarantee: {'Yes' if recommended_plan.get('moneyback_guarantee') else 'No'}")
    
    # Simulated website
    plan_name_simple = top_plan_name.lower().replace("'", "").replace(" ", "-")
    print(f"   🌐 More Info: https://www.{plan_name_simple}.com")
    
    # Key features
    features = recommended_plan.get('features', '')
    if features and len(features) > 0:
        print(f"\n   ✨ KEY FEATURES:")
        # Take first 2 feature items
        feature_items = features.split(', ')
        for feature in feature_items[:2]:
            print(f"      • {feature}")
    
    # Show other considered options
    print(f"\n📊 OTHER OPTIONS CONSIDERED:")
    considered = [(name, votes) for name, votes in vote_counts.items() if name != top_plan_name]
    for name, vote_count in sorted(considered, key=lambda x: x[1], reverse=True):
        if vote_count > 0:
            # Find this plan's cost
            for plan in detailed_plans:
                if plan.get('name') == name:
                    cost = plan.get('total_cost', 'N/A')
                    print(f"   • {name}: {vote_count} vote(s), ${cost}")
                    break

async def main():
    """Main interactive function"""
    print("\nWelcome to the Detailed Multi-Agent SAT Advisor!")
    print("Three AI specialists will analyze ALL available plans for you.\n")
    
    while True:
        # Get user input
        user_data = get_user_input()
        display_user_profile(user_data)
        
        # Confirm
        print(f"\n{'='*80}")
        confirm = input("\nRun AI analysis? (yes/no): ").strip().lower()
        
        if confirm not in ['yes', 'y', '']:
            print("Analysis cancelled.")
            continue
        
        # Run multi-agent analysis
        agent_results = await run_multi_agent_analysis(user_data)
        
        # Show agent results
        display_agent_results(agent_results)
        
        # Calculate consensus
        top_plan, vote_counts = calculate_consensus(agent_results)
        
        # Show final recommendation
        display_final_recommendation(top_plan, vote_counts, user_data)
        
        # Ask to try again
        print(f"\n{'='*80}")
        again = input("\nAnalyze with different criteria? (yes/no): ").strip().lower()
        
        if again not in ['yes', 'y']:
            print("\n" + "="*80)
            print("🎓 Thank you for using the SAT Advisor!")
            print("🤖 Powered by Multi-Agent AI System")
            print("="*80)
            break
        
        print("\n" + "="*80)
        print("🔄 NEW ANALYSIS")
        print("="*80)

if __name__ == "__main__":
    asyncio.run(main())
