import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Zap, Globe, Shield, Cpu } from 'lucide-react';

const ModelShowcase = () => {
  const [activeModel, setActiveModel] = useState(0);

  const models = [
    {
      name: 'ElevenLabs v3',
      description: 'Most emotionally expressive model with 70+ languages',
      features: ['Ultra-realistic voices', '70+ languages', 'Emotion control', 'Voice cloning'],
      icon: <Zap className="w-6 h-6" />,
      gradient: 'from-purple-500 to-pink-500',
      stats: { latency: '250ms', quality: '99.9%', languages: '70+' }
    },
    {
      name: 'Turbo Flash',
      description: 'Lightning-fast generation with minimal latency',
      features: ['75ms latency', '32 languages', 'Real-time streaming', 'Cost-effective'],
      icon: <Cpu className="w-6 h-6" />,
      gradient: 'from-blue-500 to-cyan-500',
      stats: { latency: '75ms', quality: '98%', languages: '32' }
    },
    {
      name: 'Multilingual Pro',
      description: 'Optimized for global content creation',
      features: ['100+ languages', 'Accent preservation', 'Cultural nuances', 'Batch processing'],
      icon: <Globe className="w-6 h-6" />,
      gradient: 'from-green-500 to-emerald-500',
      stats: { latency: '200ms', quality: '99%', languages: '100+' }
    }
  ];

  return (
    <section id="models" className="py-20 relative">
      <div className="container mx-auto px-6">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Powerful AI <span className="gradient-text">Models</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            Choose the perfect model for your needs with our range of cutting-edge AI voices
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Model Selector */}
          <div className="space-y-4">
            {models.map((model, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                onClick={() => setActiveModel(index)}
                className={`
                  p-6 rounded-xl cursor-pointer transition-all duration-300
                  ${activeModel === index 
                    ? 'glass border border-purple-500/50 shadow-lg shadow-purple-500/20' 
                    : 'border border-gray-800 hover:border-gray-700'
                  }
                `}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`
                      w-12 h-12 rounded-lg bg-gradient-to-br ${model.gradient}
                      flex items-center justify-center text-white
                    `}>
                      {model.icon}
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-white">{model.name}</h3>
                      <p className="text-gray-400 text-sm mt-1">{model.description}</p>
                    </div>
                  </div>
                  <ChevronRight className={`
                    w-5 h-5 transition-transform duration-300
                    ${activeModel === index ? 'rotate-90 text-purple-400' : 'text-gray-600'}
                  `} />
                </div>
              </motion.div>
            ))}
          </div>

          {/* Model Details */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeModel}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="glass rounded-2xl p-8 border border-gray-800"
            >
              <div className={`
                w-16 h-16 rounded-xl bg-gradient-to-br ${models[activeModel].gradient}
                flex items-center justify-center text-white mb-6
              `}>
                {models[activeModel].icon}
              </div>

              <h3 className="text-2xl font-bold mb-4">{models[activeModel].name}</h3>
              
              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center p-3 rounded-lg bg-gray-900/50">
                  <div className="text-2xl font-bold gradient-text">
                    {models[activeModel].stats.latency}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">Latency</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-gray-900/50">
                  <div className="text-2xl font-bold gradient-text">
                    {models[activeModel].stats.quality}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">Quality</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-gray-900/50">
                  <div className="text-2xl font-bold gradient-text">
                    {models[activeModel].stats.languages}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">Languages</div>
                </div>
              </div>

              {/* Features */}
              <div className="space-y-3">
                {models[activeModel].features.map((feature, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <div className="w-2 h-2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500" />
                    <span className="text-gray-300">{feature}</span>
                  </motion.div>
                ))}
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="mt-6 w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg font-semibold hover:shadow-lg hover:shadow-purple-500/25 transition-all duration-300"
              >
                Try {models[activeModel].name}
              </motion.button>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default ModelShowcase;
