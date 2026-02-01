import { motion } from 'framer-motion';
import { Sparkles, Brain, BarChart3, Users } from 'lucide-react';

interface LoadingScreenProps {
  exam: 'SAT' | 'MCAT' | 'LSAT';
}

export const LoadingScreen = ({ exam }: LoadingScreenProps) => {
  const agents = [
    { icon: BarChart3, name: 'Budget & Value Agent', status: 'Analyzing cost-effectiveness...' },
    { icon: Brain, name: 'Time & Schedule Agent', status: 'Evaluating time commitments...' },
    { icon: Users, name: 'Learning Format Agent', status: 'Matching learning styles...' },
  ];

  return (
    <section className="min-h-screen flex items-center justify-center py-20">
      <div className="container px-4 max-w-xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          {/* Main Icon */}
          <motion.div
            animate={{ 
              rotate: 360,
            }}
            transition={{ 
              duration: 3, 
              repeat: Infinity, 
              ease: 'linear' 
            }}
            className="w-20 h-20 mx-auto mb-8 rounded-full gradient-hero flex items-center justify-center"
          >
            <Sparkles className="w-10 h-10 text-primary-foreground" />
          </motion.div>

          {/* Title */}
          <h1 className="font-display text-3xl sm:text-4xl font-bold mb-4">
            AI Agents Working
          </h1>
          <p className="text-muted-foreground mb-10">
            3 specialized AI agents are analyzing {exam} courses based on your preferences...
          </p>

          {/* Agent Cards */}
          <div className="space-y-4">
            {agents.map((agent, index) => (
              <motion.div
                key={agent.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: index * 0.2 }}
                className="flex items-center gap-4 p-4 bg-card rounded-xl border border-border"
              >
                <motion.div
                  animate={{ 
                    scale: [1, 1.1, 1],
                    opacity: [0.7, 1, 0.7],
                  }}
                  transition={{ 
                    duration: 1.5, 
                    repeat: Infinity, 
                    delay: index * 0.3 
                  }}
                  className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0"
                >
                  <agent.icon className="w-6 h-6 text-primary" />
                </motion.div>
                <div className="text-left">
                  <h3 className="font-semibold">{agent.name}</h3>
                  <p className="text-sm text-muted-foreground">{agent.status}</p>
                </div>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="ml-auto"
                >
                  <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full" />
                </motion.div>
              </motion.div>
            ))}
          </div>

          {/* Progress Bar */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-10"
          >
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 8, ease: 'easeInOut' }}
                className="h-full gradient-hero"
              />
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              This may take up to 10 seconds...
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};
