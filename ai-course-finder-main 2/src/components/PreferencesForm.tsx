import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { UserPreferences } from '@/types/course';
import { 
  DollarSign, 
  Target, 
  Clock, 
  Calendar,
  GraduationCap,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ArrowLeft
} from 'lucide-react';

interface PreferencesFormProps {
  exam: 'SAT' | 'MCAT' | 'LSAT';
  onSubmit: (preferences: UserPreferences) => void;
  onBack: () => void;
}

export const PreferencesForm = ({ exam, onSubmit, onBack }: PreferencesFormProps) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [preferences, setPreferences] = useState<UserPreferences>({
    exam,
    maxBudget: null,
    targetImprovement: null,
    hoursPerWeek: null,
    weeksUntilExam: null,
    preferredFormat: '',
    providerPreference: '',
    guaranteeRequired: "Doesn't matter",
    maxClassSize: null,
    courseDuration: '',
    filterSelfPaced: false,
    onlyMoneyBack: false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(preferences);
  };

  const updatePreference = <K extends keyof UserPreferences>(
    key: K,
    value: UserPreferences[K]
  ) => {
    setPreferences((prev) => ({ ...prev, [key]: value }));
  };

  const formatOptions = [
    { value: 'live', label: 'Live Online' },
    { value: 'self-paced', label: 'Self-paced / Pre-recorded' },
    { value: 'one-on-one', label: 'One-on-One Tutoring' },
    { value: 'mixed', label: 'Mixed / Any' },
  ];

  return (
    <section className="py-16 min-h-screen">
      <div className="container px-4 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Back button */}
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to exam selection</span>
          </button>

          {/* Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <span className="font-semibold text-primary">{exam}</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold mb-3">
              Tell us your preferences
            </h1>
            <p className="text-muted-foreground">
              Help us find the perfect course for you
            </p>
          </div>

          {/* Form Card */}
          <motion.form
            onSubmit={handleSubmit}
            className="bg-card rounded-2xl border border-border shadow-card p-6 sm:p-8 space-y-6"
          >
            {/* Basic Preferences */}
            <div className="space-y-5">
              {/* Budget */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-sm font-medium">
                  <DollarSign className="w-4 h-4 text-primary" />
                  Maximum Budget ($)
                </Label>
                <Input
                  type="number"
                  placeholder="Enter amount or leave empty"
                  value={preferences.maxBudget ?? ''}
                  onChange={(e) =>
                    updatePreference('maxBudget', e.target.value ? Number(e.target.value) : null)
                  }
                  className="h-12"
                />
              </div>

              {/* Target Improvement */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-sm font-medium">
                  <Target className="w-4 h-4 text-primary" />
                  Target Score Improvement
                </Label>
                <Input
                  type="number"
                  placeholder="e.g., 200 points"
                  value={preferences.targetImprovement ?? ''}
                  onChange={(e) =>
                    updatePreference('targetImprovement', e.target.value ? Number(e.target.value) : null)
                  }
                  className="h-12"
                />
              </div>

              {/* Hours per Week */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-sm font-medium">
                  <Clock className="w-4 h-4 text-primary" />
                  Hours per Week
                </Label>
                <Input
                  type="number"
                  placeholder="How many hours can you study?"
                  value={preferences.hoursPerWeek ?? ''}
                  onChange={(e) =>
                    updatePreference('hoursPerWeek', e.target.value ? Number(e.target.value) : null)
                  }
                  className="h-12"
                />
              </div>

              {/* Weeks Until Exam */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-sm font-medium">
                  <Calendar className="w-4 h-4 text-primary" />
                  Weeks Until Exam
                </Label>
                <Input
                  type="number"
                  placeholder="How soon is your test?"
                  value={preferences.weeksUntilExam ?? ''}
                  onChange={(e) =>
                    updatePreference('weeksUntilExam', e.target.value ? Number(e.target.value) : null)
                  }
                  className="h-12"
                />
              </div>

              {/* Preferred Format */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-sm font-medium">
                  <GraduationCap className="w-4 h-4 text-primary" />
                  Preferred Format
                </Label>
                <Select
                  value={preferences.preferredFormat}
                  onValueChange={(value) => updatePreference('preferredFormat', value)}
                >
                  <SelectTrigger className="h-12">
                    <SelectValue placeholder="Select format" />
                  </SelectTrigger>
                  <SelectContent>
                    {formatOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Show More Options Toggle */}
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex items-center justify-center gap-2 w-full py-3 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              {showAdvanced ? (
                <>
                  <ChevronUp className="w-4 h-4" />
                  Hide Advanced Options
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4" />
                  Show More Options
                </>
              )}
            </button>

            {/* Advanced Preferences */}
            <AnimatePresence>
              {showAdvanced && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-5 pt-4 border-t border-border"
                >
                  {/* Provider Preference */}
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Provider Preference</Label>
                    <Input
                      placeholder="e.g., Princeton Review, Kaplan"
                      value={preferences.providerPreference}
                      onChange={(e) => updatePreference('providerPreference', e.target.value)}
                      className="h-12"
                    />
                  </div>

                  {/* Guarantee Required */}
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Guarantee Required</Label>
                    <Select
                      value={preferences.guaranteeRequired}
                      onValueChange={(value) =>
                        updatePreference('guaranteeRequired', value as UserPreferences['guaranteeRequired'])
                      }
                    >
                      <SelectTrigger className="h-12">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Yes">Yes</SelectItem>
                        <SelectItem value="No">No</SelectItem>
                        <SelectItem value="Doesn't matter">Doesn't matter</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Max Class Size */}
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Max Class Size</Label>
                    <Input
                      type="number"
                      placeholder="Maximum students per class"
                      value={preferences.maxClassSize ?? ''}
                      onChange={(e) =>
                        updatePreference('maxClassSize', e.target.value ? Number(e.target.value) : null)
                      }
                      className="h-12"
                    />
                  </div>

                  {/* Course Duration */}
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Course Duration</Label>
                    <Input
                      placeholder="e.g., 8 weeks"
                      value={preferences.courseDuration}
                      onChange={(e) => updatePreference('courseDuration', e.target.value)}
                      className="h-12"
                    />
                  </div>

                  {/* Toggle options */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium">Filter out self-paced courses</Label>
                      <Switch
                        checked={preferences.filterSelfPaced}
                        onCheckedChange={(checked) => updatePreference('filterSelfPaced', checked)}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium">Only money-back guarantee courses</Label>
                      <Switch
                        checked={preferences.onlyMoneyBack}
                        onCheckedChange={(checked) => updatePreference('onlyMoneyBack', checked)}
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit Button */}
            <Button
              type="submit"
              variant="hero"
              size="xl"
              className="w-full group"
            >
              <Sparkles className="w-5 h-5" />
              Find My Top Courses
            </Button>
          </motion.form>
        </motion.div>
      </div>
    </section>
  );
};
