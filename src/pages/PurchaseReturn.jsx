import React, { useState } from 'react';
import PageShell from '@/components/PageShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Edit, Trash2, Eye, Printer } from 'lucide-react';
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
import { useAppContext } from '@/context/AppContext';

const ReturnForm = ({ onSave, closeDialog, returnToEdit }) => {
    const { data, getCurrencySymbol, settings } = useAppContext();
    const currencySymbol = getCurrencySymbol(settings.currency);
    const [formData, setFormData] = useState(
        returnToEdit || {
            date: new Date().toISOString().split('T')[0],
            purchaseId: '',
            reason: '',
            amount: '',
        }
    );

    const handleChange = (e) => {
        const { id, value } = e.target;
        setFormData((prev) => ({ ...prev, [id]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ ...formData, amount: parseFloat(formData.amount) });
        closeDialog();
    };

    return (
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
            <div className="space-y-2">
                <Label htmlFor="purchaseId">Original Purchase ID</Label>
                <Input id="purchaseId" value={formData.purchaseId} onChange={handleChange} placeholder="PO-123456" required />
            </div>
             <div className="space-y-2">
                <Label htmlFor="amount">Return Amount ({currencySymbol})</Label>
                <Input id="amount" type="number" value={formData.amount} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
                <Label htmlFor="reason">Reason for Return</Label>
                <Input id="reason" value={formData.reason} onChange={handleChange} required />
            </div>
            <DialogFooter>
                <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                <Button type="submit" className="gradient-button">Process Return</Button>
            </DialogFooter>
        </form>
    );
};

const PurchaseReturn = () => {
  const { data, addPurchaseReturn, updatePurchaseReturn, deletePurchaseReturn, getCurrencySymbol, settings } = useAppContext();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingReturn, setEditingReturn] = useState(null);
  const currencySymbol = getCurrencySymbol(settings.currency);

  const handleSaveReturn = (returnData) => {
      if (editingReturn) {
          updatePurchaseReturn({ ...returnData, id: editingReturn.id });
          toast({ title: 'Success', description: 'Purchase return updated successfully.' });
      } else {
          addPurchaseReturn(returnData);
          toast({ title: 'Success', description: 'Purchase return processed successfully.' });
      }
      setEditingReturn(null);
  };

  const handleDelete = (returnId) => {
      deletePurchaseReturn(returnId);
      toast({ title: 'Success', description: 'Purchase return deleted.' });
  };

  return (
    <PageShell title="Purchase Returns">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Purchase Returns</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
                <Button className="gradient-button" onClick={() => { setEditingReturn(null); setIsDialogOpen(true); }}>
                    <PlusCircle className="mr-2 h-4 w-4" /> New Return
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{editingReturn ? 'Edit' : 'New'} Purchase Return</DialogTitle>
                    <DialogDescription>Create or edit a purchase return record.</DialogDescription>
                </DialogHeader>
                <ReturnForm onSave={handleSaveReturn} closeDialog={() => setIsDialogOpen(false)} returnToEdit={editingReturn} />
            </DialogContent>
        </Dialog>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>All Purchase Returns</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase">
                <tr>
                  <th scope="col" className="px-6 py-3">Return ID</th>
                  <th scope="col" className="px-6 py-3">Date</th>
                  <th scope="col" className="px-6 py-3">Original PO</th>
                  <th scope="col" className="px-6 py-3">Reason</th>
                  <th scope="col" className="px-6 py-3 text-right">Amount</th>
                  <th scope="col" className="px-6 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.purchaseReturns && data.purchaseReturns.map((pr) => (
                  <tr key={pr.id} className="border-b border-border/60 hover:bg-accent">
                    <td className="px-6 py-4 font-medium">{pr.id}</td>
                    <td className="px-6 py-4">{new Date(pr.date).toLocaleDateString()}</td>
                    <td className="px-6 py-4">{pr.purchaseId}</td>
                    <td className="px-6 py-4">{pr.reason}</td>
                    <td className="px-6 py-4 text-right">{currencySymbol}{pr.amount.toFixed(2)}</td>
                    <td className="px-6 py-4 text-center">
                        <div className="flex justify-center gap-1">
                            <Button variant="ghost" size="icon" onClick={() => { setEditingReturn(pr); setIsDialogOpen(true); }}><Edit className="h-4 w-4" /></Button>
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
                                        <AlertDialogAction onClick={() => handleDelete(pr.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </div>
                    </td>
                  </tr>
                ))}
                 {(!data.purchaseReturns || data.purchaseReturns.length === 0) && (
                     <tr>
                        <td colSpan="6" className="text-center p-10 text-muted-foreground">No purchase returns recorded yet.</td>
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

export default PurchaseReturn;