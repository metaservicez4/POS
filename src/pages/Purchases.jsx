import React, { useState } from 'react';
import PageShell from '@/components/PageShell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Eye, Printer, Edit, Trash2 } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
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
import jsPDF from 'jspdf';

const PurchaseForm = ({ purchase, onSave, closeDialog }) => {
    const [formData, setFormData] = useState(
        purchase || {
            date: new Date().toISOString().split('T')[0],
            supplier: '',
            total: '',
        }
    );

    const handleChange = (e) => {
        const { id, value } = e.target;
        setFormData((prev) => ({ ...prev, [id]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ ...formData, total: parseFloat(formData.total) });
        closeDialog();
    };

    return (
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
            <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input id="date" type="date" value={formData.date} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
                <Label htmlFor="supplier">Supplier</Label>
                <Input id="supplier" value={formData.supplier} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
                <Label htmlFor="total">Total Amount</Label>
                <Input id="total" type="number" value={formData.total} onChange={handleChange} required />
            </div>
            <DialogFooter>
                <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                <Button type="submit" className="gradient-button">Save Purchase</Button>
            </DialogFooter>
        </form>
    );
};

const Purchases = () => {
  const { data, addPurchase, updatePurchase, deletePurchase, settings, getCurrencySymbol } = useAppContext();
  const { toast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const currencySymbol = getCurrencySymbol(settings.currency);

  const handleSavePurchase = (purchaseData) => {
    if (selectedPurchase && isFormOpen) {
        updatePurchase({ ...purchaseData, id: selectedPurchase.id });
        toast({ title: "Success", description: "Purchase updated successfully." });
    } else {
        addPurchase(purchaseData);
        toast({ title: "Success", description: "Purchase created successfully." });
    }
    setSelectedPurchase(null);
    setIsFormOpen(false);
  };

  const handleDeletePurchase = (purchaseId) => {
    deletePurchase(purchaseId);
    toast({ title: "Success", description: "Purchase deleted successfully." });
  };

  const handlePrint = (purchase) => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.text("Purchase Order", 105, 20, null, null, "center");
    doc.setFontSize(12);
    doc.text(`Order ID: ${purchase.id}`, 20, 40);
    doc.text(`Date: ${new Date(purchase.date).toLocaleDateString()}`, 20, 50);
    doc.text(`Supplier: ${purchase.supplier}`, 20, 60);
    doc.setFontSize(16);
    doc.text(`Total: ${currencySymbol}${purchase.total.toFixed(2)}`, 20, 80);
    doc.autoPrint();
    window.open(doc.output('bloburl'), '_blank');
  };

  const totalPurchaseAmount = data.purchases.reduce((sum, p) => sum + p.total, 0);
  const purchaseReturnsAmount = (data.purchaseReturns || []).reduce((sum, r) => sum + r.amount, 0);
  const netPurchaseAmount = totalPurchaseAmount - purchaseReturnsAmount;

  return (
    <PageShell title="Purchases">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Purchases</h1>
        <Button className="gradient-button" onClick={() => { setSelectedPurchase(null); setIsFormOpen(true); }}>
            <PlusCircle className="mr-2 h-4 w-4" /> Create Purchase
        </Button>
      </div>
      
      <div className="grid gap-6 md:grid-cols-3 mb-6">
        <Card>
          <CardHeader><CardTitle>Total Purchase</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{currencySymbol}{totalPurchaseAmount.toFixed(2)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Purchase Returns</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{currencySymbol}{purchaseReturnsAmount.toFixed(2)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Net Purchase</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{currencySymbol}{netPurchaseAmount.toFixed(2)}</p></CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Purchase Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase">
                <tr>
                  <th scope="col" className="px-6 py-3">Order ID</th>
                  <th scope="col" className="px-6 py-3">Date</th>
                  <th scope="col" className="px-6 py-3">Supplier</th>
                  <th scope="col" className="px-6 py-3">Status</th>
                  <th scope="col" className="px-6 py-3 text-right">Total</th>
                  <th scope="col" className="px-6 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.purchases.map((purchase) => (
                  <tr key={purchase.id} className="border-b border-border/60 hover:bg-accent">
                    <td className="px-6 py-4 font-medium">{purchase.id}</td>
                    <td className="px-6 py-4">{new Date(purchase.date).toLocaleDateString()}</td>
                    <td className="px-6 py-4">{purchase.supplier}</td>
                    <td className="px-6 py-4"><span className="bg-green-500/20 text-green-400 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full">Received</span></td>
                    <td className="px-6 py-4 text-right">{currencySymbol}{purchase.total.toFixed(2)}</td>
                    <td className="px-6 py-4 text-center">
                       <div className="flex justify-center gap-1">
                        <Button variant="ghost" size="icon" onClick={() => { setSelectedPurchase(purchase); setIsViewOpen(true); }}><Eye className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => { setSelectedPurchase(purchase); setIsFormOpen(true); }}><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handlePrint(purchase)}><Printer className="h-4 w-4" /></Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>This will permanently delete the purchase record.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeletePurchase(purchase.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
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

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>{selectedPurchase ? 'Edit' : 'Create'} Purchase</DialogTitle>
                <DialogDescription>Fill in the details for the purchase order.</DialogDescription>
            </DialogHeader>
            <PurchaseForm purchase={selectedPurchase} onSave={handleSavePurchase} closeDialog={() => setIsFormOpen(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Purchase Order Details</DialogTitle></DialogHeader>
          {selectedPurchase && (
            <div className="space-y-4 py-4">
              <p><strong>Order ID:</strong> {selectedPurchase.id}</p>
              <p><strong>Date:</strong> {new Date(selectedPurchase.date).toLocaleDateString()}</p>
              <p><strong>Supplier:</strong> {selectedPurchase.supplier}</p>
              <p><strong>Total:</strong> {currencySymbol}{selectedPurchase.total.toFixed(2)}</p>
              <p><strong>Status:</strong> Received</p>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setIsViewOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
};

export default Purchases;