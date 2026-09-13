import { useState, type FC } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Lottie from 'lottie-react';
import { message } from 'antd';
import { Brain, ChevronRight, Trophy, Target, RotateCcw, CheckCircle, XCircle, Lightbulb } from 'lucide-react';

import correctAnimation from '../../assets/lottie/correct.json';
import wrongAnimation from '../../assets/lottie/wrong.json';
import { masterService } from '../../services';
import { EmptyState } from '../common';

// ============================================================================
// Types
// ============================================================================

interface QuizQuestion {
  question: string;
  options: string[];
  answer: string;
  explanation?: string;
}

interface QuizProps {
  quizzes: QuizQuestion[];
  title: string;
}

type SelectedAnswers = Record<number, string>;

// ============================================================================
// Modern Quiz Component
// ============================================================================

const Quiz: FC<QuizProps> = ({ quizzes, title }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<SelectedAnswers>({});
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showAnimation, setShowAnimation] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showResults, setShowResults] = useState(false);


  // Get correct answer letter from options
  const getCorrectLetter = (quiz: QuizQuestion): string => {
    const answer = quiz.answer;
    // If answer is already a letter (A, B, C, D)
    if (['A', 'B', 'C', 'D'].includes(answer.toUpperCase())) {
      return answer.toUpperCase();
    }
    // If answer is the full option text, find the index
    const index = quiz.options.findIndex(opt => 
      opt.toLowerCase().includes(answer.toLowerCase()) || 
      answer.toLowerCase().includes(opt.toLowerCase().replace(/^[a-d]\)\s*/i, ''))
    );
    if (index !== -1) {
      return ['A', 'B', 'C', 'D'][index];
    }
    return 'A';
  };

  const handleAnswer = (optionIndex: number): void => {
    if (selectedAnswers[currentQuestion] !== undefined) return;

    const currentQuiz = quizzes[currentQuestion];
    const correctLetter = getCorrectLetter(currentQuiz);
    const selectedLetter = ['A', 'B', 'C', 'D'][optionIndex];
    const isAnswerCorrect = selectedLetter === correctLetter;
    
    setSelectedAnswers(prev => ({ ...prev, [currentQuestion]: selectedLetter }));
    setIsCorrect(isAnswerCorrect);
    setShowAnimation(true);

    setTimeout(() => {
      setShowAnimation(false);
      setShowExplanation(true);
    }, 1500);
  };

  const handleNext = (): void => {
    setShowExplanation(false);
    if (currentQuestion < quizzes.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      setShowResults(true);
    }
  };

  const handlePrevious = (): void => {
    setShowExplanation(false);
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const handleSubmitQuiz = async (): Promise<void> => {
    try {
      setIsSubmitting(true);
      
      const totalScore = quizzes.length;
      const obtainedScore = Object.entries(selectedAnswers).filter(
        ([index, answer]) => {
          const quiz = quizzes[Number(index)];
          return answer === getCorrectLetter(quiz);
        }
      ).length;

      await masterService.updateQuiz({
        title,
        totalScore,
        obtainedScore,
        date: new Date().toISOString().split('T')[0],
      });

      message.success(`Quiz submitted! Score: ${obtainedScore}/${totalScore}`);
      resetQuiz();
    } catch (error) {
      console.error('Error submitting quiz:', error);
      message.error('Failed to submit quiz.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setSelectedAnswers({});
    setIsCorrect(null);
    setShowAnimation(false);
    setShowExplanation(false);
    setShowResults(false);
  };

  // Empty state
  if (!quizzes || quizzes.length === 0) {
    return (
      <div className="h-full flex items-center justify-center">
        <EmptyState
          icon={<Brain size={48} className="text-neutral-500" />}
          title="No Quizzes Yet"
          description="Upload your content and click Assist AI to generate assessment quizzes."
        />
      </div>
    );
  }

  const currentQuiz = quizzes[currentQuestion];
  const selectedOption = selectedAnswers[currentQuestion];
  const correctLetter = getCorrectLetter(currentQuiz);
  const progress = ((currentQuestion + 1) / quizzes.length) * 100;
  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = Object.entries(selectedAnswers).filter(
    ([index, answer]) => answer === getCorrectLetter(quizzes[Number(index)])
  ).length;

  // Results view
  if (showResults) {
    const percentage = Math.round((correctCount / quizzes.length) * 100);
    const grade = percentage >= 90 ? 'A+' : percentage >= 80 ? 'A' : percentage >= 70 ? 'B' : percentage >= 60 ? 'C' : 'D';
    
    return (
      <div className="h-full flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-slate-800 rounded-2xl p-8 max-w-lg w-full border border-neutral-200 dark:border-slate-600 shadow-sm dark:shadow-none text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="w-24 h-24 bg-neutral-900 dark:bg-slate-600 rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <Trophy className="text-white" size={48} />
          </motion.div>
          
          <h2 className="text-3xl font-bold text-neutral-900 dark:text-slate-100 mb-2">Quiz Complete!</h2>
          <p className="text-neutral-600 dark:text-slate-400 mb-6">Here's your performance</p>
          
          <div className="relative w-32 h-32 mx-auto mb-6">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="8" fill="none" className="text-neutral-200 dark:text-slate-600" />
              <motion.circle
                cx="64" cy="64" r="56"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                strokeLinecap="round"
                className="text-neutral-900 dark:text-slate-300"
                initial={{ strokeDasharray: '0 352' }}
                animate={{ strokeDasharray: `${(percentage / 100) * 352} 352` }}
                transition={{ duration: 1, delay: 0.5 }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold text-neutral-900 dark:text-slate-100">{percentage}%</span>
              <span className="text-sm text-neutral-600 dark:text-slate-400">Grade: {grade}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-700 rounded-xl p-4">
              <div className="flex items-center justify-center gap-2 mb-1">
                <CheckCircle className="text-green-600 dark:text-green-400" size={20} />
                <span className="text-2xl font-bold text-green-700 dark:text-green-300">{correctCount}</span>
              </div>
              <div className="text-sm text-green-600 dark:text-green-400">Correct</div>
            </div>
            <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 rounded-xl p-4">
              <div className="flex items-center justify-center gap-2 mb-1">
                <XCircle className="text-red-600 dark:text-red-400" size={20} />
                <span className="text-2xl font-bold text-red-700 dark:text-red-300">{quizzes.length - correctCount}</span>
              </div>
              <div className="text-sm text-red-600 dark:text-red-400">Incorrect</div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={resetQuiz}
              className="flex-1 py-3 px-6 bg-neutral-100 dark:bg-slate-700 border border-neutral-200 dark:border-slate-600 text-neutral-900 dark:text-slate-100 font-semibold rounded-xl hover:bg-neutral-200 dark:hover:bg-slate-600 transition flex items-center justify-center gap-2"
            >
              <RotateCcw size={18} />
              Try Again
            </button>
            <button
              onClick={handleSubmitQuiz}
              disabled={isSubmitting}
              className="flex-1 py-3 px-6 bg-neutral-900 dark:bg-slate-600 text-white font-semibold rounded-xl hover:bg-neutral-800 dark:hover:bg-slate-500 transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save Score'}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // Quiz view
  return (
    <div className="h-full flex flex-col p-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="bg-neutral-900 dark:bg-slate-600 text-white px-4 py-2 rounded-xl flex items-center gap-2">
            <Brain size={18} />
            <span className="font-semibold">Quiz</span>
          </div>
          <div className="text-neutral-600 dark:text-slate-400 text-sm">
            Question {currentQuestion + 1} of {quizzes.length}
          </div>
        </div>
        
        <div className="flex items-center gap-2 bg-neutral-100 dark:bg-slate-700 border border-neutral-200 dark:border-slate-600 px-3 py-1.5 rounded-full">
          <Target className="text-neutral-600 dark:text-slate-300" size={16} />
          <span className="text-neutral-900 dark:text-slate-100 font-semibold">{correctCount}/{answeredCount}</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 bg-neutral-200 dark:bg-slate-700 rounded-full mb-8 overflow-hidden">
        <motion.div
          className="h-full bg-neutral-900 dark:bg-slate-500"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Question Card */}
      <motion.div
        key={currentQuestion}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="bg-white dark:bg-slate-800 rounded-2xl border border-neutral-200 dark:border-slate-600 p-6 mb-6 shadow-sm dark:shadow-none"
      >
        <h3 className="text-xl md:text-2xl font-bold text-neutral-900 dark:text-slate-100 mb-6 leading-relaxed">
          {currentQuiz.question}
        </h3>

        <div className="space-y-3">
          {currentQuiz.options.map((option, index) => {
            const letters = ['A', 'B', 'C', 'D'];
            const letter = letters[index];
            const isSelected = selectedOption === letter;
            const isCorrectAnswer = letter === correctLetter;
            const hasAnswered = selectedOption !== undefined;

            let optionClass = 'bg-neutral-50 dark:bg-slate-700 border-neutral-200 dark:border-slate-600 hover:bg-neutral-100 dark:hover:bg-slate-600 hover:border-neutral-300 dark:hover:border-slate-500 text-neutral-900 dark:text-slate-100';
            
            if (hasAnswered) {
              if (isCorrectAnswer) {
                optionClass = 'bg-green-50 dark:bg-green-900/30 border-green-300 dark:border-green-600 text-green-800 dark:text-green-200';
              } else if (isSelected) {
                optionClass = 'bg-red-50 dark:bg-red-900/30 border-red-300 dark:border-red-600 text-red-800 dark:text-red-200';
              } else {
                optionClass = 'bg-neutral-50 dark:bg-slate-700/50 border-neutral-200 dark:border-slate-600 opacity-60 text-neutral-600 dark:text-slate-400';
              }
            }

            return (
              <motion.button
                key={index}
                whileHover={!hasAnswered ? { scale: 1.01 } : {}}
                whileTap={!hasAnswered ? { scale: 0.99 } : {}}
                onClick={() => handleAnswer(index)}
                disabled={hasAnswered}
                className={`w-full p-4 rounded-xl border-2 text-left transition-all flex items-center gap-4 ${optionClass}`}
              >
                <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${
                  hasAnswered && isCorrectAnswer 
                    ? 'bg-green-600 dark:bg-green-500 text-white' 
                    : hasAnswered && isSelected 
                      ? 'bg-red-600 dark:bg-red-500 text-white'
                      : 'bg-neutral-200 dark:bg-slate-600 text-neutral-700 dark:text-slate-200'
                }`}>
                  {letter}
                </span>
                <span className="flex-1 font-medium">{option.replace(/^[A-D]\)\s*/i, '')}</span>
                {hasAnswered && isCorrectAnswer && <CheckCircle className="text-green-600 dark:text-green-400" size={20} />}
                {hasAnswered && isSelected && !isCorrectAnswer && <XCircle className="text-red-600 dark:text-red-400" size={20} />}
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence>
          {showExplanation && currentQuiz.explanation && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 p-4 bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 rounded-xl"
            >
              <div className="flex items-start gap-3">
                <Lightbulb className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" size={20} />
                <div>
                  <h4 className="text-neutral-900 dark:text-slate-100 font-semibold mb-1">Explanation</h4>
                  <p className="text-neutral-700 dark:text-slate-300 text-sm leading-relaxed">{currentQuiz.explanation}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Animation Overlay */}
      <AnimatePresence>
        {showAnimation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
          >
            <Lottie
              animationData={isCorrect ? correctAnimation : wrongAnimation}
              loop={false}
              autoplay
              style={{ width: 200, height: 200 }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex justify-between mt-auto">
        <button
          onClick={handlePrevious}
          disabled={currentQuestion === 0}
          className="px-6 py-3 rounded-xl bg-neutral-100 dark:bg-slate-700 border border-neutral-200 dark:border-slate-600 text-neutral-700 dark:text-slate-200 hover:bg-neutral-200 dark:hover:bg-slate-600 disabled:opacity-30 disabled:cursor-not-allowed transition font-medium"
        >
          Previous
        </button>

        <button
          onClick={handleNext}
          disabled={selectedOption === undefined}
          className="px-6 py-3 rounded-xl bg-neutral-900 dark:bg-slate-600 text-white font-semibold hover:bg-neutral-800 dark:hover:bg-slate-500 disabled:opacity-30 disabled:cursor-not-allowed transition flex items-center gap-2"
        >
          {currentQuestion === quizzes.length - 1 ? 'Finish' : 'Next'}
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
};

export default Quiz;
