import React from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet';

const PageShell = ({ children, title }) => {
  return (
    <>
      <Helmet>
        <title>{title} | MetaServiceZ POS</title>
        <meta name="description" content={`Manage ${title} for MetaServiceZ POS.`} />
        <meta property="og:title" content={`${title} | MetaServiceZ POS`} />
        <meta property="og:description" content={`Manage ${title} for MetaServiceZ POS.`} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </Helmet>
      <motion.div
        initial={{ opacity: 0, y: 20, filter: 'blur(5px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        exit={{ opacity: 0, y: -20, filter: 'blur(5px)' }}
        transition={{ duration: 0.5, type: 'spring' }}
      >
        {children}
      </motion.div>
    </>
  );
};

export default PageShell;