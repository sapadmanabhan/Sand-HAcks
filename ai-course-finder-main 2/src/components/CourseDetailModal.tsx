import { motion, AnimatePresence } from 'framer-motion';
import { Course } from '@/types/course';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  Clock, 
  Users, 
  Shield, 
  TrendingUp, 
  DollarSign,
  ExternalLink,
  CheckCircle2,
  Calendar,
  BookOpen,
  Award
} from 'lucide-react';

interface CourseDetailModalProps {
  course: Course | null;
  isOpen: boolean;
  onClose: () => void;
  topPick?: Course | null;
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

export const CourseDetailModal = ({ 
  course, 
  isOpen, 
  onClose, 
  topPick 
}: CourseDetailModalProps) => {
  if (!course) return null;

  const showCompare = topPick && topPick.id !== course.id;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <DialogTitle className="font-display text-2xl font-bold">
                {course.name}
              </DialogTitle>
              <p className="text-muted-foreground mt-1">{course.provider}</p>
            </div>
            <Badge 
              variant="outline" 
              className={`shrink-0 ${credibilityColors[course.credibility]}`}
            >
              {course.credibility} Credibility
            </Badge>
          </div>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Price and Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-secondary/50 rounded-xl p-4 text-center">
              <DollarSign className="w-5 h-5 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold">${course.cost.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">Total Cost</p>
            </div>
            <div className="bg-secondary/50 rounded-xl p-4 text-center">
              <Clock className="w-5 h-5 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold">{course.totalHours}</p>
              <p className="text-xs text-muted-foreground">Hours</p>
            </div>
            <div className="bg-secondary/50 rounded-xl p-4 text-center">
              <TrendingUp className="w-5 h-5 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold">{course.successRate}%</p>
              <p className="text-xs text-muted-foreground">Success Rate</p>
            </div>
            <div className="bg-secondary/50 rounded-xl p-4 text-center">
              <Award className="w-5 h-5 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold">${course.costPerHour.toFixed(0)}</p>
              <p className="text-xs text-muted-foreground">Per Hour</p>
            </div>
          </div>

          {/* Course Details */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <BookOpen className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Format</p>
                  <p className="font-medium">{course.format}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Duration</p>
                  <p className="font-medium">{course.duration}</p>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Class Size</p>
                  <p className="font-medium">{course.classSize}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Guarantee</p>
                  <Badge className={guaranteeColors[course.guarantee]}>
                    {course.guarantee} Money-Back
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          {/* Improvement Promise */}
          <div className="bg-primary/5 rounded-xl p-4 border border-primary/10">
            <p className="text-sm font-medium text-primary">{course.improvementPromise}</p>
          </div>

          {/* Features */}
          <div>
            <h4 className="font-semibold mb-3">Features Included</h4>
            <ul className="grid sm:grid-cols-2 gap-2">
              {course.features.map((feature, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Provider Info */}
          <div className="bg-secondary/30 rounded-xl p-4">
            <h4 className="font-semibold mb-2">About {course.provider}</h4>
            <p className="text-sm text-muted-foreground">{course.providerInfo}</p>
          </div>

          {/* Guarantee Conditions */}
          <div>
            <h4 className="font-semibold mb-2">Guarantee Conditions</h4>
            <p className="text-sm text-muted-foreground">{course.guaranteeConditions}</p>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-border">
            <Button 
              variant="hero" 
              className="flex-1"
              onClick={() => window.open(course.link, '_blank')}
            >
              <ExternalLink className="w-4 h-4" />
              Go to Provider
            </Button>
            {showCompare && (
              <Button variant="outline" className="flex-1">
                Compare to Top Pick
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
