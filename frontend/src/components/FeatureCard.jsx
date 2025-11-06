import React from 'react';
import { motion } from 'framer-motion';

const FeatureCard = ({ icon, title, description, gradient, index }) => {
  const cardVariants = {
    hidden: { 
      opacity: 0, 
      y: 20,
      scale: 0.95
    },
    visible: { 
      opacity: 1, 
      y: 0,
      scale: 1,
      transition: {
        duration: 0.5,
        delay: index * 0.1,
        ease: "easeOut"
      }
    }
  };

  return (
    <motion.div
      variants={cardVariants}
      whileHover={{ 
        scale: 1.05,
        transition: { duration: 0.2 }
      }}
      className="relative group"
    >
      {/* Card Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      {/* Card Content */}
      <div className="relative glass rounded-2xl p-6 h-full border border-gray-800 hover:border-purple-500/50 transition-all duration-300">
        {/* Icon Container */}
        <motion.div
          whileHover={{ rotate: 360 }}
          transition={{ duration: 0.6 }}
          className={`w-12 h-12 rounded-lg bg-gradient-to-br ${gradient} p-2.5 mb-4`}
        >
          <div className="text-white">
            {icon}
          </div>
        </motion.div>

        {/* Title */}
        <h3 className="text-xl font-semibold mb-2 text-white">
          {title}
        </h3>

        {/* Description */}
        <p className="text-gray-400 leading-relaxed">
          {description}
        </p>

        {/* Hover Indicator */}
        <motion.div
          initial={{ width: 0 }}
          whileHover={{ width: '100%' }}
          transition={{ duration: 0.3 }}
          className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-b-2xl"
        />
      </div>
    </motion.div>
  );
};

export default FeatureCard;
