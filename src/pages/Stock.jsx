import React, { useState } from 'react';
import PageShell from '@/components/PageShell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Trash2 } from 'lucide-react';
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
import { useAppContext } from '@/context/AppContext';

const AdjustmentForm = ({ onSave, closeDialog }) => {
    const { data } = useAppContext();
    const [formData, setFormData] = useState({
        productId: '',
        quantity: '',
        type: 'In',
        reason: '',
    });

    const handleChange = (id, value) => {
        setFormData((prev) => ({ ...prev, [id]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const product = data.products.find(p => p.id === parseInt(formData.productId));
        const adjustmentData = {
            ...formData,
            quantity: formData.type === 'In' ? Math.abs(parseInt(formData.quantity)) : -Math.abs(parseInt(formData.quantity)),
            productId: parseInt(formData.productId),
            productName: product ? product.name : 'Unknown',
            date: new Date().toISOString(),
        };
        onSave(adjustmentData);
        closeDialog();
    };

    return (
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
            <div className="space-y-2">
                <Label htmlFor="productId">Product</Label>
                <Select onValueChange={(val) => handleChange('productId', val)} required>
                    <SelectTrigger><SelectValue placeholder="Select a product" /></SelectTrigger>
                    <SelectContent>
                        {data.products.map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.name} (Current Stock: {p.stock})</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="type">Adjustment Type</Label>
                    <Select value={formData.type} onValueChange={(val) => handleChange('type', val)} required>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="In">Stock In</SelectItem>
                            <SelectItem value="Out">Stock Out</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="quantity">Quantity</Label>
                    <Input id="quantity" type="number" value={formData.quantity} onChange={(e) => handleChange('quantity', e.target.value)} required />
                </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="reason">Reason</Label>
                <Input id="reason" value={formData.reason} onChange={(e) => handleChange('reason', e.target.value)} required />
            </div>
            <DialogFooter>
                <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                <Button type="submit" className="gradient-button">Save Adjustment</Button>
            </DialogFooter>
        </form>
    );
};

const Stock = () => {
  const { data, addStockAdjustment, deleteStockAdjustment } = useAppContext();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleSaveAdjustment = (adjustmentData) => {
      addStockAdjustment(adjustmentData);
      toast({ title: 'Success', description: 'Stock adjusted successfully.' });
  };

  const handleDelete = (id) => {
      deleteStockAdjustment(id);
      toast({ title: 'Success', description: 'Stock adjustment deleted.' });
  };

  return (
    <PageShell title="Stock In/Out">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Stock In/Out</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
                <Button className="gradient-button">
                    <PlusCircle className="mr-2 h-4 w-4" /> New Adjustment
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>New Stock Adjustment</DialogTitle>
                    <DialogDescription>Manually adjust product stock levels.</DialogDescription>
                </DialogHeader>
                <AdjustmentForm onSave={handleSaveAdjustment} closeDialog={() => setIsDialogOpen(false)} />
            </DialogContent>
        </Dialog>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Stock Adjustment History</CardTitle>
        </CardHeader>
        <CardContent>
           <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase">
                <tr>
                  <th scope="col" className="px-6 py-3">Date</th>
                  <th scope="col" className="px-6 py-3">Product</th>
                  <th scope="col" className="px-6 py-3">Type</th>
                  <th scope="col" className="px-6 py-3 text-right">Quantity</th>
                   <th scope="col" className="px-6 py-3">Reason</th>
                   <th scope="col" className="px-6 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.stockAdjustments && data.stockAdjustments.map((adj) => (
                  <tr key={adj.id} className="border-b border-border/60 hover:bg-accent">
                    <td className="px-6 py-4">{new Date(adj.date).toLocaleDateString()}</td>
                    <td className="px-6 py-4 font-medium">{adj.productName}</td>
                    <td className="px-6 py-4">
                        <span className={`text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full ${adj.type === 'In' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                            {adj.type}
                        </span>
                    </td>
                    <td className="px-6 py-4 text-right">{adj.quantity}</td>
                    <td className="px-6 py-4">{adj.reason}</td>
                    <td className="px-6 py-4 text-center">
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                    <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleDelete(adj.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </td>
                  </tr>
                ))}
                 {(!data.stockAdjustments || data.stockAdjustments.length === 0) && (
                     <tr>
                        <td colSpan="6" className="text-center p-10 text-muted-foreground">No manual stock adjustments recorded yet.</td>
                    </tr>
                 )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </PageShell>
  );
};

export default Stock;