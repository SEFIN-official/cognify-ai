import { FC } from 'react';
import { motion } from 'framer-motion';

// ============================================================================
// Types
// ============================================================================

interface AIProcessingAnimationProps {
  /** Whether the animation is active */
  isProcessing: boolean;
  /** Optional message to display */
  message?: string;
  /** Stage of processing */
  stage?: 'started' | 'parsing_documents' | 'extracting_text' | 'generating_notes' | 
          'creating_flashcards' | 'creating_quizzes' | 'finalizing' | 'analyzing' | 'generating';
  /** Progress percentage (0-100) */
  progress?: number;
}

// ============================================================================
// Component
// ============================================================================

/**
 * Professional AI processing animation with neural network visual.
 */
const AIProcessingAnimation: FC<AIProcessingAnimationProps> = ({
  isProcessing,
  message,
  stage = 'started',
  progress
}) => {
  if (!isProcessing) return null;

  // Map stages to display info
  const stageInfo: Record<string, { text: string; defaultProgress: number }> = {
    started: { text: "Initializing...", defaultProgress: 5 },
    parsing_documents: { text: "Reading your documents...", defaultProgress: 15 },
    extracting_text: { text: "Extracting content...", defaultProgress: 25 },
    generating_notes: { text: "Writing research notes...", defaultProgress: 50 },
    creating_flashcards: { text: "Creating flashcards...", defaultProgress: 75 },
    creating_quizzes: { text: "Generating quizzes...", defaultProgress: 85 },
    creating_recommendations: { text: "Adding recommendations...", defaultProgress: 90 },
    finalizing: { text: "Finalizing your content...", defaultProgress: 95 },
    completed: { text: "Done!", defaultProgress: 100 },
    // Legacy stages for compatibility
    analyzing: { text: "Analyzing content structure...", defaultProgress: 30 },
    generating: { text: "Generating research notes...", defaultProgress: 60 },
  };

  const currentStage = stageInfo[stage] || stageInfo.started;
  const displayProgress = progress ?? currentStage.defaultProgress;
  const displayMessage = message || "AI is processing your content...";
  const displayStageText = currentStage.text;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-[#f5f2ec]/95 backdrop-blur-xl z-50 flex items-center justify-center"
    >
      <div className="text-center max-w-lg px-8">
        {/* Neural Network Animation */}
        <div className="relative w-48 h-48 mx-auto mb-8">
          {/* Outer ring */}
          <motion.div
            className="absolute inset-0 rounded-full border-2 border-neutral-300"
            animate={{ scale: [1, 1.1, 1], opacity: [0.4, 0.7, 0.4] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />
          
          {/* Middle ring */}
          <motion.div
            className="absolute inset-4 rounded-full border-2 border-neutral-400"
            animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.8, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
          />
          
          {/* Inner ring */}
          <motion.div
            className="absolute inset-8 rounded-full border-2 border-neutral-500"
            animate={{ scale: [1, 1.2, 1], opacity: [0.6, 0.9, 0.6] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
          />
          
          {/* Core */}
          <motion.div
            className="absolute inset-12 rounded-full bg-neutral-900"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
          >
            {/* AI Icon */}
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.svg
                className="w-12 h-12 text-white"
                fill="none"
                viewBox="0 0 24 24"
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              >
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="1.5"
                  d="M12 4v1m6.364.636l-.707.707M20 12h-1M17.657 17.657l-.707-.707M12 20v-1m-4.95-.05l-.707.707M4 12H3m3.343-5.657l-.707-.707"
                />
                <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
              </motion.svg>
            </div>
          </motion.div>
          
          {/* Floating particles */}
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-neutral-400 rounded-full"
              style={{
                left: '50%',
                top: '50%',
              }}
              animate={{
                x: [0, Math.cos(i * 45 * Math.PI / 180) * 80, 0],
                y: [0, Math.sin(i * 45 * Math.PI / 180) * 80, 0],
                opacity: [0, 0.8, 0],
                scale: [0.5, 1, 0.5]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 0.2,
                ease: "easeInOut"
              }}
            />
          ))}
        </div>

        {/* Status Text */}
        <motion.h2
          className="text-2xl font-bold text-neutral-900 mb-2"
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          {displayMessage}
        </motion.h2>
        
        <p className="text-neutral-600 mb-4">{displayStageText}</p>
        
        {/* Progress percentage */}
        <div className="text-neutral-900 text-xl font-mono mb-4">{displayProgress}%</div>

        {/* Progress Bar */}
        <div className="w-full h-3 bg-neutral-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-neutral-900"
            initial={{ width: 0 }}
            animate={{ width: `${displayProgress}%` }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          />
        </div>

        {/* Stage indicators */}
        <div className="flex justify-between mt-4 text-xs text-neutral-500">
          <span className={displayProgress <= 30 ? 'text-neutral-900 font-medium' : ''}>📄 Parse</span>
          <span className={displayProgress > 30 && displayProgress <= 70 ? 'text-neutral-900 font-medium' : ''}>✨ Generate</span>
          <span className={displayProgress > 70 && displayProgress <= 90 ? 'text-neutral-900 font-medium' : ''}>🎴 Create</span>
          <span className={displayProgress > 90 ? 'text-neutral-900 font-medium' : ''}>✓ Done</span>
        </div>
      </div>
    </motion.div>
  );
};

export default AIProcessingAnimation;
