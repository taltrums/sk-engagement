import { motion } from 'motion/react';
import { Rise } from './Reveal.jsx';

export default function Footer({ onAgain }) {
  return (
    <footer className="band wine end">
      <motion.span className="om" lang="sa" aria-hidden="true" initial={{ scale: .4, opacity: 0, rotate: -30 }} whileInView={{ scale: 1, opacity: 1, rotate: 0 }}
        viewport={{ once: true }} transition={{ type: 'spring', stiffness: 80, damping: 9 }}>ॐ</motion.span>
      <Rise as="p">We can't wait to celebrate with you.</Rise>
      <motion.p className="sig" initial={{ clipPath: 'inset(-20% 100% -20% -6%)' }} whileInView={{ clipPath: 'inset(-20% -6% -20% -6%)' }}
        viewport={{ once: true, amount: .8 }} transition={{ duration: 1.8, ease: [.65, 0, .35, 1], delay: .3 }}>
        Sheifali <i className="amp">&amp;</i> Karan
      </motion.p>
      <Rise delay={.4}>
        <motion.button className="pill ghost" type="button" onClick={onAgain} whileHover={{ y: -2 }} whileTap={{ scale: .95 }}>Open the envelope again</motion.button>
      </Rise>
    </footer>
  );
}
