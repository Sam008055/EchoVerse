import React from 'react';
import { motion } from 'framer-motion';
import { Check, X, Sparkles } from 'lucide-react';

const Pricing = () => {
  const plans = [
    {
      name: 'Free',
      price: '$0',
      description: 'Perfect for trying out EchoVerse',
      features: [
        { text: '10,000 characters/month', included: true },
        { text: 'Basic voices', included: true },
        { text: 'Standard quality', included: true },
        { text: 'Community support', included: true },
        { text: 'API access', included: false },
        { text: 'Voice cloning', included: false },
        { text: 'Commercial use', included: false },
      ],
      cta: 'Start Free',
      popular: false
    },
    {
      name: 'Pro',
      price: '$29',
      description: 'For creators and professionals',
      features: [
        { text: '500,000 characters/month', included: true },
        { text: 'All premium voices', included: true },
        { text: 'HD quality', included: true },
        { text: 'Priority support', included: true },
        { text: 'Full API access', included: true },
        { text: 'Voice cloning (5 voices)', included: true },
        { text: 'Commercial use', included: true },
      ],
      cta: 'Go Pro',
      popular: true
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      description: 'For teams and organizations',
      features: [
        { text: 'Unlimited characters', included: true },
        { text: 'Custom voices', included: true },
        { text: 'Ultra HD quality', included: true },
        { text: 'Dedicated support', included: true },
        { text: 'Advanced API features', included: true },
        { text: 'Unlimited voice cloning', included: true },
        { text: 'SLA guarantee', included: true },
      ],
      cta: 'Contact Sales',
      popular: false
    }
  ];

  return (
    <section id="pricing" className="py-20 relative">
      <div className="container mx-auto px-6">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Simple, Transparent <span className="gradient-text">Pricing</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            Start free and scale as you grow. No hidden fees, no surprises.
          </p>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="relative"
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-1 rounded-full text-sm font-semibold flex items-center gap-1">
                    <Sparkles className="w-4 h-4" />
                    Most Popular
                  </div>
                </div>
              )}

              <motion.div
                whileHover={{ scale: 1.02 }}
                className={`
                  h-full glass rounded-2xl p-8
                  ${plan.popular 
                    ? 'border-2 border-purple-500/50 shadow-xl shadow-purple-500/20' 
                    : 'border border-gray-800'
                  }
                `}
              >
                {/* Plan Header */}
                <div className="mb-8">
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <div className="flex items-baseline gap-1 mb-4">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    {plan.price !== 'Custom' && <span className="text-gray-400">/month</span>}
                  </div>
                  <p className="text-gray-400">{plan.description}</p>
                </div>

                {/* Features */}
                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center gap-3">
                      {feature.included ? (
                        <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                      ) : (
                        <X className="w-5 h-5 text-gray-600 flex-shrink-0" />
                      )}
                      <span className={feature.included ? 'text-gray-300' : 'text-gray-600'}>
                        {feature.text}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* CTA Button */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`
                    w-full py-3 rounded-lg font-semibold transition-all duration-300
                    ${plan.popular
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 hover:shadow-lg hover:shadow-purple-500/25'
                      : 'bg-gray-800 hover:bg-gray-700'
                    }
                  `}
                >
                  {plan.cta}
                </motion.button>
              </motion.div>
            </motion.div>
          ))}
        </div>

        {/* Bottom Note */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="text-center mt-12"
        >
          <p className="text-gray-400">
            All plans include SSL encryption, 99.9% uptime SLA, and regular updates
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default Pricing;
