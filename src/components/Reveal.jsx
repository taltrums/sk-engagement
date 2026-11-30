import { motion } from 'motion/react';

const wordV = {
  hidden: { y: '55%', opacity: 0, rotate: 3, filter: 'blur(6px)' },
  show: { y: '0%', opacity: 1, rotate: 0, filter: 'blur(0px)', transition: { type: 'spring', stiffness: 160, damping: 18 } }
};

/* a heading whose words rise into place when it scrolls into view */
export function Words({ text, as = 'h2', className, id, delay = 0 }) {
  const Tag = motion[as];
  return (
    <Tag className={className} id={id} initial="hidden" whileInView="show" viewport={{ once: true, amount: .6 }}
      variants={{ show: { transition: { staggerChildren: .07, delayChildren: delay } } }}>
      {text.split(' ').map((w, i, a) => (
        <motion.span key={i} className="word" variants={wordV}>{w}{i < a.length - 1 ? ' ' : ''}</motion.span>
      ))}
    </Tag>
  );
}

/* anything that floats up as it comes into view */
export function Rise({ as = 'div', children, className, delay = 0, y = 40, amount = .3, ...rest }) {
  const Tag = motion[as];
  return (
    <Tag className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount }}
      transition={{ type: 'spring', stiffness: 90, damping: 16, delay }} {...rest}>
      {children}
    </Tag>
  );
}
