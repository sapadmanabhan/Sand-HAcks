import { motion } from 'framer-motion';
import { Course } from '@/types/course';
import { 
  Clock, 
  Users, 
  Shield, 
  TrendingUp, 
  DollarSign,
  Star,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface CourseCardProps {
  course: Course;
  rank: 1 | 2 | 3;
  onClick: () => void;
}

const credibilityColors = {
  Low: 'bg-destructive/10 text-destructive border-destructive/20',
  Medium: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
  High: 'bg-accent/10 text-accent border-accent/20',
};

const guaranteeColors = {
  Full: 'bg-accent/10 text-accent',
  Partial: 'bg-amber-500/10 text-amber-600',
  None: 'bg-muted text-muted-foreground',
};

export const CourseCard = ({ course, rank, onClick }: CourseCardProps) => {
  const isMain = rank === 1;
  const isSecondary = rank === 2;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: (rank - 1) * 0.15 }}
      onClick={onClick}
      className={`
        relative cursor-pointer rounded-2xl border transition-all duration-300
        ${isMain 
          ? 'bg-card border-primary/30 shadow-card hover:shadow-card-hover p-6 sm:p-8' 
          : isSecondary
            ? 'bg-card/90 border-border shadow-sm hover:shadow-card p-5 sm:p-6'
            : 'bg-card/60 border-border/50 shadow-sm hover:shadow-md p-3 sm:p-4'
        }
        hover:border-primary/50
      `}
    >
      {/* Rank Badge */}
      {isMain && (
        <div className="absolute -top-3 left-6">
          <div className="gradient-hero px-4 py-1.5 rounded-full flex items-center gap-1.5">
            <Star className="w-4 h-4 text-primary-foreground" fill="currentColor" />
            <span className="text-sm font-semibold text-primary-foreground">Top Pick</span>
          </div>
        </div>
      )}

      {!isMain && (
        <div className="absolute -top-2.5 left-4">
          <div className="bg-secondary px-3 py-1 rounded-full">
            <span className="text-xs font-medium text-secondary-foreground">#{rank}</span>
          </div>
        </div>
      )}

      {/* Content */}
      <div className={`${isMain ? 'mt-4' : isSecondary ? 'mt-3' : 'mt-1'}`}>
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h3 className={`font-display font-bold ${isMain ? 'text-xl sm:text-2xl' : isSecondary ? 'text-lg sm:text-xl' : 'text-base'}`}>
              {course.name}
            </h3>
            <p className={`text-muted-foreground mt-1 ${isMain || isSecondary ? 'text-sm' : 'text-xs'}`}>{course.provider}</p>
          </div>
          {(isMain || isSecondary) && (
            <Badge 
              variant="outline" 
              className={`shrink-0 ${credibilityColors[course.credibility]} ${isSecondary ? 'text-xs' : ''}`}
            >
              {course.credibility} Credibility
            </Badge>
          )}
        </div>

        {/* Stats Grid */}
        <div className={`grid gap-2 sm:gap-3 mb-3 sm:mb-4 ${isMain ? 'sm:grid-cols-2 lg:grid-cols-4' : isSecondary ? 'grid-cols-2' : 'grid-cols-2'}`}>
          <div className={`flex items-center gap-2 ${isMain || isSecondary ? 'text-sm' : 'text-xs'}`}>
            <DollarSign className={`${isMain || isSecondary ? 'w-4 h-4' : 'w-3 h-3'} text-primary`} />
            <span className="font-semibold">${course.cost.toLocaleString()}</span>
          </div>
          <div className={`flex items-center gap-2 ${isMain || isSecondary ? 'text-sm' : 'text-xs'}`}>
            <Clock className={`${isMain || isSecondary ? 'w-4 h-4' : 'w-3 h-3'} text-primary`} />
            <span>{course.totalHours} hours</span>
          </div>
          <div className={`flex items-center gap-2 ${isMain || isSecondary ? 'text-sm' : 'text-xs'}`}>
            <Users className={`${isMain || isSecondary ? 'w-4 h-4' : 'w-3 h-3'} text-primary`} />
            <span>{course.classSize}</span>
          </div>
          <div className={`flex items-center gap-2 ${isMain || isSecondary ? 'text-sm' : 'text-xs'}`}>
            <TrendingUp className={`${isMain || isSecondary ? 'w-4 h-4' : 'w-3 h-3'} text-primary`} />
            <span>{course.successRate}% success</span>
          </div>
        </div>

        {/* Tags */}
        <div className={`flex flex-wrap gap-2 ${isMain || isSecondary ? 'mb-4' : 'mb-3'}`}>
          <Badge variant="secondary" className={isMain ? '' : isSecondary ? 'text-xs' : 'text-xs py-0'}>{course.format}</Badge>
          {(isMain || isSecondary) && <Badge variant="secondary" className={isSecondary ? 'text-xs' : ''}>{course.duration}</Badge>}
          <Badge className={`${guaranteeColors[course.guarantee]} ${isMain ? '' : 'text-xs'}`}>
            <Shield className={`${isMain ? 'w-3 h-3' : 'w-2.5 h-2.5'} mr-1`} />
            {course.guarantee} Guarantee
          </Badge>
        </div>

        {/* Improvement Promise */}
        {isMain && (
          <div className="bg-primary/5 rounded-xl p-4 mb-4">
            <p className="text-sm font-medium text-primary">{course.improvementPromise}</p>
          </div>
        )}

        {/* Features (main card only) */}
        {isMain && (
          <div className="mb-4">
            <h4 className="text-sm font-semibold mb-2">Key Features</h4>
            <ul className="grid sm:grid-cols-2 gap-2">
              {course.features.slice(0, 4).map((feature, idx) => (
                <li key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* CTA */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            ${course.costPerHour.toFixed(2)}/hour
          </span>
          <Button 
            variant={isMain ? 'default' : 'ghost'} 
            size="sm"
            className="group"
            onClick={(e) => {
              e.stopPropagation();
              onClick();
            }}
          >
            {isMain ? 'View Details' : 'See Details'}
            <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
};
