import { motion } from 'framer-motion';

export function LoadingCurtain() {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-obsidian text-ivory-100"
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center px-6"
      >
        <p className="text-[10px] uppercase tracking-widest2 text-gold-400 mb-3">
          Photography &amp; Cinematography
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl tracking-[0.22em] font-light text-ivory-100">
          CAPTURES BY VAMSHI
        </h1>
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="h-[1px] w-48 mx-auto mt-5 bg-gradient-to-r from-transparent via-gold-400 to-transparent origin-center"
        />
        <p className="mt-4 font-serif italic text-champagne-300 text-sm tracking-wide">
          Every Frame Has a Story.
        </p>
      </motion.div>
    </motion.div>
  );
}
