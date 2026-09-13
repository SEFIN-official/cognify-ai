import { useState, useEffect, type FC } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';

import { useAppSelector } from '../../hooks';
import { AuthModal } from '../auth';
import { 
  FaRobot, 
  FaFileAlt, 
  FaBrain, 
  FaGraduationCap,
  FaChevronDown,
  FaPlay,
  FaCheck,
  FaStar,
  FaArrowRight,
  FaLightbulb,
  FaGlobe,
  FaCode,
  FaNewspaper,
  FaBook
} from 'react-icons/fa';
import { HiSparkles } from 'react-icons/hi';

import Logo from '../common/Logo';

// ============================================================================
// Animation Variants
// ============================================================================

const fadeInUp = {
  initial: { opacity: 0, y: 60 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: 'easeOut' }
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

// ============================================================================
// Content Types - What we support
// ============================================================================

const contentTypes = [
  { icon: FaFileAlt, label: 'PDFs', color: 'text-red-400' },
  { icon: FaGlobe, label: 'URLs', color: 'text-blue-400' },
  { icon: FaNewspaper, label: 'Blogs', color: 'text-green-400' },
  { icon: FaCode, label: 'API Docs', color: 'text-purple-400' },
  { icon: FaBook, label: 'Articles', color: 'text-amber-400' }
];

// ============================================================================
// Feature Data
// ============================================================================

const features = [
  {
    icon: FaBrain,
    title: 'AI-Powered Notes',
    description: 'Transform any content - PDFs, URLs, blogs, or API docs - into comprehensive, well-structured notes instantly.',
    color: 'from-purple-500 to-indigo-600'
  },
  {
    icon: FaGraduationCap,
    title: 'Smart Quizzes',
    description: 'Auto-generate interactive quizzes from any source to test your knowledge and reinforce learning.',
    color: 'from-pink-500 to-rose-600'
  },
  {
    icon: FaFileAlt,
    title: 'Flashcards',
    description: 'Create beautiful flashcards from any content type for efficient memorization and quick revision.',
    color: 'from-cyan-500 to-blue-600'
  },
  {
    icon: FaRobot,
    title: 'AI Tutor',
    description: 'Chat with an AI tutor that understands all your content sources and answers your questions.',
    color: 'from-amber-500 to-orange-600'
  }
];

const stats = [
  { value: '10K+', label: 'Active Users' },
  { value: '1M+', label: 'Content Processed' },
  { value: '99%', label: 'Accuracy Rate' },
  { value: '4.9', label: 'User Rating' }
];

const testimonials = [
  {
    name: 'Sarah Johnson',
    role: 'Medical Student',
    content: 'Cognify has revolutionized how I study. I can import research papers, medical blogs, and textbook PDFs all in one place!',
    avatar: 'SJ'
  },
  {
    name: 'Michael Chen',
    role: 'Software Engineer',
    content: 'The API docs feature is a game-changer. I paste documentation URLs and get instant summaries and quizzes.',
    avatar: 'MC'
  },
  {
    name: 'Emily Davis',
    role: 'Content Creator',
    content: 'I use it to study competitor blogs and industry articles. The AI understands everything perfectly.',
    avatar: 'ED'
  }
];

// ============================================================================
// Component
// ============================================================================

const LandingPage: FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.3], [1, 0.95]);

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const token = localStorage.getItem("accessToken")

  useEffect(() => {
    if (token) {
      navigate('/dashboard', { replace: true });
    }
  }, [token, navigate]);

  // Handle auto-open auth modal from logout redirect
  useEffect(() => {
    const authType = searchParams.get('auth');
    if (authType === 'login' || authType === 'signup') {
      setShowAuthModal(true);
      // Clean up URL parameter
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('auth');
      setSearchParams(newParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleGetStarted = () => {
    setShowAuthModal(true);
  };

  /**
   * Smooth scroll to section with animation
   */
  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault();
    const element = document.getElementById(sectionId);
    if (element) {
      const offsetTop = element.offsetTop - 80; // Account for fixed navbar
      window.scrollTo({
        top: offsetTop,
        behavior: 'smooth'
      });
    }
  };

  // Navigation items with animated underline
  const navItems = [
    { id: 'features', label: 'Features' },
    { id: 'how-it-works', label: 'How it Works' },
    { id: 'testimonials', label: 'Testimonials' },
    // { id: 'pricing', label: 'Pricing' }
  ];

  return (
    <div className="min-h-screen bg-[#f5f2ec] dark:bg-slate-950 text-neutral-900 dark:text-slate-100 overflow-x-hidden scroll-smooth">
      {/* Navigation */}
      <motion.nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled ? 'bg-[#f5f2ec]/95 dark:bg-slate-950/95 backdrop-blur-xl border-b border-neutral-200 dark:border-slate-800 shadow-sm' : ''
        }`}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Logo />
          
          <div className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <motion.a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => scrollToSection(e, item.id)}
                className="relative text-neutral-600 dark:text-slate-400 hover:text-neutral-900 dark:hover:text-slate-100 transition-colors py-2 group"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {item.label}
                <motion.span 
                  className="absolute bottom-0 left-0 w-full h-0.5 bg-neutral-900 origin-left"
                  initial={{ scaleX: 0 }}
                  whileHover={{ scaleX: 1 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                />
              </motion.a>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <motion.button
              onClick={handleGetStarted}
              className="bg-neutral-900 dark:bg-slate-800 text-white px-6 py-2.5 rounded-full font-semibold hover:bg-neutral-800 dark:hover:bg-slate-700 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Get Started
            </motion.button>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <motion.section
        className="relative min-h-screen flex items-center justify-center pt-20"
        style={{ opacity: heroOpacity, scale: heroScale }}
      >
        <div className="max-w-7xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            {/* Badge */}
            <motion.div
              className="inline-flex items-center gap-2 bg-white border border-neutral-200 rounded-full px-4 py-2 mb-8 shadow-sm"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <HiSparkles className="text-amber-500" />
              <span className="text-sm text-neutral-600">Powered by Advanced AI</span>
            </motion.div>

            {/* Heading */}
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-6 leading-tight text-neutral-900">
              <span>
                Transform Any Content
              </span>
              <br />
              <span>
                Into Knowledge
              </span>
            </h1>

            {/* Content Types Showcase */}
            <motion.div 
              className="flex flex-wrap items-center justify-center gap-3 mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              {contentTypes.map((type, index) => (
                <motion.div
                  key={type.label}
                  className="flex items-center gap-2 bg-white border border-neutral-200 rounded-full px-4 py-2 shadow-sm"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  whileHover={{ scale: 1.05, backgroundColor: 'rgb(245 245 245)' }}
                >
                  <type.icon className={`${type.color}`} />
                  <span className="text-sm text-neutral-700">{type.label}</span>
                </motion.div>
              ))}
            </motion.div>

            {/* Subheading */}
            <p className="text-xl md:text-2xl text-neutral-600 max-w-3xl mx-auto mb-10">
              Upload PDFs, paste URLs, import blogs, or add API documentation — let AI generate 
              comprehensive notes, quizzes, flashcards, and chat with your personal AI tutor.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              <motion.button
                onClick={handleGetStarted}
                className="group bg-neutral-900 text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-neutral-800 transition-all flex items-center gap-3"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Start Learning Free
                <FaArrowRight className="group-hover:translate-x-1 transition-transform" />
              </motion.button>
              <motion.button
               onClick={handleGetStarted}
                className="flex items-center gap-3 text-neutral-700 hover:text-neutral-900 px-8 py-4 rounded-full border border-neutral-300 hover:border-neutral-400 transition-all"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <div className="w-10 h-10 rounded-full bg-neutral-200 flex items-center justify-center">
                  <FaPlay className="text-sm ml-0.5 text-neutral-700" />
                </div>
                Watch Demo
              </motion.button>
            </div>

            {/* Stats */}
            <motion.div
              className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto"
              variants={staggerContainer}
              initial="initial"
              animate="animate"
            >
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  className="text-center"
                  variants={fadeInUp}
                  transition={{ delay: 0.5 + index * 0.1 }}
                >
                  <div className="text-3xl md:text-4xl font-bold text-neutral-900">
                    {stat.value}
                  </div>
                  <div className="text-neutral-500 text-sm mt-1">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Scroll Indicator */}
          <motion.div
            className="absolute bottom-8 left-1/2 -translate-x-1/2"
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <FaChevronDown className="text-neutral-500 text-2xl" />
          </motion.div>
        </div>
      </motion.section>

      {/* Features Section */}
      <section id="features" className="py-32 relative">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            className="text-center mb-20"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                Supercharge Your Learning
              </span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Powerful AI tools designed to help you learn faster and retain more.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                className="group relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all cursor-pointer"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
              >
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-r ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="text-2xl text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-400">{feature.description}</p>
                <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r ${feature.color} opacity-0 group-hover:opacity-5 transition-opacity`} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-32 relative">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            className="text-center mb-20"
            {...fadeInUp}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                How It Works
              </span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Three simple steps to transform your learning experience.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: FaFileAlt, step: '01', title: 'Add Your Content', description: 'Upload PDFs, paste URLs, import blogs, or add API documentation.' },
              { icon: FaBrain, step: '02', title: 'AI Processing', description: 'Our advanced AI analyzes and extracts key information from any source.' },
              { icon: FaLightbulb, step: '03', title: 'Start Learning', description: 'Access notes, quizzes, flashcards, and chat with AI tutor.' }
            ].map((item, index) => (
              <motion.div
                key={item.step}
                className="relative text-center"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
              >
                <div className="relative inline-block mb-6">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center mx-auto">
                    <item.icon className="text-3xl text-white" />
                  </div>
                  <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-pink-500 flex items-center justify-center text-sm font-bold">
                    {item.step}
                  </div>
                </div>
                <h3 className="text-2xl font-semibold text-white mb-3">{item.title}</h3>
                <p className="text-gray-400">{item.description}</p>
                {index < 2 && (
                  <div className="hidden md:block absolute top-10 right-0 w-1/2 h-0.5 bg-gradient-to-r from-indigo-500/50 to-transparent transform translate-x-1/2" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-32 relative">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            className="text-center mb-20"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                Loved by Students
              </span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Join thousands of learners who've transformed their study habits.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <FaStar key={i} className="text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-300 mb-6">"{testimonial.content}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center font-semibold">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <div className="font-semibold text-white">{testimonial.name}</div>
                    <div className="text-sm text-gray-400">{testimonial.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      {/* <section id="pricing" className="py-32 relative">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            className="text-center mb-20"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                Simple Pricing
              </span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Start free and upgrade as you grow.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              { name: 'Free', price: '$0', features: ['5 PDFs/month', 'Basic AI Notes', 'Quizzes', 'Community Support'], popular: false },
              { name: 'Pro', price: '$19', features: ['Unlimited PDFs', 'Advanced AI Notes', 'All Features', 'Priority Support', 'AI Tutor Access', 'Export Options'], popular: true },
              { name: 'Team', price: '$49', features: ['Everything in Pro', '5 Team Members', 'Admin Dashboard', 'API Access', 'Dedicated Support'], popular: false }
            ].map((plan, index) => (
              <motion.div
                key={plan.name}
                className={`relative rounded-2xl p-8 ${
                  plan.popular 
                    ? 'bg-gradient-to-b from-indigo-500/20 to-purple-500/20 border-2 border-indigo-500/50' 
                    : 'bg-white/5 border border-white/10'
                }`}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-semibold px-4 py-1 rounded-full">
                    Most Popular
                  </div>
                )}
                <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                <div className="mb-6">
                  <span className="text-5xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">{plan.price}</span>
                  <span className="text-gray-400">/month</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-3 text-gray-300">
                      <FaCheck className="text-green-400" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <motion.button
                  onClick={handleGetStarted}
                  className={`w-full py-3 rounded-full font-semibold transition-all ${
                    plan.popular
                      ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Get Started
                </motion.button>
              </motion.div>
            ))}
          </div>
        </div>
      </section> */}

      {/* CTA Section */}
      <section className="py-32 relative">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-6xl font-bold mb-6">
              <span className="bg-gradient-to-r from-white via-indigo-200 to-purple-200 bg-clip-text text-transparent">
                Ready to Transform Your Learning?
              </span>
            </h2>
            <p className="text-xl text-gray-400 mb-10">
              Join thousands of students already using Cognify to study smarter.
            </p>
            <motion.button
              onClick={handleGetStarted}
              className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white px-10 py-5 rounded-full font-semibold text-xl shadow-2xl shadow-purple-500/25 hover:shadow-purple-500/40 transition-all"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Start Learning Free Today
            </motion.button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/10 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
            <Logo className="scale-90" />
            <div className="flex items-center gap-8 text-gray-400 text-sm">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-white transition-colors">Contact</a>
            </div>
          </div>
          
          <div className="flex flex-col items-center justify-center pt-8 border-t border-neutral-200">
            <p className="text-neutral-500 text-sm mt-4">
              © {new Date().getFullYear()} Cognify. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
      />
    </div>
  );
};

export default LandingPage;
