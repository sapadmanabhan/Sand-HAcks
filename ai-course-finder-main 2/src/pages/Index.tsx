import { useState } from 'react';
import { Hero } from '@/components/Hero';
import { ExamSelector } from '@/components/ExamSelector';
import { PreferencesForm } from '@/components/PreferencesForm';
import { ResultsPage } from '@/components/ResultsPage';
import { LoadingScreen } from '@/components/LoadingScreen';
import { Course, UserPreferences } from '@/types/course';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

type AppState = 'home' | 'preferences' | 'loading' | 'results';

const Index = () => {
  const [appState, setAppState] = useState<AppState>('home');
  const [selectedExam, setSelectedExam] = useState<'SAT' | 'MCAT' | 'LSAT' | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [results, setResults] = useState<Course[]>([]);
  const { toast } = useToast();

  const handleStartMatching = () => {
    document.getElementById('exam-selector')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleExamSelect = (exam: 'SAT' | 'MCAT' | 'LSAT') => {
    setSelectedExam(exam);
    setAppState('preferences');
  };

  const handlePreferencesSubmit = async (prefs: UserPreferences) => {
    setPreferences(prefs);
    setAppState('loading');

    try {
      // Call the Supabase Edge Function
      const response = await supabase.functions.invoke('ai-course-advisor', {
        body: { preferences: prefs },
      });

      if (response.error) {
        throw new Error(response.error.message);
      }

      const data = response.data;

      if (data?.results) {
        // Map Edge Function results to Course format
        const aiResults: Course[] = data.results.map((r: any) => ({
          id: r.id,
          name: r.name,
          provider: r.provider,
          cost: r.cost,
          totalHours: r.totalHours,
          format: r.format,
          improvementPromise: r.improvementPromise,
          duration: r.duration,
          classSize: r.classSize,
          guarantee: r.guarantee,
          credibility: r.credibility,
          successRate: r.successRate,
          costPerHour: r.costPerHour,
          features: r.features,
          providerInfo: r.providerInfo,
          guaranteeConditions: r.guaranteeConditions,
          link: r.link,
        }));

        setResults(aiResults);
        setAppState('results');
      } else {
        throw new Error('Failed to get recommendations');
      }
    } catch (error) {
      console.error('AI analysis error:', error);
      toast({
        title: 'Analysis Error',
        description: 'Could not get course recommendations. Please try again.',
        variant: 'destructive',
      });
      setAppState('preferences');
    }
  };

  const handleBackToExamSelect = () => {
    setAppState('home');
    setSelectedExam(null);
  };

  const handleBackToPreferences = () => {
    setAppState('preferences');
  };

  const handleReset = () => {
    setAppState('home');
    setSelectedExam(null);
    setPreferences(null);
    setResults([]);
  };

  // Loading state
  if (appState === 'loading') {
    return (
      <div className="min-h-screen bg-background">
        <LoadingScreen exam={selectedExam || 'SAT'} />
      </div>
    );
  }

  // Preferences state
  if (appState === 'preferences' && selectedExam) {
    return (
      <div className="min-h-screen bg-background">
        <PreferencesForm
          exam={selectedExam}
          onSubmit={handlePreferencesSubmit}
          onBack={handleBackToExamSelect}
        />
      </div>
    );
  }

  // Results state
  if (appState === 'results' && preferences) {
    return (
      <div className="min-h-screen bg-background">
        <ResultsPage
          courses={results}
          preferences={preferences}
          onBack={handleBackToPreferences}
          onReset={handleReset}
        />
      </div>
    );
  }

  // Default: Home state
  return (
    <div className="min-h-screen bg-background">
      <Hero onStartMatching={handleStartMatching} />
      <div id="exam-selector">
        <ExamSelector onSelectExam={handleExamSelect} />
      </div>
    </div>
  );
};

export default Index;
