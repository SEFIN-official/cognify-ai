import { type FC } from 'react';
import { motion } from 'framer-motion';
import { RiMindMap } from 'react-icons/ri';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  /** When true, always use dark icon/text (for use on light backgrounds e.g. auth modal) */
  forceLightBg?: boolean;
}

const Logo: FC<LogoProps> = ({ className = '', size = 'md', showText = true, forceLightBg = false }) => {
  const sizes = {
    sm: { icon: 'w-8 h-8', text: 'text-xl', iconSize: 'text-lg' },
    md: { icon: 'w-10 h-10', text: 'text-2xl', iconSize: 'text-xl' },
    lg: { icon: 'w-14 h-14', text: 'text-3xl', iconSize: 'text-3xl' },
  };

  const currentSize = sizes[size];
  const iconBg = forceLightBg ? 'bg-neutral-900' : 'bg-neutral-900 dark:bg-slate-700';
  const textColor = forceLightBg ? 'text-neutral-900' : 'text-neutral-900 dark:text-slate-100';

  return (
    <motion.div 
      className={`flex items-center gap-2 ${className}`}
      whileHover={{ scale: 1.05 }}
    >
      <div className={`relative ${currentSize.icon} rounded-xl ${iconBg} flex items-center justify-center shadow-sm`}>
        <RiMindMap className={`text-white ${currentSize.iconSize}`} />
      </div>
      {showText && (
        <span className={`${currentSize.text} font-bold ${textColor}`}>
          Cognify
        </span>
      )}
    </motion.div>
  );
};

export default Logo;
