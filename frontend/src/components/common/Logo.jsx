import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const leafVariants = {
  rest: { rotate: 0, scale: 1 },
  hover: { rotate: [-6, 8, -3, 0], scale: 1.08, transition: { duration: 0.6, ease: 'easeInOut' } },
};

export default function Logo({ to = '/', size = 'md', light = false, className = '' }) {
  const sizes = {
    sm: { box: 'h-8 w-8', text: 'text-lg' },
    md: { box: 'h-10 w-10', text: 'text-2xl' },
    lg: { box: 'h-14 w-14', text: 'text-3xl' },
  }[size];

  return (
    <Link to={to} className={`group inline-flex items-center gap-2.5 ${className}`}>
      <motion.span
        initial="rest"
        whileHover="hover"
        animate="rest"
        className={`relative flex ${sizes.box} shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-herb-500 to-herb-700 shadow-md`}
      >
        <motion.svg
          variants={leafVariants}
          viewBox="0 0 64 64"
          className="h-[62%] w-[62%] text-turmeric-300"
          fill="currentColor"
        >
          <path d="M32 6c16 0 26 12 26 28-16 0-26-12-26-28Zm0 0C16 6 6 18 6 34c16 0 26-12 26-28Z" />
        </motion.svg>
        <motion.span
          className="absolute inset-0 rounded-2xl"
          initial={{ opacity: 0 }}
          whileHover={{ opacity: 1 }}
          style={{ background: 'radial-gradient(circle at 30% 20%, rgba(255,255,255,0.35), transparent 60%)' }}
        />
      </motion.span>
      <span className={`font-serif font-bold leading-none ${sizes.text} ${light ? 'text-white' : 'text-herb-700'}`}>
        Ayur<span className="text-turmeric-500">Life</span>
      </span>
    </Link>
  );
}
