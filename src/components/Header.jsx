import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  LifeBuoy,
  LogOut,
  Moon,
  Search,
  Settings as SettingsIcon,
  Sun,
  User,
  Menu,
  Sparkles,
  PlusCircle,
  FileText,
  Download,
  Check
} from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAppContext } from '@/context/AppContext';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import TimeAgo from 'timeago-react';
import navItems from '@/lib/navItems';

const Header = ({ onMenuClick }) => {
  const { theme, setTheme } = useTheme();
  const { settings, notifications, markNotificationAsRead } = useAppContext();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const [globalSearch, setGlobalSearch] = useState('');
  const unreadCount = notifications.filter(n => !n.read).length;

  const handleDownloadApp = () => {
    window.open('/#/pos-standalone', '_blank', 'width=1200,height=800');
    toast({
      title: 'POS Standalone Mode Launched',
      description: "A dedicated POS window has been opened. You can also build a full desktop app from the project files.",
    });
  };

  const handleGlobalSearch = (e) => {
    if (e.key === 'Enter' && globalSearch.trim()) {
      const searchTerm = globalSearch.toLowerCase();
      const allNavItems = navItems.flatMap(item => item.submenu ? item.submenu : item);
      const found = allNavItems.find(item => item.label.toLowerCase().includes(searchTerm));
      
      if (found) {
        navigate(found.href);
      } else {
        toast({
          title: "Not Found",
          description: `Could not find a page matching "${globalSearch}".`,
          variant: "destructive"
        });
      }
      setGlobalSearch('');
    }
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <header className="flex h-20 items-center justify-between border-b-2 border-primary/10 bg-gradient-to-r from-background to-secondary/30 px-6 backdrop-blur-sm sticky top-0 z-30 shadow-lg">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="lg:hidden" onClick={onMenuClick}>
            <Menu className="h-6 w-6" />
        </Button>
        <div className="flex items-center gap-2">
            {settings.logo ? (
              <img src={settings.logo} alt="Store Logo" className="h-10 w-auto" />
            ) : (
              <div className="h-10 w-10 bg-primary rounded-full" />
            )}
            <span className="font-semibold text-xl hidden sm:inline">{settings.storeName}</span>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-end gap-2 md:gap-4">
        <div className="relative w-full max-w-sm hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search and press Enter..." 
            className="pl-9 bg-background/50 rounded-full" 
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            onKeyDown={handleGlobalSearch}
          />
        </div>
        
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button className="gradient-button-subtle hidden sm:flex">
                    <Sparkles className="mr-2 h-4 w-4"/> Quick Actions
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end">
                 <DropdownMenuItem onClick={() => navigate('/pos')}>
                    <PlusCircle className="mr-2 h-4 w-4" /> New Sale
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/sales-invoices')}>
                    <FileText className="mr-2 h-4 w-4" /> New Invoice
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/products/upload')}>
                    <PlusCircle className="mr-2 h-4 w-4" /> New Product
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleDownloadApp}>
                    <Download className="mr-2 h-4 w-4" /> POS App
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>

        <motion.div whileTap={{ scale: 0.9 }}>
            <Button variant="ghost" size="icon" onClick={toggleTheme}>
                {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
        </motion.div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <motion.div whileTap={{ scale: 0.9 }} className="relative">
              <Button variant="ghost" size="icon">
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-white text-[10px] justify-center items-center">{unreadCount}</span>
                  </span>
                )}
              </Button>
            </motion.div>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-80" align="end">
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup className="max-h-80 overflow-y-auto">
              {notifications.length > 0 ? notifications.map(n => (
                <DropdownMenuItem key={n.id} className={cn("flex items-start gap-3", !n.read && "bg-accent")} onSelect={(e) => e.preventDefault()}>
                  <div className={cn("mt-1 h-2 w-2 rounded-full", !n.read && "bg-primary")}></div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{n.title}</p>
                    <p className="text-xs text-muted-foreground">{n.description}</p>
                    <p className="text-xs text-muted-foreground/80 mt-1"><TimeAgo datetime={n.date} /></p>
                  </div>
                  {!n.read && <Button variant="ghost" size="sm" onClick={() => markNotificationAsRead(n.id)}><Check className="h-4 w-4" /> Mark as read</Button>}
                </DropdownMenuItem>
              )) : (
                <DropdownMenuItem disabled>No new notifications</DropdownMenuItem>
              )}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-10 w-10 rounded-full">
              <Avatar className="h-10 w-10 border-2 border-primary/50">
                <AvatarImage src={user?.avatar || `https://i.pravatar.cc/150?u=${user?.email}`} alt={user?.name} />
                <AvatarFallback>{user?.name?.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{user?.name}</p>
                <p className="text-xs leading-none text-muted-foreground">
                  {user?.email}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => navigate('/settings')}>
                <User className="mr-2 h-4 w-4" />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate('/settings/security')}>
                <SettingsIcon className="mr-2 h-4 w-4" />
                <span>Security</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate('/settings/support')}>
              <LifeBuoy className="mr-2 h-4 w-4" />
              <span>Support</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout}>
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
              <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};

export default Header;