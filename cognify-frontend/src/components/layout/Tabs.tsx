import type { FC } from 'react';
import { motion } from 'framer-motion';

// ============================================================================
// Types
// ============================================================================

interface TabsProps {
  /** Array of tab labels */
  tabs: string[];
  /** Currently active tab */
  activeTab: string;
  /** Callback fired when tab changes */
  setActiveTab: (tab: string) => void;
}

// ============================================================================
// Component
// ============================================================================

/**
 * Tab navigation component for switching between content views
 */
const Tabs: FC<TabsProps> = ({ tabs, activeTab, setActiveTab }) => {
  return (
    <div className="p-1 bg-white dark:bg-slate-800 border border-neutral-200 dark:border-slate-700 rounded-xl flex items-center gap-1 w-full overflow-x-auto scrollbar-hide no-scrollbar relative shadow-sm dark:shadow-none">
      {tabs.map((tab) => {
        const isActive = activeTab === tab;
        
        return (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`
              relative px-5 py-2 text-sm font-medium rounded-lg transition-all outline-none whitespace-nowrap md:flex-1 min-w-fit
              ${isActive ? 'text-neutral-900 dark:text-slate-100' : 'text-neutral-500 dark:text-slate-400 hover:text-neutral-700 dark:hover:text-slate-200 hover:bg-neutral-100 dark:hover:bg-slate-700'}
            `}
          >
            {isActive && (
              <motion.div
                layoutId="activeTab"
                className="absolute inset-0 bg-neutral-100 dark:bg-slate-700 rounded-lg border border-neutral-200 dark:border-slate-600"
                transition={{ type: "spring", stiffness: 350, damping: 30 }}
              />
            )}
            <span className="relative z-[1] flex items-center justify-center gap-2">
              {tab.replace('AI ', '')}
              {tab.startsWith('AI') && (
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-neutral-900 dark:bg-slate-600 text-white font-bold leading-none">
                  AI
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default Tabs;