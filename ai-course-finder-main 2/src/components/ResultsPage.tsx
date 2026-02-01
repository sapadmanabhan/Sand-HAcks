import { useState } from 'react';
import { motion } from 'framer-motion';
import { Course, UserPreferences } from '@/types/course';
import { CourseCard } from './CourseCard';
import { CourseDetailModal } from './CourseDetailModal';
import { Button } from '@/components/ui/button';
import { ArrowLeft, RefreshCw, ChevronDown, DollarSign, Clock, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface ResultsPageProps {
  courses: Course[];
  preferences: UserPreferences;
  onBack: () => void;
  onReset: () => void;
}

export const ResultsPage = ({ courses, preferences, onBack, onReset }: ResultsPageProps) => {
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showMore, setShowMore] = useState(false);

  const handleCourseClick = (course: Course) => {
    setSelectedCourse(course);
    setIsModalOpen(true);
  };

  const topThree = courses.slice(0, 3);
  const mainPick = topThree[0];
  const secondaryPick = topThree[1];
  const thirdPick = topThree[2];
  const additionalCourses = courses.slice(3, 10); // Show up to 7 more

  return (
    <section className="py-12 min-h-screen">
      <div className="container px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10"
        >
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to preferences</span>
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold mb-2">
                Your Top Recommendations
              </h1>
              <p className="text-muted-foreground">
                Based on your preferences for {preferences.exam} prep
              </p>
            </div>
            <Button variant="outline" onClick={onReset} className="shrink-0">
              <RefreshCw className="w-4 h-4" />
              Start Over
            </Button>
          </div>
        </motion.div>

        {/* Podium Layout - Winner's Podium Style */}
        <div className="flex flex-col lg:flex-row items-end justify-center gap-4 lg:gap-8 mb-12">
          {/* 3rd Place - Left, Smallest */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="w-full lg:w-[240px] order-2 lg:order-1 lg:pb-20"
          >
            {thirdPick && (
              <CourseCard
                course={thirdPick}
                rank={3}
                onClick={() => handleCourseClick(thirdPick)}
              />
            )}
          </motion.div>

          {/* 1st Place - Center, Largest */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="w-full lg:w-[460px] order-1 lg:order-2"
          >
            {mainPick && (
              <CourseCard
                course={mainPick}
                rank={1}
                onClick={() => handleCourseClick(mainPick)}
              />
            )}
          </motion.div>

          {/* 2nd Place - Right, Bigger than 3rd */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="w-full lg:w-[360px] order-3 lg:pb-20"
          >
            {secondaryPick && (
              <CourseCard
                course={secondaryPick}
                rank={2}
                onClick={() => handleCourseClick(secondaryPick)}
              />
            )}
          </motion.div>
        </div>

        {/* See More Section - Long Rectangle Cards */}
        {additionalCourses.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="mt-8"
          >
            {!showMore ? (
              <div className="flex justify-center">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => setShowMore(true)}
                  className="gap-2"
                >
                  <span>See {additionalCourses.length} More Options</span>
                  <ChevronDown className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div>
                <h2 className="font-display text-xl font-semibold mb-6 text-center">More Options</h2>
                <div className="flex flex-col gap-3 max-w-4xl mx-auto">
                  {additionalCourses.map((course, idx) => (
                    <motion.div
                      key={course.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: idx * 0.05 }}
                      onClick={() => handleCourseClick(course)}
                      className="flex items-center justify-between p-4 bg-card/60 rounded-xl border border-border/50 cursor-pointer hover:border-primary/30 hover:shadow-sm transition-all"
                    >
                      {/* Left side - Rank and Name */}
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                          <span className="text-sm font-semibold text-muted-foreground">#{idx + 4}</span>
                        </div>
                        <div>
                          <h3 className="font-semibold">{course.name}</h3>
                          <p className="text-sm text-muted-foreground">{course.provider}</p>
                        </div>
                      </div>

                      {/* Middle - Key Stats */}
                      <div className="hidden sm:flex items-center gap-6">
                        <div className="flex items-center gap-1.5 text-sm">
                          <DollarSign className="w-4 h-4 text-primary" />
                          <span className="font-medium">${course.cost.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                          <Clock className="w-4 h-4" />
                          <span>{course.totalHours}h</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                          <Users className="w-4 h-4" />
                          <span>{course.classSize}</span>
                        </div>
                      </div>

                      {/* Right side - Format and Arrow */}
                      <div className="flex items-center gap-3">
                        <Badge variant="secondary" className="hidden md:inline-flex">
                          {course.format}
                        </Badge>
                        <div className="text-muted-foreground">
                          <ChevronDown className="w-4 h-4 -rotate-90" />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Detail Modal */}
      <CourseDetailModal
        course={selectedCourse}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        topPick={mainPick}
      />
    </section>
  );
};
