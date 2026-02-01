import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

interface HeroProps {
  onStartMatching: () => void;
}

export const Hero = ({ onStartMatching }: HeroProps) => {
  return (
    <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
      {/* Soft pastel background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="blob-decoration blob-pink w-[400px] h-[400px] -top-32 -left-32" />
        <div className="blob-decoration blob-blue w-[500px] h-[500px] -bottom-40 -right-40" />
        <div className="blob-decoration blob-pink w-[200px] h-[200px] bottom-20 left-1/4 opacity-30" />
      </div>
      
      <div className="container relative z-10 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-4xl mx-auto"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-border shadow-sm mb-8"
          >
            <span className="text-sm font-medium text-accent">AI-Powered Test Prep Matching</span>
          </motion.div>

          {/* Brand Name with styled letters */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="brand-title text-foreground mb-4 flex items-baseline justify-center gap-0"
          >
            <span className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl">F</span>
            <span className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl">IT</span>
            <span className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl">M</span>
            <span className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl">Y</span>
            <span className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl">P</span>
            <span className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl">REP</span>
          </motion.h1>

          {/* Tagline */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="mb-10"
          >
            <span className="brand-tagline text-xl sm:text-2xl md:text-3xl">
              Ranked by Data. Chosen by You.
            </span>
          </motion.div>

          {/* Subheading */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-12"
          >
            Personalized SAT, MCAT, LSAT recommendations based on your needs, 
            budget, and learning style.
          </motion.p>

          {/* CTA Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <Button 
              size="xl"
              onClick={onStartMatching}
              className="group bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-lg hover:shadow-xl transition-all duration-300 rounded-full px-10"
            >
              Start Matching
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </Button>
          </motion.div>

          {/* Trust indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="mt-16 flex flex-wrap items-center justify-center gap-8 text-muted-foreground text-sm"
          >
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-accent" />
              <span>Compare 50+ courses</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary" />
              <span>Unbiased rankings</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-accent" />
              <span>100% free to use</span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};
