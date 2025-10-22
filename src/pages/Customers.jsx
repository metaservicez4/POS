import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import PageShell from '@/components/PageShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Edit, Trash2, Eye, FileDown, Search } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { useToast } from '@/components/ui/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
import { Checkbox } from '@/components/ui/checkbox';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const CustomerForm = ({ customer, onSave, closeDialog }) => {
    const { data } = useAppContext();
    const { toast } = useToast();
    const [formData, setFormData] = useState(
        customer || {
            name: '',
            phone: '',
            email: '',
            address: '',
            city: '',
            openingBalance: 0,
            creditLimit: 0,
        }
    );

    const handleChange = (e) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const isPhoneUnique = !(data.customers || []).some(c => c.phone === formData.phone && c.id !== formData.id);
        if (!isPhoneUnique) {
            toast({ title: 'Error', description: 'A customer with this phone number already exists.', variant: 'destructive' });
            return;
        }
        
        const customerData = {
            ...formData,
            openingBalance: parseFloat(formData.openingBalance) || 0,
            creditLimit: parseFloat(formData.creditLimit) || 0,
        };

        onSave(customerData);
        closeDialog();
    };

    return (
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" value={formData.name} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input id="phone" value={formData.phone} onChange={handleChange} required />
                </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={formData.email} onChange={handleChange} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input id="address" value={formData.address} onChange={handleChange} />
            </div>
            <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2 col-span-2">
                    <Label htmlFor="city">City</Label>
                    <Input id="city" value={formData.city} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="openingBalance">Opening Balance</Label>
                    <Input id="openingBalance" type="number" value={formData.openingBalance} onChange={handleChange} />
                </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="creditLimit">Credit Limit</Label>
                <Input id="creditLimit" type="number" value={formData.creditLimit} onChange={handleChange} />
            </div>
            <DialogFooter>
                <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                <Button type="submit" className="gradient-button">Save Customer</Button>
            </DialogFooter>
        </form>
    );
};

const Customers = () => {
  const { data, addCustomer, updateCustomer, deleteCustomer, getCurrencySymbol, settings } = useAppContext();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRows, setSelectedRows] = useState([]);
  const currencySymbol = getCurrencySymbol(settings.currency);

  const filteredCustomers = useMemo(() => {
    return (data.customers || []).filter(c =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone.includes(searchTerm)
    );
  }, [data.customers, searchTerm]);

  const handleSaveCustomer = (customerData) => {
    if (editingCustomer) {
        updateCustomer({ ...customerData, id: editingCustomer.id });
        toast({ title: "Success", description: "Customer updated successfully." });
    } else {
        addCustomer(customerData);
        toast({ title: "Success", description: "Customer added successfully." });
    }
    setEditingCustomer(null);
  };

  const handleDeleteCustomer = (customerId) => {
    deleteCustomer(customerId);
    toast({ title: "Success", description: "Customer deleted successfully." });
  };

  const handleBulkDelete = () => {
    selectedRows.forEach(id => deleteCustomer(id));
    toast({ title: "Success", description: `${selectedRows.length} customers deleted.` });
    setSelectedRows([]);
  };

  const handleSelectRow = (id) => {
    setSelectedRows(prev => prev.includes(id) ? prev.filter(rowId => rowId !== id) : [...prev, id]);
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedRows(filteredCustomers.map(c => c.id));
    } else {
      setSelectedRows([]);
    }
  };

  const exportToPdf = () => {
    const doc = new jsPDF();
    doc.text("Customers Report", 14, 16);
    doc.autoTable({
      head: [['Name', 'Phone', 'Email', 'Credit Limit']],
      body: filteredCustomers.map(c => [c.name, c.phone, c.email, `${currencySymbol}${c.creditLimit.toFixed(2)}`]),
    });
    doc.save('customers.pdf');
  };

  const exportToCsv = () => {
    const headers = ['Name', 'Phone', 'Email', 'Address', 'City', 'Credit Limit'];
    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n" 
      + filteredCustomers.map(c => [c.name, c.phone, c.email, c.address, c.city, c.creditLimit].join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "customers.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <PageShell title="Customers">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Customers</h1>
        <div className="flex gap-2">
            <Button variant="outline" onClick={exportToPdf}><FileDown className="mr-2 h-4 w-4" /> PDF</Button>
            <Button variant="outline" onClick={exportToCsv}><FileDown className="mr-2 h-4 w-4" /> CSV</Button>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                    <Button className="gradient-button" onClick={() => { setEditingCustomer(null); setIsDialogOpen(true); }}>
                        <PlusCircle className="mr-2 h-4 w-4" /> Add Customer
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingCustomer ? 'Edit' : 'Add'} Customer</DialogTitle>
                    </DialogHeader>
                    <CustomerForm customer={editingCustomer} onSave={handleSaveCustomer} closeDialog={() => setIsDialogOpen(false)} />
                </DialogContent>
            </Dialog>
        </div>
      </div>
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>All Customers</CardTitle>
            <div className="flex gap-2 items-center">
                {selectedRows.length > 0 && (
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="destructive"><Trash2 className="mr-2 h-4 w-4" /> Delete ({selectedRows.length})</Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>This will permanently delete {selectedRows.length} customers.</AlertDialogDescription></AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={handleBulkDelete} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                )}
                <div className="relative w-full max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Search by name or phone..." className="pl-9" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase">
                <tr>
                  <th scope="col" className="p-4"><Checkbox onCheckedChange={(checked) => setSelectedRows(checked ? filteredCustomers.map(c => c.id) : [])} checked={selectedRows.length === filteredCustomers.length && filteredCustomers.length > 0} /></th>
                  <th scope="col" className="px-6 py-3">Name</th>
                  <th scope="col" className="px-6 py-3">Phone</th>
                  <th scope="col" className="px-6 py-3">Email</th>
                  <th scope="col" className="px-6 py-3 text-right">Credit Limit</th>
                  <th scope="col" className="px-6 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="border-b border-border/60 hover:bg-accent">
                    <td className="p-4"><Checkbox checked={selectedRows.includes(customer.id)} onCheckedChange={() => handleSelectRow(customer.id)} /></td>
                    <td className="px-6 py-4 font-medium">{customer.name}</td>
                    <td className="px-6 py-4">{customer.phone}</td>
                    <td className="px-6 py-4">{customer.email}</td>
                    <td className="px-6 py-4 text-right">{currencySymbol}{customer.creditLimit.toFixed(2)}</td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center gap-1">
                        <Button variant="ghost" size="icon" onClick={() => navigate(`/customers/${customer.id}/ledger`)}><Eye className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => { setEditingCustomer(customer); setIsDialogOpen(true); }}><Edit className="h-4 w-4" /></Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>This will permanently delete the customer.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteCustomer(customer.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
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
    </PageShell>
  );
};

export default Customers;