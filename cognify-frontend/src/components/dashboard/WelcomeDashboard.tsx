import { useState, type FC } from 'react';
import { motion } from 'framer-motion';
import { FaPlus, FaTrash } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { FiType, FiEye, FiFolder, FiLoader } from 'react-icons/fi';
import Logo from '../common/Logo';
import { ErrorBanner } from '../common';

interface WelcomeDashboardProps {
  workspaces: any[];
  wsLoading: boolean;
  wsError?: string | null;
  createWorkspace: (name: string, description?: string) => Promise<any>;
  deleteWorkspace: (id: string) => Promise<any>;
  loadWorkspaces?: () => void;
  newWorkspaceName: string;
  setNewWorkspaceName: (name: string) => void;
  message: any;
}

const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
  { code: 'de', name: 'German', flag: '🇩🇪' },
  { code: 'it', name: 'Italian', flag: '🇮🇹' },
  { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
  { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷' },
  { code: 'ru', name: 'Russian', flag: '🇷🇺' },
];

const WelcomeDashboard: FC<WelcomeDashboardProps> = ({
  workspaces,
  wsLoading,
  wsError,
  createWorkspace,
  deleteWorkspace,
  loadWorkspaces,
  newWorkspaceName,
  setNewWorkspaceName,
  message
}) => {
  const navigate = useNavigate();
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const getLanguageLabel = (code: string) => {
    const lang = SUPPORTED_LANGUAGES.find(l => l.code === (code || 'en'));
    return lang ? `${lang.flag} ${lang.code.toUpperCase()}` : '🇺🇸 EN';
  };

  const handleCreateWorkspace = async () => {
    if (newWorkspaceName.trim()) {
      try {
        setIsCreating(true);
        setCreateError(null);
        const result = await createWorkspace(newWorkspaceName.trim());
        setNewWorkspaceName('');
        if (result?._id) {
          navigate(`/workspace/${result._id}`);
        }
      } catch (error: unknown) {
        console.error('Failed to create workspace:', error);
        const err = error as { message?: string };
        setCreateError(err.message || 'Failed to create workspace');
      } finally {
        setIsCreating(false);
      }
    } else {
      message.warning('Please enter a workspace name');
    }
  };
  return (
    <div className="flex-1 flex flex-col items-center justify-center max-w-5xl mx-auto w-full px-6 py-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <Logo size="lg" className="mb-2 justify-center" showText={false} />
        <h1 className="text-4xl md:text-5xl font-black text-neutral-900 dark:text-slate-100 mb-4 tracking-tight">
          Welcome to <span className="text-neutral-900 dark:text-slate-100">Cognify</span>
        </h1>
        <p className="text-neutral-600 dark:text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">
          The ultimate AI-powered study companion. Transform any PDF, article, or notes into interactive study materials in seconds.
        </p>
      </motion.div>

     

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
        {/* Create New Workspace Card */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-700 rounded-2xl p-8 flex flex-col h-[480px] hover:shadow-md transition-all shadow-sm dark:shadow-none"
        >
          <div className="w-14 h-14 bg-neutral-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-6">
            <FaPlus className="text-2xl text-neutral-600 dark:text-slate-400" />
          </div>
          <h3 className="text-2xl font-bold text-neutral-900 dark:text-slate-100 mb-2">Create New Workspace</h3>
          <p className="text-neutral-600 dark:text-slate-400 mb-8 leading-relaxed">
            Start fresh by creating a new organized space for your study material.
          </p>
          
          <div className="mt-auto space-y-4">
            <input
              type="text"
              value={newWorkspaceName}
              onChange={(e) => setNewWorkspaceName(e.target.value)}
              disabled={isCreating}
              placeholder="e.g., Final Exam Prep, Biology 101"
              className="w-full bg-white dark:bg-slate-800 border border-neutral-300 dark:border-slate-600 rounded-xl px-5 py-4 text-neutral-900 dark:text-slate-100 placeholder:text-neutral-500 dark:placeholder-slate-400 focus:outline-none focus:border-neutral-900 dark:focus:border-slate-400 focus:ring-1 focus:ring-neutral-900 dark:focus:ring-slate-400 transition-all disabled:opacity-50"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !isCreating) {
                  handleCreateWorkspace();
                }
              }}
            />
            <button 
              onClick={handleCreateWorkspace}
              disabled={!newWorkspaceName.trim() || isCreating}
              className="w-full bg-neutral-900 dark:bg-slate-700 hover:bg-neutral-800 dark:hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-white py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
            >
              {isCreating ? (
                <>
                  <FiLoader className="animate-spin" size={20} />
                  <span>Creating Workspace...</span>
                </>
              ) : (
                <>
                  <FaPlus size={14} />
                  <span>Get Started</span>
                </>
              )}
            </button>
          </div>
        </motion.div>

        {/* Existing Workspaces List Card */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-700 rounded-2xl p-8 flex flex-col h-[480px] shadow-sm dark:shadow-none"
        >
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-neutral-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center">
                <FiEye className="text-xl text-neutral-600 dark:text-slate-400" />
              </div>
              <h3 className="text-2xl font-bold text-neutral-900 dark:text-slate-100">Recent Workspaces</h3>
            </div>
            <span className="px-3 py-1 bg-neutral-100 dark:bg-slate-800 rounded-full text-xs font-medium text-neutral-600 dark:text-slate-400 border border-neutral-200 dark:border-slate-600">
              {workspaces.length} total
            </span>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar -mx-2 px-2 space-y-3">
            {wsLoading ? (
              <div className="h-full flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-neutral-300 border-t-neutral-900 rounded-full animate-spin" />
              </div>
            ) : workspaces.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <FiType size={40} className="mb-4 text-neutral-400" />
                <p className="text-neutral-600">No workspaces found.<br/>Create your first one to start!</p>
              </div>
            ) : (
              workspaces.map((ws) => (
                <motion.div
                  key={ws._id}
                  whileHover={{ scale: 1.01, x: 4 }}
                  onClick={() => navigate(`/workspace/${ws._id}`)}
                  className="group bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 hover:border-neutral-300 rounded-xl p-4 cursor-pointer transition-all flex items-center gap-4"
                >
                  <div className="w-12 h-12 bg-neutral-200 rounded-xl flex items-center justify-center shrink-0 text-neutral-600 group-hover:bg-neutral-300 transition-all">
                    <FiFolder className="text-xl" />
                  </div>
                  <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-neutral-900 truncate text-base mb-1">{ws.name}</h4>
                      <div className="flex items-center gap-3">
                        <span className="px-2 py-0.5 bg-neutral-200 text-neutral-700 rounded-md text-[10px] font-bold uppercase tracking-wider">
                          {getLanguageLabel(ws.language)}
                        </span>
                        <span className="text-xs text-neutral-500 flex items-center gap-1.5">
                          <div className="w-1 h-1 rounded-full bg-neutral-400"></div>
                          {ws.sources?.length || 0} sources
                        </span>
                        <span className="text-xs text-neutral-500 flex items-center gap-1.5 border-l border-neutral-200 pl-3">
                          {new Date(ws.updatedAt).toLocaleDateString()}
                        </span>
                      </div>
                  </div>
                  <div className="shrink-0 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteWorkspace(ws._id);
                      }}
                      className="p-2 rounded-lg hover:bg-red-50 text-neutral-500 hover:text-red-600 transition-all"
                      title="Delete Workspace"
                    >
                      <FaTrash size={14} />
                    </button>
                    <FiEye className="text-neutral-600" />
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>
      </div>

      {/* Quick Info / Stats */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-12 flex flex-wrap justify-center gap-12 border-t border-neutral-200 pt-8 w-full"
      >
        <div className="text-center">
          <p className="text-3xl font-black text-neutral-900 dark:text-slate-100 mb-1">100%</p>
          <p className="text-xs font-bold text-neutral-500 dark:text-slate-400 uppercase tracking-widest">Privacy Focused</p>
        </div>
        <div className="text-center">
          <p className="text-3xl font-black text-neutral-900 dark:text-slate-100 mb-1">GPT-4o</p>
          <p className="text-xs font-bold text-neutral-500 dark:text-slate-400 uppercase tracking-widest">Powered Engine</p>
        </div>
        <div className="text-center">
          <p className="text-3xl font-black text-neutral-900 dark:text-slate-100 mb-1">24/7</p>
          <p className="text-xs font-bold text-neutral-500 dark:text-slate-400 uppercase tracking-widest">Study Buddy</p>
        </div>
      </motion.div>
    </div>
  );
};

export default WelcomeDashboard;
