import React from 'react';
import { motion } from 'framer-motion';
import { Building2 } from 'lucide-react';

const AuthLayout = ({ children }) => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Building2 className="h-10 w-10 text-white" />
            <h1 className="text-4xl font-bold text-white">MetaServiceZ POS</h1>
          </div>
          <p className="text-purple-300">The complete Point of Sale solution.</p>
        </div>
        <div className="bg-background/80 backdrop-blur-lg p-8 rounded-2xl shadow-2xl border border-white/10">
          {children}
        </div>
      </motion.div>
    </div>
  );
};

export default AuthLayout;