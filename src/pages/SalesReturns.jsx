import React, { useState } from 'react';
import PageShell from '@/components/PageShell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Trash2, Eye, Printer, Edit } from 'lucide-react';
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

const ReturnForm = ({ onSave, closeDialog }) => {
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        saleId: '',
        reason: '',
        amount: '',
    });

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
                <Label htmlFor="saleId">Original Invoice ID</Label>
                <Input id="saleId" value={formData.saleId} onChange={handleChange} placeholder="INV-0001" required />
            </div>
             <div className="space-y-2">
                <Label htmlFor="amount">Return Amount</Label>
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


const SalesReturns = () => {
  const { data, addSalesReturn, deleteSalesReturn, getCurrencySymbol, settings } = useAppContext();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedReturn, setSelectedReturn] = useState(null);
  const currencySymbol = getCurrencySymbol(settings.currency);

  const handleAddReturn = (returnData) => {
    addSalesReturn(returnData);
    toast({ title: 'Success', description: 'Sales return created successfully.' });
  };
  
  const handleDeleteReturn = (returnId) => {
      deleteSalesReturn(returnId);
      toast({ title: 'Success', description: 'Sales return deleted.' });
  };

  const handlePrint = (sReturn) => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.text("Sales Return Voucher", 105, 20, null, null, "center");
    doc.setFontSize(12);
    doc.text(`Return ID: ${sReturn.id}`, 20, 40);
    doc.text(`Date: ${new Date(sReturn.date).toLocaleDateString()}`, 20, 50);
    doc.text(`Original Invoice: ${sReturn.saleId}`, 20, 60);
    doc.text(`Reason: ${sReturn.reason}`, 20, 70);
    doc.setFontSize(16);
    doc.text(`Amount: ${currencySymbol}${sReturn.amount.toFixed(2)}`, 20, 90);
    doc.autoPrint();
    window.open(doc.output('bloburl'), '_blank');
  };

  return (
    <PageShell title="Sales Returns">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Sales Returns</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gradient-button" onClick={() => setIsDialogOpen(true)}>
              <PlusCircle className="mr-2 h-4 w-4" /> New Return
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New Sales Return</DialogTitle>
              <DialogDescription>Process a new sales return.</DialogDescription>
            </DialogHeader>
            <ReturnForm onSave={handleAddReturn} closeDialog={() => setIsDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>All Sales Returns</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase">
                <tr>
                  <th scope="col" className="px-6 py-3">Return ID</th>
                  <th scope="col" className="px-6 py-3">Date</th>
                  <th scope="col" className="px-6 py-3">Original Invoice</th>
                  <th scope="col" className="px-6 py-3 text-right">Amount</th>
                  <th scope="col" className="px-6 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.salesReturns.length > 0 ? data.salesReturns.map((sReturn) => (
                  <tr key={sReturn.id} className="border-b border-border/60 hover:bg-accent">
                    <td className="px-6 py-4 font-medium">{sReturn.id}</td>
                    <td className="px-6 py-4">{new Date(sReturn.date).toLocaleDateString()}</td>
                    <td className="px-6 py-4">{sReturn.saleId}</td>
                    <td className="px-6 py-4 text-right">{currencySymbol}{sReturn.amount.toFixed(2)}</td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center gap-1">
                          <Button variant="ghost" size="icon" onClick={() => { setSelectedReturn(sReturn); setIsViewOpen(true); }}><Eye className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => handlePrint(sReturn)}><Printer className="h-4 w-4" /></Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                    <AlertDialogDescription>This will permanently delete the sales return.</AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleDeleteReturn(sReturn.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="5" className="text-center p-10 text-muted-foreground">No sales returns recorded yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Sales Return Details</DialogTitle></DialogHeader>
          {selectedReturn && (
            <div className="space-y-4 py-4">
              <p><strong>Return ID:</strong> {selectedReturn.id}</p>
              <p><strong>Date:</strong> {new Date(selectedReturn.date).toLocaleDateString()}</p>
              <p><strong>Original Invoice:</strong> {selectedReturn.saleId}</p>
              <p><strong>Reason:</strong> {selectedReturn.reason}</p>
              <p><strong>Amount:</strong> {currencySymbol}{selectedReturn.amount.toFixed(2)}</p>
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

export default SalesReturns;