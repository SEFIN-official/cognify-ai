import { useState, useEffect, type FC, useMemo } from 'react';
import { motion } from 'framer-motion';
import { FiX, FiCalendar, FiAward, FiFileText, FiActivity } from 'react-icons/fi';
import CalendarHeatmap from 'react-calendar-heatmap';
import ReactTooltip from 'react-tooltip';
import { message } from 'antd';
import 'react-calendar-heatmap/dist/styles.css';
import './heat.css';

import { useAppSelector } from '../../hooks';
import { masterService } from '../../services';
import type { HeatMapEntry, QuizEntry } from '../../types';

// ============================================================================
// Types
// ============================================================================

interface ProfilePopupProps {
  onClose: () => void;
}

interface HeatmapValue {
  date: Date;
  count: number;
}

// ============================================================================
// Helpers
// ============================================================================

const getColorClass = (value: HeatmapValue | null): string => {
  if (!value) return 'color-empty';
  if (value.count < 2) return 'color-scale-1';
  if (value.count < 4) return 'color-scale-2';
  if (value.count < 6) return 'color-scale-3';
  if (value.count < 8) return 'color-scale-4';
  return 'color-scale-5';
};

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric' 
  });
};

// ============================================================================
// Component
// ============================================================================

const ProfilePopup: FC<ProfilePopupProps> = ({ onClose }) => {
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [quizData, setQuizData] = useState<QuizEntry[]>([]);
  const [heatmapData, setHeatmapData] = useState<HeatMapEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const user = useAppSelector((state) => state.persisted.user.user);

  // Fetch data on mount
  useEffect(() => {
    const fetchData = async (): Promise<void> => {
      try {
        setLoading(true);
        const response = await masterService.getHeatMapAndQuiz();
        setQuizData(response.quiz || []);
        setHeatmapData(response.heatMap || []);
      } catch (error) {
        message.error('Failed to fetch profile data');
        console.error('Error fetching profile data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user?._id) {
      fetchData();
    }
  }, [user?._id]);

  // Rebuild tooltip on data change
  useEffect(() => {
    ReactTooltip.rebuild();
  }, [heatmapData, selectedYear]);

  // Computed stats
  const stats = useMemo(() => {
    const totalDocs = heatmapData.reduce((sum, entry) => sum + entry.value, 0);
    const totalQuizzes = quizData.length;
    const avgScore = totalQuizzes > 0
      ? Math.round((quizData.reduce((sum, q) => sum + (q.obtainedScore / q.totalScore) * 100, 0)) / totalQuizzes)
      : 0;
    
    const lastActivity = heatmapData.length > 0
      ? [...heatmapData].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]?.date
      : null;

    return { totalDocs, totalQuizzes, avgScore, lastActivity };
  }, [heatmapData, quizData]);

  // Get unique years
  const uniqueYears = useMemo(() => {
    const years = [...new Set(heatmapData.map((d) => new Date(d.date).getFullYear()))];
    if (years.length === 0) years.push(new Date().getFullYear());
    return years.sort((a, b) => b - a);
  }, [heatmapData]);

  // Filter heatmap by year
  const filteredHeatmapData: HeatmapValue[] = useMemo(() => {
    return heatmapData
      .filter((d) => new Date(d.date).getFullYear() === selectedYear)
      .map(({ date, value }) => ({ date: new Date(date), count: value }));
  }, [heatmapData, selectedYear]);

  // Get user initials
  const initials = user?.name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'U';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

        {/* Modal */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-neutral-200 shadow-xl"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 rounded-full transition-all z-10"
          >
            <FiX size={20} />
          </button>

          <div className="relative p-8">
            {/* Profile Header */}
            <div className="flex flex-col items-center mb-8">
              {/* Avatar */}
              <div className="relative mb-4">
                <div className="w-24 h-24 rounded-full bg-neutral-900 p-[3px]">
                  {user?.picture ? (
                    <img
                      src={user.picture}
                      alt={user.name}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full rounded-full bg-neutral-800 flex items-center justify-center text-2xl font-bold text-white">
                      {initials}
                    </div>
                  )}
                </div>
              </div>

              {/* Name & Email */}
              <h2 className="text-2xl font-bold text-neutral-900">
                {user?.name || 'User'}
              </h2>
              <p className="text-neutral-600 text-sm mt-1">{user?.email}</p>

              {/* Member since */}
              {user?.createdAt && (
                <div className="mt-3 flex items-center gap-2 px-3 py-1.5 bg-neutral-100 rounded-full border border-neutral-200">
                  <FiCalendar className="text-neutral-600 text-xs" />
                  <span className="text-xs text-neutral-600">
                    Member since {formatDate(user.createdAt)}
                  </span>
                </div>
              )}
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
              <StatCard
                icon={<FiFileText />}
                label="Documents"
                value={stats.totalDocs}
                color="from-blue-500 to-cyan-500"
                loading={loading}
              />
              <StatCard
                icon={<FiAward />}
                label="Quizzes"
                value={stats.totalQuizzes}
                color="from-purple-500 to-pink-500"
                loading={loading}
              />
              <StatCard
                icon={<FiActivity />}
                label="Avg Score"
                value={`${stats.avgScore}%`}
                color="from-green-500 to-emerald-500"
                loading={loading}
              />
              <StatCard
                icon={<FiCalendar />}
                label="Last Active"
                value={stats.lastActivity ? formatDate(stats.lastActivity) : 'N/A'}
                color="from-orange-500 to-amber-500"
                loading={loading}
                small
              />
            </div>

            {/* Quiz Scores */}
            {quizData.length > 0 && (
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center gap-2">
                  <FiAward className="text-neutral-600" />
                  Quiz Performance
                </h3>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                  {quizData.slice(0, 5).map((quiz, idx) => (
                    <QuizScoreRow key={`${quiz.name}-${idx}`} quiz={quiz} />
                  ))}
                </div>
              </div>
            )}

            {/* Heatmap */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-neutral-900 flex items-center gap-2">
                  <FiActivity className="text-neutral-600" />
                  Activity Heatmap
                </h3>
                <div className="flex gap-1">
                  {uniqueYears.map((year) => (
                    <button
                      key={year}
                      onClick={() => setSelectedYear(year)}
                      className={`px-3 py-1 text-xs rounded-full transition-all ${
                        selectedYear === year
                          ? 'bg-neutral-900 text-white'
                          : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                      }`}
                    >
                      {year}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-neutral-50 rounded-xl p-4 border border-neutral-200">
                {loading ? (
                  <div className="h-32 flex items-center justify-center text-neutral-500">
                    Loading...
                  </div>
                ) : filteredHeatmapData.length > 0 ? (
                  <>
                    <CalendarHeatmap
                      startDate={new Date(selectedYear, 0, 1)}
                      endDate={new Date(selectedYear, 11, 31)}
                      values={filteredHeatmapData}
                      classForValue={(value) => getColorClass(value as HeatmapValue | null)}
                      showWeekdayLabels={false}
                      tooltipDataAttrs={(value) => {
                        const heatmapValue = value as HeatmapValue | null;
                        if (!heatmapValue?.date) return { 'data-tip': '' };
                        return {
                          'data-tip': `${heatmapValue.date.toDateString()}: ${heatmapValue.count} documents`,
                        };
                      }}
                    />
                    <ReactTooltip effect="solid" />
                    
                    {/* Legend */}
                    <div className="flex items-center justify-end gap-2 mt-3">
                      <span className="text-xs text-neutral-500">Less</span>
                      <div className="flex gap-1">
                        {['color-empty', 'color-scale-1', 'color-scale-2', 'color-scale-3', 'color-scale-4', 'color-scale-5'].map((cls) => (
                          <div key={cls} className={`w-3 h-3 rounded-sm ${cls}`} />
                        ))}
                      </div>
                      <span className="text-xs text-neutral-500">More</span>
                    </div>
                  </>
                ) : (
                  <div className="h-32 flex items-center justify-center text-neutral-500">
                    No activity data for {selectedYear}
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
    </motion.div>
  );
};

// ============================================================================
// Sub-components
// ============================================================================

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color: string;
  loading?: boolean;
  small?: boolean;
}

const StatCard: FC<StatCardProps> = ({ icon, label, value, color, loading, small }) => (
  <div className="relative bg-neutral-50 rounded-xl p-4 border border-neutral-200 overflow-hidden group hover:border-neutral-300 transition-all">
    <div className="text-xl mb-2 text-neutral-600">
      {icon}
    </div>
    {loading ? (
      <div className="h-6 w-16 bg-neutral-200 rounded animate-pulse" />
    ) : (
      <div className={`font-bold text-neutral-900 ${small ? 'text-xs' : 'text-xl'}`}>{value}</div>
    )}
    <div className="text-xs text-neutral-500 mt-1">{label}</div>
  </div>
);

interface QuizScoreRowProps {
  quiz: QuizEntry;
}

const QuizScoreRow: FC<QuizScoreRowProps> = ({ quiz }) => {
  const percentage = Math.round((quiz.obtainedScore / quiz.totalScore) * 100);
  const color =
    percentage >= 80 ? 'from-green-500 to-emerald-500' :
    percentage >= 50 ? 'from-yellow-500 to-orange-500' :
    'from-red-500 to-pink-500';

  return (
    <div className="flex items-center gap-4 bg-neutral-50 rounded-lg p-3 border border-neutral-200">
      <div className="flex-1 min-w-0">
        <p className="text-sm text-neutral-900 truncate">{quiz.name}</p>
        <p className="text-xs text-neutral-500">{quiz.date}</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="w-20 h-2 bg-neutral-200 rounded-full overflow-hidden">
          <div 
            className={`h-full bg-gradient-to-r ${color} rounded-full transition-all`}
            style={{ width: `${percentage}%` }}
          />
        </div>
        <span className="text-sm font-semibold text-neutral-900 w-12 text-right">
          {quiz.obtainedScore}/{quiz.totalScore}
        </span>
      </div>
    </div>
  );
};

export default ProfilePopup;
