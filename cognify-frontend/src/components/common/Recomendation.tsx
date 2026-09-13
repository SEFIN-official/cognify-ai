import type { FC } from 'react';
import { motion } from 'framer-motion';
import { Video, Globe, ExternalLink, Sparkles, BookOpen, Youtube, Search, ArrowRight } from 'lucide-react';
import EmptyState from './EmptyState';

// ============================================================================
// Types
// ============================================================================

interface VideoRecommendation {
  url: string;
  title: string;
  description?: string;
}

interface WebRecommendation {
  url: string;
  title: string;
  description?: string;
}

interface RecommendationProps {
  youtubeData?: VideoRecommendation[];
  webData?: WebRecommendation[];
  recommendations?: string;
}

// ============================================================================
// Styled HTML Content Component
// ============================================================================

const RecommendationContent: FC<{ html: string }> = ({ html }) => {
  return (
    <div 
      className="recommendation-content"
      dangerouslySetInnerHTML={{ __html: html }}
      style={{
        color: '#374151',
        fontSize: '0.95rem',
        lineHeight: '1.7',
      }}
    />
  );
};

// ============================================================================
// Main Component
// ============================================================================

const Recommendation: FC<RecommendationProps> = ({ 
  youtubeData = [], 
  webData = [],
  recommendations
}) => {
  const hasNoData = youtubeData.length === 0 && webData.length === 0 && !recommendations;

  if (hasNoData) {
    return (
      <div className="h-full flex items-center justify-center">
        <EmptyState
          icon={<Sparkles size={48} className="text-neutral-500" />}
          title="No Recommendations Yet"
          description="Upload your content and click Assist AI to get personalized study recommendations."
        />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Inline styles for HTML content */}
      <style>{`
        .recommendation-content {
          color: #374151;
        }
        .recommendation-content h4 {
          color: #111827;
          font-size: 1rem;
          font-weight: 600;
          margin-top: 1.75rem;
          margin-bottom: 1rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding-bottom: 0.5rem;
          border-bottom: 1px solid #e5e7eb;
        }
        .recommendation-content h4:first-child {
          margin-top: 0;
        }
        .recommendation-content ul, .recommendation-content ol {
          list-style: none;
          padding-left: 0;
          margin: 0.75rem 0;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .recommendation-content li {
          color: #4b5563;
          padding: 0.75rem 1rem;
          padding-left: 2rem;
          position: relative;
          font-size: 0.9rem;
          background: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 0.75rem;
          transition: all 0.2s ease;
        }
        .recommendation-content li:hover {
          background: #f3f4f6;
          border-color: #d1d5db;
          transform: translateX(4px);
        }
        .recommendation-content ul li::before {
          content: "→";
          color: #374151;
          font-weight: bold;
          position: absolute;
          left: 0.75rem;
        }
        .recommendation-content ol {
          counter-reset: item;
        }
        .recommendation-content ol li {
          counter-increment: item;
          padding-left: 2.5rem;
        }
        .recommendation-content ol li::before {
          content: counter(item);
          color: #fff;
          font-weight: 600;
          position: absolute;
          left: 0.75rem;
          top: 50%;
          transform: translateY(-50%);
          background: #111827;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.7rem;
        }
        .recommendation-content p {
          color: #6b7280;
          margin: 0.75rem 0;
          font-size: 0.9rem;
        }
        .recommendation-content code {
          background: #f3f4f6;
          color: #374151;
          padding: 0.25rem 0.6rem;
          border-radius: 6px;
          font-size: 0.8rem;
          font-family: 'Fira Code', 'JetBrains Mono', monospace;
          border: 1px solid #e5e7eb;
          margin: 0.1rem;
          display: inline-block;
        }
        .recommendation-content strong {
          color: #111827;
          font-weight: 600;
        }
        .recommendations-content {
          background: #f9fafb;
          border-radius: 1rem;
          padding: 1.25rem;
        }

        /* Dark mode: high contrast */
        .dark .recommendation-content {
          color: #e2e8f0;
        }
        .dark .recommendation-content h4 {
          color: #f1f5f9;
          border-bottom-color: #475569;
        }
        .dark .recommendation-content li {
          color: #cbd5e1;
          background: #334155;
          border-color: #475569;
        }
        .dark .recommendation-content li:hover {
          background: #475569;
          border-color: #64748b;
        }
        .dark .recommendation-content ul li::before {
          color: #94a3b8;
        }
        .dark .recommendation-content ol li::before {
          background: #64748b;
          color: #fff;
        }
        .dark .recommendation-content p {
          color: #cbd5e1;
        }
        .dark .recommendation-content code {
          background: #475569;
          color: #e2e8f0;
          border-color: #64748b;
        }
        .dark .recommendation-content strong {
          color: #f8fafc;
        }
        .dark .recommendations-content {
          background: #1e293b;
        }
      `}</style>

      {/* AI Study Recommendations */}
      {recommendations && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-800 border border-neutral-200 dark:border-slate-600 rounded-2xl p-6 shadow-sm dark:shadow-none"
        >
          <h3 className="text-xl font-bold text-neutral-900 dark:text-slate-100 flex items-center gap-2 mb-4">
            <Sparkles size={22} className="text-neutral-600 dark:text-slate-400" />
            Study Recommendations
          </h3>
          <RecommendationContent html={recommendations} />
        </motion.section>
      )}

      {/* YouTube Resources */}
      {youtubeData.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-slate-800 border border-neutral-200 dark:border-slate-600 rounded-2xl p-6 shadow-sm dark:shadow-none"
        >
          <h3 className="text-xl font-bold text-neutral-900 dark:text-slate-100 flex items-center gap-2 mb-4">
            <Youtube size={22} className="text-red-600 dark:text-red-400" />
            Video Resources
          </h3>
          <div className="grid gap-3">
            {youtubeData.map((video, index) => (
              <motion.a
                key={`youtube-${index}`}
                href={video.url}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.01, x: 4 }}
                whileTap={{ scale: 0.99 }}
                className="flex items-center gap-4 p-4 bg-neutral-50 dark:bg-slate-700/50 border border-neutral-200 dark:border-slate-600 rounded-xl hover:bg-neutral-100 dark:hover:bg-slate-700 hover:border-neutral-300 dark:hover:border-slate-500 transition-all group"
              >
                <div className="w-12 h-12 bg-red-50 dark:bg-red-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Video className="text-red-600 dark:text-red-400" size={22} />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-neutral-900 dark:text-slate-100 font-medium block">{video.title}</span>
                  {video.description && (
                    <span className="text-neutral-600 dark:text-slate-400 text-sm">{video.description}</span>
                  )}
                </div>
                <ArrowRight className="text-neutral-500 group-hover:text-neutral-900 transition-colors flex-shrink-0" size={18} />
              </motion.a>
            ))}
          </div>
        </motion.section>
      )}

      {/* Website Resources */}
      {webData.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-slate-800 border border-neutral-200 dark:border-slate-600 rounded-2xl p-6 shadow-sm dark:shadow-none"
        >
          <h3 className="text-xl font-bold text-neutral-900 dark:text-slate-100 flex items-center gap-2 mb-4">
            <Globe size={22} className="text-neutral-600 dark:text-slate-400" />
            Learning Resources
          </h3>
          <div className="grid gap-3">
            {webData.map((site, index) => {
              const getIcon = () => {
                if (site.url.includes('wikipedia')) return <BookOpen className="text-blue-600" size={22} />;
                if (site.url.includes('khan')) return <BookOpen className="text-green-600" size={22} />;
                if (site.url.includes('coursera')) return <BookOpen className="text-blue-600" size={22} />;
                if (site.url.includes('stackoverflow')) return <Search className="text-orange-600" size={22} />;
                if (site.url.includes('medium')) return <BookOpen className="text-neutral-600" size={22} />;
                if (site.url.includes('scholar.google')) return <Search className="text-neutral-600" size={22} />;
                if (site.url.includes('developer.mozilla')) return <Globe className="text-orange-600" size={22} />;
                return <Search className="text-blue-600" size={22} />;
              };
              
              return (
                <motion.a
                  key={`web-${index}`}
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.01, x: 4 }}
                  whileTap={{ scale: 0.99 }}
                  className="flex items-center gap-4 p-4 bg-neutral-50 dark:bg-slate-700/50 border border-neutral-200 dark:border-slate-600 rounded-xl hover:bg-neutral-100 dark:hover:bg-slate-700 hover:border-neutral-300 dark:hover:border-slate-500 transition-all group"
                >
                  <div className="w-12 h-12 bg-neutral-200 dark:bg-slate-600 rounded-xl flex items-center justify-center flex-shrink-0">
                    {getIcon()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-neutral-900 dark:text-slate-100 font-medium block">{site.title}</span>
                    {site.description && (
                      <span className="text-neutral-600 dark:text-slate-400 text-sm">{site.description}</span>
                    )}
                  </div>
                  <ExternalLink className="text-neutral-500 dark:text-slate-400 group-hover:text-neutral-900 dark:group-hover:text-slate-100 transition-colors flex-shrink-0" size={18} />
                </motion.a>
              );
            })}
          </div>
        </motion.section>
      )}

      {/* Quick Actions */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white dark:bg-slate-800 border border-neutral-200 dark:border-slate-600 rounded-2xl p-6 shadow-sm dark:shadow-none"
      >
        <h3 className="text-xl font-bold text-neutral-900 dark:text-slate-100 flex items-center gap-2 mb-3">
          <BookOpen size={22} className="text-neutral-600 dark:text-slate-400" />
          Continue Learning
        </h3>
        <p className="text-neutral-600 dark:text-slate-400 mb-4 text-sm">
          Ready to test your knowledge? Try these interactive features:
        </p>
        <div className="flex flex-wrap gap-3">
          <div className="px-4 py-2.5 bg-neutral-100 dark:bg-slate-700 border border-neutral-200 dark:border-slate-600 rounded-xl text-neutral-700 dark:text-slate-200 text-sm font-medium cursor-pointer hover:bg-neutral-200 dark:hover:bg-slate-600 transition-colors">
            📚 Review Key Terms
          </div>
          <div className="px-4 py-2.5 bg-neutral-100 border border-neutral-200 rounded-xl text-neutral-700 text-sm font-medium cursor-pointer hover:bg-neutral-200 transition-colors">
            🧠 Take the Quiz
          </div>
          <div className="px-4 py-2.5 bg-neutral-100 dark:bg-slate-700 border border-neutral-200 dark:border-slate-600 rounded-xl text-neutral-700 dark:text-slate-200 text-sm font-medium cursor-pointer hover:bg-neutral-200 dark:hover:bg-slate-600 transition-colors">
            💬 Ask AI Tutor
          </div>
        </div>
      </motion.section>
    </div>
  );
};

export default Recommendation;
