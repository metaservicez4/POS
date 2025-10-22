import React, { useState, useCallback } from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import PageShell from '@/components/PageShell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useAppContext } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import { User, Shield, Bell, Link as LinkIcon, Palette, DollarSign, Database, UploadCloud, Download, Loader2, LifeBuoy, Mail, Phone, MapPin, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Helmet } from 'react-helmet';
import { useDropzone } from 'react-dropzone';
import JSZip from 'jszip';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const SettingsLayout = ({ children }) => {
  const navItems = [
    { path: '/settings', label: 'Profile', icon: User },
    { path: '/settings/appearance', label: 'Appearance', icon: Palette },
    { path: '/settings/localization', label: 'Localization', icon: DollarSign },
    { path: '/settings/data', label: 'Data Management', icon: Database },
    { path: '/settings/security', label: 'Security', icon: Shield },
    { path: '/settings/notifications', label: 'Notifications', icon: Bell },
    { path: '/settings/apps', label: 'Connected Apps', icon: LinkIcon },
    { path: '/settings/support', label: 'Support', icon: LifeBuoy },
  ];

  return (
    <div className="grid md:grid-cols-[200px_1fr] gap-8">
      <aside>
        <nav className="flex flex-col space-y-1">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/settings'}
              className={({ isActive }) => cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                isActive && 'bg-accent text-accent-foreground'
              )}
            >
              <item.icon className="h-5 w-5" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
      <main>{children}</main>
    </div>
  );
};

const ProfileSettings = () => {
  const { settings, setSettings } = useAppContext();
  const { toast } = useToast();
  const [logoPreview, setLogoPreview] = useState(settings.logo);

  const handleSave = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newSettings = Object.fromEntries(formData.entries());
    setSettings({...settings, ...newSettings, logo: logoPreview});
    toast({
      title: "Settings Saved!",
      description: "Your business information has been updated.",
    });
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setLogoPreview(reader.result);
        };
        reader.readAsDataURL(file);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Business Information</CardTitle>
        <CardDescription>Update your store's details. This info will appear on invoices.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="storeName">Store Name</Label>
              <Input id="storeName" name="storeName" defaultValue={settings.storeName} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" defaultValue={settings.email} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" name="phone" defaultValue={settings.phone} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input id="address" name="address" defaultValue={settings.address} />
            </div>
          </div>
          <div className="flex items-center space-x-4 pt-4">
            {logoPreview && <img-replace src={logoPreview} alt="Logo Preview" className="h-16 w-16 rounded-full object-cover" />}
            <div className="space-y-2">
                <Label htmlFor="logo-upload">Logo</Label>
                <Input id="logo-upload" type="file" accept="image/*" onChange={handleLogoUpload} className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90" />
            </div>
          </div>
          <div className="flex justify-end pt-4">
            <Button type="submit" className="gradient-button">Save Changes</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

const AppearanceSettings = () => {
    const { settings, setSettings } = useAppContext();
    const { toast } = useToast();

    const handleFontChange = (fontFamily) => {
        setSettings({ ...settings, fontFamily });
        toast({ title: 'Font Updated', description: 'The application font has been changed.' });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Appearance</CardTitle>
                <CardDescription>Customize the look and feel of the application.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Label>Font Family</Label>
                     <Select value={settings.fontFamily} onValueChange={handleFontChange}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Select a font" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="'Poppins', sans-serif">Poppins</SelectItem>
                            <SelectItem value="'Roboto', sans-serif">Roboto</SelectItem>
                            <SelectItem value="'Courier Prime', monospace">Dotted (Courier)</SelectItem>
                            <SelectItem value="'Arial', sans-serif">Arial</SelectItem>
                        </SelectContent>
                    </Select>
                    <p className="text-sm text-muted-foreground">Select a font for the UI and printed documents.</p>
                </div>
            </CardContent>
        </Card>
    );
};

const LocalizationSettings = () => {
    const { settings, setSettings } = useAppContext();
    const { toast } = useToast();

    const handleCurrencyChange = (currency) => {
        setSettings({ currency });
        toast({ title: 'Currency Updated', description: 'The default currency has been changed.' });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Localization</CardTitle>
                <CardDescription>Set your currency and other local preferences.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Label>Currency</Label>
                     <Select value={settings.currency} onValueChange={handleCurrencyChange}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Select currency" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="PKR">PKR (Pakistani Rupee)</SelectItem>
                            <SelectItem value="AED">AED (UAE Dirham)</SelectItem>
                            <SelectItem value="INR">INR (Indian Rupee)</SelectItem>
                            <SelectItem value="USD">USD (US Dollar)</SelectItem>
                        </SelectContent>
                    </Select>
                    <p className="text-sm text-muted-foreground">This will be displayed on all transactions and reports.</p>
                </div>
            </CardContent>
        </Card>
    );
};

const DataManagementSettings = () => {
    const { data, setData, settings, setSettings } = useAppContext();
    const { users, setUsers, permissions, setPermissions } = useAuth();
    const { toast } = useToast();
    const [isBackingUp, setIsBackingUp] = useState(false);
    const [pendingFile, setPendingFile] = useState(null);

    const handleBackupDownload = async () => {
        setIsBackingUp(true);
        toast({ title: 'Generating Backup...', description: 'Please wait while your data is being prepared.' });

        await new Promise(resolve => setTimeout(resolve, 500));

        const zip = new JSZip();
        zip.file("data.json", JSON.stringify(data));
        zip.file("users.json", JSON.stringify(users));
        zip.file("permissions.json", JSON.stringify(permissions));
        zip.file("settings.json", JSON.stringify(settings));
        
        zip.generateAsync({ type: "blob" }).then(content => {
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const link = document.createElement('a');
            link.href = URL.createObjectURL(content);
            link.download = `metaservicez_backup_${timestamp}.zip`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            toast({ title: 'Backup Complete!', description: 'Your data backup has been downloaded.' });
            setIsBackingUp(false);
        });
    };

    const processRestore = (file) => {
        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                const zip = await JSZip.loadAsync(event.target.result);
                const dataFile = zip.file("data.json");
                const usersFile = zip.file("users.json");
                const permsFile = zip.file("permissions.json");
                const settingsFile = zip.file("settings.json");

                if (!dataFile || !usersFile || !permsFile || !settingsFile) {
                    throw new Error("Incomplete backup file.");
                }

                const dataContent = await dataFile.async("string");
                const usersContent = await usersFile.async("string");
                const permsContent = await permsFile.async("string");
                const settingsContent = await settingsFile.async("string");

                setData(JSON.parse(dataContent));
                setUsers(JSON.parse(usersContent));
                setPermissions(JSON.parse(permsContent));
                setSettings(JSON.parse(settingsContent));
                
                toast({ title: 'Restore Successful', description: 'Your data has been restored from the backup.' });
            } catch (e) {
                toast({ title: 'Restore Failed', description: 'Invalid or incomplete backup file. Please upload a valid backup.', variant: 'destructive' });
            } finally {
                setPendingFile(null);
            }
        };
        reader.readAsArrayBuffer(file);
    };

    const onDrop = useCallback((acceptedFiles) => {
        if (acceptedFiles.length > 0) {
            setPendingFile(acceptedFiles[0]);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'application/zip': ['.zip'] }, multiple: false });

    return (
        <div className="space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle>Backup</CardTitle>
                    <CardDescription>Download a full backup of all your application data.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button onClick={handleBackupDownload} className="gradient-button" disabled={isBackingUp}>
                        {isBackingUp ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
                        {isBackingUp ? 'Please Wait...' : 'Download Backup'}
                    </Button>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Restore</CardTitle>
                    <CardDescription>Restore your application data from a backup file.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div {...getRootProps()} className={cn("p-10 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors", isDragActive ? "border-primary bg-primary/10" : "hover:border-primary/50")}>
                        <input {...getInputProps()} />
                        <UploadCloud className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                        {isDragActive ? (
                            <p>Drop the backup file here...</p>
                        ) : (
                            <p>Drag & drop a .zip backup file here, or click to select file</p>
                        )}
                    </div>
                </CardContent>
            </Card>

            <AlertDialog open={!!pendingFile} onOpenChange={() => setPendingFile(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure you want to restore?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will replace all current data with the data from the backup file. This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setPendingFile(null)}>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => processRestore(pendingFile)}>Restore</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
};

const SupportSettings = () => {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Support</CardTitle>
                <CardDescription>Get help with the MetaServiceZ POS software.</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="mb-6 text-muted-foreground">If you need any help or have an issue with the software, please don't hesitate to contact us using the details below.</p>
                <div className="space-y-4">
                    <a href="https://metaservicez.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 group">
                        <div className="bg-accent p-3 rounded-lg group-hover:bg-primary transition-colors">
                            <Globe className="h-5 w-5 text-accent-foreground group-hover:text-primary-foreground" />
                        </div>
                        <div>
                            <p className="font-semibold">Website</p>
                            <p className="text-muted-foreground group-hover:text-primary transition-colors">MetaServiceZ.com</p>
                        </div>
                    </a>
                    <a href="mailto:info@metaservicez.com" className="flex items-center gap-4 group">
                         <div className="bg-accent p-3 rounded-lg group-hover:bg-primary transition-colors">
                            <Mail className="h-5 w-5 text-accent-foreground group-hover:text-primary-foreground" />
                        </div>
                        <div>
                            <p className="font-semibold">Email</p>
                            <p className="text-muted-foreground group-hover:text-primary transition-colors">info@metaservicez.com</p>
                        </div>
                    </a>
                    <a href="tel:+923098113265" className="flex items-center gap-4 group">
                        <div className="bg-accent p-3 rounded-lg group-hover:bg-primary transition-colors">
                            <Phone className="h-5 w-5 text-accent-foreground group-hover:text-primary-foreground" />
                        </div>
                        <div>
                            <p className="font-semibold">Phone</p>
                            <p className="text-muted-foreground group-hover:text-primary transition-colors">+92-309-8113265</p>
                        </div>
                    </a>
                    <div className="flex items-center gap-4">
                        <div className="bg-accent p-3 rounded-lg">
                            <MapPin className="h-5 w-5 text-accent-foreground" />
                        </div>
                        <div>
                            <p className="font-semibold">Address</p>
                            <p className="text-muted-foreground">1st Floor, Medina Tower, Bahria Orchard, Lahore</p>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

const PlaceholderPage = ({ title }) => {
    const { toast } = useToast();
    const handleNotImplemented = () => {
        toast({
            title: 'Feature Not Implemented',
            description: "🚧 This feature isn't implemented yet—but don't worry! You can request it in your next prompt! 🚀",
            variant: 'destructive',
        });
    };
    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-center p-10 border-2 border-dashed rounded-lg">
                    <p className="text-muted-foreground mb-6">This settings page is under construction.</p>
                    <button onClick={handleNotImplemented} className="gradient-button px-6 py-2 rounded-lg">Request Feature</button>
                </div>
            </CardContent>
        </Card>
    );
};

const Settings = () => {
  return (
    <PageShell title="Settings">
      <Helmet>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
          <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Roboto:wght@400;500;700&family=Courier+Prime:wght@400;700&display=swap" rel="stylesheet" />
      </Helmet>
      <h1 className="text-3xl font-bold mb-8">Settings</h1>
      <SettingsLayout>
        <Routes>
          <Route index element={<ProfileSettings />} />
          <Route path="appearance" element={<AppearanceSettings />} />
          <Route path="localization" element={<LocalizationSettings />} />
          <Route path="data" element={<DataManagementSettings />} />
          <Route path="security" element={<PlaceholderPage title="Security" />} />
          <Route path="notifications" element={<PlaceholderPage title="Notifications" />} />
          <Route path="apps" element={<PlaceholderPage title="Connected Apps" />} />
          <Route path="support" element={<SupportSettings />} />
        </Routes>
      </SettingsLayout>
    </PageShell>
  );
};

export default Settings;