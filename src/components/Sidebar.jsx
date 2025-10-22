import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Box,
  ShoppingCart,
  Receipt,
  Undo2,
  Package,
  BarChart3,
  Book,
  Settings,
  Users,
  Building2,
  ChevronDown,
  Printer,
  CreditCard,
  PackageX,
  History,
  FileText,
  ArrowLeftRight,
  UploadCloud,
  X,
  Contact,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppContext } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { Button } from './ui/button';
import navItems from '@/lib/navItems';

const NavItem = ({ item, userRole, onClick }) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const hasAccess = !item.roles || item.roles.includes(userRole);
  if (!hasAccess) return null;

  const isSubmenuActive = item.submenu && item.submenu.some(sub => location.pathname.startsWith(sub.href));

  if (item.submenu) {
    return (
      <div>
        <div
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            'flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg transition-colors text-muted-foreground hover:bg-accent hover:text-foreground cursor-pointer',
            isSubmenuActive && 'text-foreground bg-accent'
          )}
        >
          <div className="flex items-center gap-3">
            <item.icon className="h-5 w-5" />
            <span className="font-medium text-base">{item.label}</span>
          </div>
          <ChevronDown
            className={cn('h-4 w-4 transition-transform', isOpen && 'rotate-180')}
          />
        </div>
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="pl-6 mt-1 space-y-1 overflow-hidden"
            >
              {item.submenu.map((subItem) => {
                const hasSubAccess = !subItem.roles || subItem.roles.includes(userRole);
                if (!hasSubAccess) return null;
                return (
                  <NavLink key={subItem.href} to={subItem.href} className="block" onClick={onClick}>
                    {({ isActive }) => (
                      <motion.div
                        className={cn(
                          'flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm',
                          isActive
                            ? 'bg-primary text-primary-foreground shadow-lg'
                            : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                        )}
                      >
                        <subItem.icon className="h-4 w-4" />
                        <span>{subItem.label}</span>
                      </motion.div>
                    )}
                  </NavLink>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <NavLink to={item.href} className="block" onClick={onClick}>
      {({ isActive }) => (
        <motion.div
          className={cn(
            'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors',
            isActive
              ? 'bg-primary text-primary-foreground shadow-lg'
              : 'text-muted-foreground hover:bg-accent hover:text-foreground'
          )}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <item.icon className="h-5 w-5" />
          <span className="font-medium text-base">{item.label}</span>
        </motion.div>
      )}
    </NavLink>
  );
};

const Sidebar = ({ isSidebarOpen, setIsSidebarOpen }) => {
  const { settings } = useAppContext();
  const { user } = useAuth();
  const userRole = user?.role || 'Salesman';

  return (
    <>
        <div className={cn(
            'fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity',
            isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )} onClick={() => setIsSidebarOpen(false)}></div>
        <aside className={cn(
            'fixed top-0 left-0 z-50 w-64 bg-background border-r-2 border-primary/10 p-4 flex flex-col h-screen transition-transform duration-300 ease-in-out print:hidden',
            isSidebarOpen ? 'translate-x-0' : '-translate-x-full',
            'lg:translate-x-0 lg:left-auto'
        )}>
            <div className="flex items-center justify-between gap-2 px-2 pb-6 mb-6 border-b border-border">
                <div className="flex items-center gap-2">
                    {settings.logo ? (
                        <img src={settings.logo} alt="Store Logo" className="h-8 w-auto" />
                    ) : (
                        <Building2 className="h-8 w-8 text-primary" />
                    )}
                    <h1 className="text-xl font-bold text-foreground">{settings.storeName}</h1>
                </div>
                 <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setIsSidebarOpen(false)}>
                    <X className="h-6 w-6" />
                </Button>
            </div>
            <nav className="flex-1 space-y-2 overflow-y-auto pr-1">
                {navItems.map((item) => (
                <NavItem key={item.label || item.href} item={item} userRole={userRole} onClick={() => setIsSidebarOpen(false)} />
                ))}
            </nav>
            <div className="mt-auto pt-6 border-t border-border">
                <p className="text-xs text-center text-muted-foreground">
                    Mail: {settings.email} | Phone: {settings.phone}
                </p>
            </div>
        </aside>
    </>
  );
};

export default Sidebar;