import React, { useState, useEffect } from 'react';
import PageShell from '@/components/PageShell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Edit, Trash2, Shield } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import navItems from '@/lib/navItems';

const UserForm = ({ user, onSave, closeDialog }) => {
    const [formData, setFormData] = useState(
        user || { name: '', email: '', password: '', role: 'Salesman' }
    );

    const handleChange = (id, value) => {
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
        closeDialog();
    };

    return (
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
            <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={formData.name} onChange={e => handleChange('name', e.target.value)} required />
            </div>
            <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={formData.email} onChange={e => handleChange('email', e.target.value)} required />
            </div>
            <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" placeholder={user ? 'Leave blank to keep unchanged' : ''} required={!user} onChange={e => handleChange('password', e.target.value)} />
            </div>
            <div className="space-y-2">
                <Label>Role</Label>
                <Select value={formData.role} onValueChange={val => handleChange('role', val)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Admin">Admin</SelectItem>
                        <SelectItem value="Manager">Manager</SelectItem>
                        <SelectItem value="Salesman">Salesman</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <DialogFooter>
                <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                <Button type="submit" className="gradient-button">Save User</Button>
            </DialogFooter>
        </form>
    );
};

const PermissionsManager = ({ role, closeDialog }) => {
    const { permissions, setPermissions } = useAuth();
    const [currentPermissions, setCurrentPermissions] = useState({});
    const { toast } = useToast();

    useEffect(() => {
        setCurrentPermissions(permissions[role] || {});
    }, [role, permissions]);

    const handlePermissionChange = (path, action) => {
        setCurrentPermissions(prev => {
            const newPerms = JSON.parse(JSON.stringify(prev)); // Deep copy
            const pathActions = newPerms[path] || [];
            if (pathActions.includes(action)) {
                newPerms[path] = pathActions.filter(a => a !== action);
            } else {
                newPerms[path] = [...pathActions, action];
            }
            return newPerms;
        });
    };

    const handleSave = () => {
        setPermissions(prev => ({ ...prev, [role]: currentPermissions }));
        toast({ title: 'Permissions Updated', description: `Permissions for ${role} role have been saved.` });
        closeDialog();
    };

    const allPaths = navItems.flatMap(item => item.submenu ? item.submenu.map(sub => ({label: sub.label, path: sub.href})) : [{label: item.label, path: item.href}]);
    const uniquePaths = allPaths.filter((v,i,a)=>a.findIndex(t=>(t.path === v.path))===i);

    return (
        <div className="space-y-4">
            <div className="max-h-[60vh] overflow-y-auto pr-4 space-y-4">
                {uniquePaths.map(({label, path}) => (
                    <div key={path} className="border p-4 rounded-lg">
                        <p className="font-semibold mb-2">{label}</p>
                        <div className="flex gap-4">
                            {['view', 'edit', 'delete'].map(action => (
                                <div key={action} className="flex items-center space-x-2">
                                    <Checkbox
                                        id={`${path}-${action}`}
                                        checked={currentPermissions['*']?.includes(action) || currentPermissions[path]?.includes(action)}
                                        onCheckedChange={() => handlePermissionChange(path, action)}
                                        disabled={role === 'Admin'}
                                    />
                                    <label htmlFor={`${path}-${action}`} className="text-sm font-medium capitalize">{action}</label>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
            {role === 'Admin' && <p className="text-sm text-center text-muted-foreground">Admin has all permissions by default.</p>}
            <DialogFooter>
                <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                <Button onClick={handleSave} className="gradient-button" disabled={role === 'Admin'}>Save Permissions</Button>
            </DialogFooter>
        </div>
    );
};


const Users = () => {
  const { users, addUser, updateUser, deleteUser } = useAuth();
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [isPermsDialogOpen, setIsPermsDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);

  const handleSaveUser = (userData) => {
    if (editingUser) {
        const payload = { ...userData };
        if (!payload.password) delete payload.password; // Don't update password if blank
        updateUser({ ...editingUser, ...payload });
    } else {
        addUser(userData);
    }
    setEditingUser(null);
  };

  return (
    <PageShell title="Users & Permissions">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Users & Permissions</h1>
        <div className="flex gap-2">
            <Button onClick={() => { setEditingRole('Salesman'); setIsPermsDialogOpen(true); }}>Manage Permissions</Button>
            <Button className="gradient-button" onClick={() => { setEditingUser(null); setIsUserDialogOpen(true); }}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add User
            </Button>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
        </CardHeader>
        <CardContent>
           <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase">
                <tr>
                  <th scope="col" className="px-6 py-3">Name</th>
                  <th scope="col" className="px-6 py-3">Email</th>
                  <th scope="col" className="px-6 py-3">Role</th>
                  <th scope="col" className="px-6 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-border/60 hover:bg-accent">
                    <td className="px-6 py-4 font-medium">{user.name}</td>
                    <td className="px-6 py-4">{user.email}</td>
                    <td className="px-6 py-4">
                        <span className={cn('text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full', {
                            'bg-red-500/20 text-red-400': user.role === 'Admin',
                            'bg-blue-500/20 text-blue-400': user.role === 'Manager',
                            'bg-green-500/20 text-green-400': user.role === 'Salesman',
                        })}>{user.role}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center gap-1">
                        <Button variant="ghost" size="icon" onClick={() => { setEditingUser(user); setIsUserDialogOpen(true); }}><Edit className="h-4 w-4" /></Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" disabled={user.role === 'Admin'}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>This will permanently delete the user.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => deleteUser(user.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      
      <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingUser ? 'Edit User' : 'Add New User'}</DialogTitle>
          </DialogHeader>
          <UserForm user={editingUser} onSave={handleSaveUser} closeDialog={() => setIsUserDialogOpen(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={isPermsDialogOpen} onOpenChange={setIsPermsDialogOpen}>
        <DialogContent className="max-w-2xl">
            <DialogHeader>
                <DialogTitle>Manage Role Permissions</DialogTitle>
                <div className="flex gap-2 pt-4">
                    {['Admin', 'Manager', 'Salesman'].map(role => (
                        <Button key={role} variant={editingRole === role ? 'default' : 'outline'} onClick={() => setEditingRole(role)}>{role}</Button>
                    ))}
                </div>
            </DialogHeader>
            {editingRole && <PermissionsManager role={editingRole} closeDialog={() => setIsPermsDialogOpen(false)} />}
        </DialogContent>
      </Dialog>
    </PageShell>
  );
};

export default Users;