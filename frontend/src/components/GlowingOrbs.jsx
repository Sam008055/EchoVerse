import React from 'react';
import { motion } from 'framer-motion';

const GlowingOrbs = () => {
  const orbs = [
    {
      size: 400,
      color: 'from-purple-600 to-pink-600',
      position: { top: '10%', left: '10%' },
      duration: 20,
      delay: 0
    },
    {
      size: 300,
      color: 'from-blue-600 to-cyan-600',
      position: { bottom: '20%', right: '15%' },
      duration: 25,
      delay: 5
    },
    {
      size: 350,
      color: 'from-pink-600 to-orange-600',
      position: { top: '50%', left: '50%' },
      duration: 30,
      delay: 10
    }
  ];

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {orbs.map((orb, index) => (
        <motion.div
          key={index}
          className={`absolute bg-gradient-to-br ${orb.color} rounded-full blur-3xl opacity-20`}
          style={{
            width: orb.size,
            height: orb.size,
            ...orb.position
          }}
          animate={{
            x: [0, 100, -100, 0],
            y: [0, -100, 100, 0],
            scale: [1, 1.2, 0.8, 1],
          }}
          transition={{
            duration: orb.duration,
            delay: orb.delay,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      ))}
    </div>
  );
};

export default GlowingOrbs;
