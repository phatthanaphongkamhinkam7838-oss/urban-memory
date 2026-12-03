"use client";

import { motion, stagger, useAnimate } from "motion/react";
import { useEffect } from "react";

export function TextGenerateEffect({
  words,
  className = "",
  duration = 0.55,
  staggerDelay = 0.06,
}: {
  words: string;
  className?: string;
  duration?: number;
  staggerDelay?: number;
}) {
  const [scope, animate] = useAnimate();
  const wordsList = words.split(" ");

  useEffect(() => {
    const root = scope.current;
    if (!root) return;

    let hasPlayed = false;
    const play = () => {
      if (hasPlayed) return;
      hasPlayed = true;
      animate(
        "span",
        { opacity: 1, filter: "blur(0px)" },
        {
          duration,
          delay: stagger(staggerDelay),
        },
      );
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          play();
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(root);
    return () => observer.disconnect();
  }, [animate, duration, staggerDelay, words, scope]);

  return (
    <motion.div ref={scope} className={className}>
      {wordsList.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          style={{ filter: "blur(10px)", opacity: 0 }}
          className="inline-block mr-[0.25em]"
        >
          {word}
        </motion.span>
      ))}
    </motion.div>
  );
}
