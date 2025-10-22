import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import { useAppContext } from './AppContext';

const AuthContext = createContext();

const defaultUsers = [
  { id: 1, name: 'Admin User', email: 'admin@metaservicez.com', password: 'password', role: 'Admin' }
];

const initialPermissions = {
  Admin: { '*': ['view', 'edit', 'delete'] },
  Manager: {
    '/': ['view'],
    '/products': ['view', 'edit'],
    '/products/upload': ['view', 'edit'],
    '/products/print-barcodes': ['view', 'edit'],
    '/products/low-stock': ['view'],
    '/products/expiry': ['view'],
    '/purchases': ['view', 'edit'],
    '/purchases/returns': ['view', 'edit'],
    '/pos': ['view', 'edit'],
    '/sales-invoices': ['view', 'edit'],
    '/sales-returns': ['view', 'edit'],
    '/customers': ['view', 'edit'],
    '/stock': ['view', 'edit'],
    '/expenses': ['view', 'edit'],
    '/reports': ['view'],
  },
  Salesman: {
    '/': ['view'],
    '/pos': ['view', 'edit'],
  },
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [users, setUsersState] = useState(() => {
    try {
      const localUsers = localStorage.getItem('pos-users');
      return localUsers ? JSON.parse(localUsers) : defaultUsers;
    } catch {
      return defaultUsers;
    }
  });
  const [permissions, setPermissionsState] = useState(() => {
    try {
      const localPermissions = localStorage.getItem('pos-permissions');
      return localPermissions ? JSON.parse(localPermissions) : initialPermissions;
    } catch {
      return initialPermissions;
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { addNotification } = useAppContext();

  const setUsers = (newUsers) => {
    setUsersState(newUsers);
    localStorage.setItem('pos-users', JSON.stringify(newUsers));
  };
  
  const setPermissions = (newPermissions) => {
    const updatedPermissions = newPermissions(permissions);
    setPermissionsState(updatedPermissions);
    localStorage.setItem('pos-permissions', JSON.stringify(updatedPermissions));
    // Force user state update to re-evaluate permissions
    if(user) {
        const currentUser = users.find(u => u.id === user.id);
        if(currentUser) {
            const userWithPermissions = {...currentUser, permissions: updatedPermissions[currentUser.role]};
            setUser(userWithPermissions);
             const session = { user: userWithPermissions, isAuthenticated: true };
            localStorage.setItem('pos-auth-session', JSON.stringify(session));
        }
    }
  };

  useEffect(() => {
    localStorage.setItem('pos-users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    try {
      const session = JSON.parse(localStorage.getItem('pos-auth-session'));
      if (session && session.isAuthenticated) {
        const foundUser = users.find(u => u.id === session.user.id);
        if (foundUser) {
          const userWithPermissions = {...foundUser, permissions: permissions[foundUser.role]};
          setUser(userWithPermissions);
          setIsAuthenticated(true);
        } else {
          logout();
        }
      }
    } catch (error) {
      console.error("Failed to parse auth session from localStorage", error);
    }
  }, []);

  const login = (email, password) => {
    const foundUser = users.find(u => u.email === email && u.password === password);

    if (foundUser) {
      const userWithPermissions = {...foundUser, permissions: permissions[foundUser.role]};
      const session = { user: userWithPermissions, isAuthenticated: true };
      localStorage.setItem('pos-auth-session', JSON.stringify(session));
      setUser(userWithPermissions);
      setIsAuthenticated(true);
      toast({ title: "Login Successful!", description: `Welcome back, ${foundUser.name}!` });
      navigate('/');
      return true;
    } else {
      toast({ title: "Login Failed", description: "Invalid email or password.", variant: "destructive" });
      return false;
    }
  };

  const signup = (name, email, password, pincode) => {
    if (pincode !== '0265') {
      toast({ title: "Signup Failed", description: "Invalid Pincode.", variant: "destructive" });
      return false;
    }
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      toast({ title: "Signup Failed", description: "User with this email already exists.", variant: "destructive" });
      return false;
    }
    const newUser = { id: Date.now(), name, email, password, role: 'Admin' };
    setUsers(prevUsers => [...prevUsers, newUser]);
    toast({ title: "Signup Successful!", description: "You can now log in." });
    navigate('/login');
    return true;
  };

  const logout = () => {
    localStorage.removeItem('pos-auth-session');
    setUser(null);
    setIsAuthenticated(false);
    navigate('/login');
    toast({ title: "Logged Out" });
  };
  
  const addUser = (userData) => {
    const newUser = { ...userData, id: Date.now() };
    setUsers(prev => [...prev, newUser]);
    addNotification({title: 'New User Created', description: `User ${userData.name} was added.`});
    toast({ title: "User Added", description: `User ${userData.name} created.` });
  };
  
  const updateUser = (updatedUser) => {
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    toast({ title: "User Updated", description: `User ${updatedUser.name} updated.` });
  };

  const deleteUser = (userId) => {
    const userToDelete = users.find(u => u.id === userId);
    setUsers(prev => prev.filter(u => u.id !== userId));
    addNotification({title: 'User Deleted', description: `User ${userToDelete.name} was removed.`});
    toast({ title: "User Deleted" });
  };

  const hasPermission = (path, action) => {
    if (!user || !user.permissions) return false;
    if (user.permissions['*']?.includes(action)) return true;
    
    // Exact path check
    if (user.permissions[path]?.includes(action)) return true;

    // Check for parent paths
    const pathParts = path.split('/').filter(p => p);
    for(let i = pathParts.length - 1; i > 0; i--) {
        const parentPath = '/' + pathParts.slice(0, i).join('/');
        if (user.permissions[parentPath]?.includes(action)) return true;
    }

    return false;
  };

  const value = { user, users, setUsers, permissions, setPermissions, isAuthenticated, login, logout, signup, addUser, updateUser, deleteUser, hasPermission };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};