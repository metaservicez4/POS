import React, { useState } from 'react';
import PageShell from '@/components/PageShell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Edit, Trash2, Eye, Printer } from 'lucide-react';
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

const ExpenseForm = ({ expense, onSave, closeDialog }) => {
  const [formData, setFormData] = useState(
    expense || {
      date: new Date().toISOString().split('T')[0],
      category: '',
      details: '',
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
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="date" className="text-right">Date</Label>
        <Input id="date" type="date" value={formData.date} onChange={handleChange} className="col-span-3" required />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="category" className="text-right">Category</Label>
        <Input id="category" value={formData.category} onChange={handleChange} className="col-span-3" required />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="details" className="text-right">Details</Label>
        <Input id="details" value={formData.details} onChange={handleChange} className="col-span-3" />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="amount" className="text-right">Amount</Label>
        <Input id="amount" type="number" value={formData.amount} onChange={handleChange} className="col-span-3" required />
      </div>
      <DialogFooter>
        <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
        <Button type="submit" className="gradient-button">Save Expense</Button>
      </DialogFooter>
    </form>
  );
};

const Expenses = () => {
  const { data, addExpense, updateExpense, deleteExpense, settings, getCurrencySymbol } = useAppContext();
  const { toast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const currencySymbol = getCurrencySymbol(settings.currency);

  const handleSaveExpense = (expenseData) => {
    if (selectedExpense && isFormOpen) {
      updateExpense({ ...expenseData, id: selectedExpense.id });
      toast({ title: "Success", description: "Expense updated successfully." });
    } else {
      addExpense(expenseData);
      toast({ title: "Success", description: "Expense added successfully." });
    }
    setSelectedExpense(null);
    setIsFormOpen(false);
  };

  const handleDeleteExpense = (expenseId) => {
    deleteExpense(expenseId);
    toast({ title: "Success", description: "Expense deleted successfully." });
  };

  const handlePrint = (expense) => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.text("Expense Voucher", 105, 20, null, null, "center");
    doc.setFontSize(12);
    doc.text(`Date: ${new Date(expense.date).toLocaleDateString()}`, 20, 40);
    doc.text(`Category: ${expense.category}`, 20, 50);
    doc.text(`Details: ${expense.details}`, 20, 60);
    doc.setFontSize(16);
    doc.text(`Amount: ${currencySymbol}${expense.amount.toFixed(2)}`, 20, 80);
    doc.autoPrint();
    window.open(doc.output('bloburl'), '_blank');
  };

  return (
    <PageShell title="Expenses">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Expenses</h1>
        <Button className="gradient-button" onClick={() => { setSelectedExpense(null); setIsFormOpen(true); }}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Expense
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>All Expenses</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase">
                <tr>
                  <th scope="col" className="px-6 py-3">Date</th>
                  <th scope="col" className="px-6 py-3">Category</th>
                  <th scope="col" className="px-6 py-3">Details</th>
                  <th scope="col" className="px-6 py-3 text-right">Amount</th>
                  <th scope="col" className="px-6 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.expenses.map((expense) => (
                  <tr key={expense.id} className="border-b border-border/60 hover:bg-accent">
                    <td className="px-6 py-4">{new Date(expense.date).toLocaleDateString()}</td>
                    <td className="px-6 py-4">{expense.category}</td>
                    <td className="px-6 py-4">{expense.details}</td>
                    <td className="px-6 py-4 text-right">{currencySymbol}{expense.amount.toFixed(2)}</td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center gap-1">
                        <Button variant="ghost" size="icon" onClick={() => { setSelectedExpense(expense); setIsViewOpen(true); }}><Eye className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => { setSelectedExpense(expense); setIsFormOpen(true); }}><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handlePrint(expense)}><Printer className="h-4 w-4" /></Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>This action cannot be undone. This will permanently delete the expense record.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteExpense(expense.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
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
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{selectedExpense ? 'Edit' : 'Add New'} Expense</DialogTitle>
            <DialogDescription>Record a business expense.</DialogDescription>
          </DialogHeader>
          <ExpenseForm expense={selectedExpense} onSave={handleSaveExpense} closeDialog={() => setIsFormOpen(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Expense Details</DialogTitle></DialogHeader>
          {selectedExpense && (
            <div className="space-y-4 py-4">
              <p><strong>Date:</strong> {new Date(selectedExpense.date).toLocaleDateString()}</p>
              <p><strong>Category:</strong> {selectedExpense.category}</p>
              <p><strong>Details:</strong> {selectedExpense.details}</p>
              <p><strong>Amount:</strong> {currencySymbol}{selectedExpense.amount.toFixed(2)}</p>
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

export default Expenses;