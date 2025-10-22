import React, { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

const Layout = ({ children }) => {
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  if (location.pathname.startsWith('/print-receipt') || location.pathname.startsWith('/pos-standalone')) {
    return <>{children}</>;
  }
  
  if (!isAuthenticated) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-background via-background to-secondary/20 text-foreground">
      <Sidebar isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />
      <div className="flex flex-1 flex-col transition-all duration-300 lg:ml-64">
        <Header onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {children}
        </main>
        <footer className="py-4 px-8 text-center text-xs text-muted-foreground border-t border-primary/10">
          Copyright © 2023-2025 - MetaServiceZ - All Rights Reserved
        </footer>
      </div>
    </div>
  );
};

export default Layout;