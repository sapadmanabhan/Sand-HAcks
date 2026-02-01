import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { GraduationCap, Stethoscope, Scale, ArrowRight } from 'lucide-react';

interface ExamSelectorProps {
  onSelectExam: (exam: 'SAT' | 'MCAT' | 'LSAT') => void;
}

const exams = [
  {
    id: 'SAT' as const,
    name: 'SAT',
    description: 'College admissions standardized test',
    icon: GraduationCap,
    available: true,
  },
  {
    id: 'MCAT' as const,
    name: 'MCAT',
    description: 'Medical school admission test',
    icon: Stethoscope,
    available: true,
  },
  {
    id: 'LSAT' as const,
    name: 'LSAT',
    description: 'Law school admission test',
    icon: Scale,
    available: true,
  },
];

export const ExamSelector = ({ onSelectExam }: ExamSelectorProps) => {
  return (
    <section className="py-20 bg-secondary/30">
      <div className="container px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">
            Choose Your Exam
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Select the standardized test you're preparing for and we'll find the perfect course.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {exams.map((exam, index) => (
            <motion.div
              key={exam.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <button
                onClick={() => exam.available && onSelectExam(exam.id)}
                disabled={!exam.available}
                className={`
                  w-full p-8 rounded-2xl border-2 text-left transition-all duration-300
                  ${exam.available 
                    ? 'bg-card hover:border-primary hover:shadow-card-hover cursor-pointer group' 
                    : 'bg-muted/50 border-muted cursor-not-allowed opacity-60'
                  }
                  border-border
                `}
              >
                <div className={`
                  w-14 h-14 rounded-xl flex items-center justify-center mb-4
                  ${exam.available ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}
                `}>
                  <exam.icon className="w-7 h-7" />
                </div>
                
                <h3 className="font-display text-2xl font-bold mb-2">
                  {exam.name}
                </h3>
                
                <p className="text-muted-foreground text-sm mb-4">
                  {exam.description}
                </p>

                {exam.available ? (
                  <div className="flex items-center gap-2 text-primary font-medium text-sm group-hover:gap-3 transition-all">
                    Get Started
                    <ArrowRight className="w-4 h-4" />
                  </div>
                ) : (
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-muted text-muted-foreground text-xs font-medium">
                    Coming Soon
                  </span>
                )}
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
