import React, { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PageShell from '@/components/PageShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Printer, FileDown, ArrowLeft, DollarSign } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';

const QuickPayDialog = ({ customer, onSave, closeDialog }) => {
    const [amount, setAmount] = useState('');
    const { getCurrencySymbol, settings } = useAppContext();
    const currencySymbol = getCurrencySymbol(settings.currency);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(parseFloat(amount));
        closeDialog();
    };

    return (
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
            <div className="space-y-2">
                <Label htmlFor="amount">Payment Amount ({currencySymbol})</Label>
                <Input id="amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} required />
            </div>
            <DialogFooter>
                <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                <Button type="submit" className="gradient-button">Record Payment</Button>
            </DialogFooter>
        </form>
    );
};

const CustomerLedger = () => {
  const { customerId } = useParams();
  const navigate = useNavigate();
  const { data, settings, getCurrencySymbol, addCustomerPayment, getCustomerBalance } = useAppContext();
  const { toast } = useToast();
  const [isPayDialogOpen, setIsPayDialogOpen] = useState(false);

  const customer = useMemo(() => 
    (data.customers || []).find(c => c.id === parseInt(customerId)),
    [data.customers, customerId]
  );
  
  const currencySymbol = getCurrencySymbol(settings.currency);

  const transactions = useMemo(() => {
    if (!customer) return [];
    
    const sales = (data.sales || [])
      .filter(s => s.customerId === customer.id)
      .map(s => ({
        date: s.date,
        details: `Invoice #${s.id}`,
        debit: s.total,
        credit: 0,
      }));

    const payments = (data.customerPayments || [])
        .filter(p => p.customerId === customer.id)
        .map(p => ({
            date: p.date,
            details: p.type === 'Quick Pay' ? 'Quick Payment Received' : `Payment for ${p.reference}`,
            debit: 0,
            credit: p.amount,
        }));

    const allTransactions = [
      { date: new Date(customer.createdAt || 0).toISOString(), details: 'Opening Balance', debit: customer.openingBalance > 0 ? customer.openingBalance : 0, credit: customer.openingBalance < 0 ? Math.abs(customer.openingBalance) : 0 },
      ...sales,
      ...payments
    ].sort((a, b) => new Date(a.date) - new Date(b.date));

    let balance = 0;
    return allTransactions.map(t => {
      balance += t.debit - t.credit;
      return { ...t, balance };
    });
  }, [customer, data.sales, data.customerPayments]);

  const finalBalance = getCustomerBalance(parseInt(customerId));

  const handleQuickPay = (amount) => {
    addCustomerPayment({
        customerId: customer.id,
        amount,
        date: new Date().toISOString(),
        type: 'Quick Pay',
        reference: `QP-${Date.now()}`
    });
    toast({ title: 'Payment Recorded', description: `Received ${currencySymbol}${amount} from ${customer.name}` });
  };

  const exportToPdf = () => {
    const doc = new jsPDF();
    doc.text(`Ledger for ${customer.name}`, 14, 16);
    doc.text(`Final Balance: ${currencySymbol}${finalBalance.toFixed(2)}`, 14, 22);
    doc.autoTable({
      head: [['Date', 'Details', 'Debit', 'Credit', 'Balance']],
      body: transactions.map(t => [
        new Date(t.date).toLocaleDateString(),
        t.details,
        `${currencySymbol}${t.debit.toFixed(2)}`,
        `${currencySymbol}${t.credit.toFixed(2)}`,
        `${currencySymbol}${t.balance.toFixed(2)}`
      ]),
    });
    doc.save(`${customer.name}_ledger.pdf`);
  };

  if (!customer) {
    return (
      <PageShell title="Customer Not Found">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Customer Not Found</h1>
          <Button onClick={() => navigate('/customers')} className="mt-4">Back to Customers</Button>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell title={`Ledger for ${customer.name}`}>
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => navigate('/customers')}>
                <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
                <h1 className="text-3xl font-bold">{customer.name}'s Ledger</h1>
                <p className="text-muted-foreground">{customer.phone}</p>
            </div>
        </div>
        <div className="flex gap-2">
            <Dialog open={isPayDialogOpen} onOpenChange={setIsPayDialogOpen}>
                <DialogTrigger asChild>
                    <Button className="gradient-button"><DollarSign className="mr-2 h-4 w-4" /> Quick Pay</Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Quick Payment for {customer.name}</DialogTitle>
                    </DialogHeader>
                    <QuickPayDialog customer={customer} onSave={handleQuickPay} closeDialog={() => setIsPayDialogOpen(false)} />
                </DialogContent>
            </Dialog>
            <Button variant="outline" onClick={exportToPdf}><FileDown className="mr-2 h-4 w-4" /> PDF</Button>
            <Button variant="outline" onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" /> Print</Button>
        </div>
      </div>
      <Card className="mb-6">
        <CardHeader>
            <CardTitle>Current Balance</CardTitle>
        </CardHeader>
        <CardContent>
            <p className="text-3xl font-bold">{currencySymbol}{finalBalance.toFixed(2)}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase">
                <tr>
                  <th scope="col" className="px-6 py-3">Date</th>
                  <th scope="col" className="px-6 py-3">Details</th>
                  <th scope="col" className="px-6 py-3 text-right">Debit</th>
                  <th scope="col" className="px-6 py-3 text-right">Credit</th>
                  <th scope="col" className="px-6 py-3 text-right">Balance</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t, index) => (
                  <tr key={index} className="border-b border-border/60 hover:bg-accent">
                    <td className="px-6 py-4">{new Date(t.date).toLocaleDateString()}</td>
                    <td className="px-6 py-4 font-medium">{t.details}</td>
                    <td className="px-6 py-4 text-right text-red-400">{t.debit > 0 ? `${currencySymbol}${t.debit.toFixed(2)}` : '-'}</td>
                    <td className="px-6 py-4 text-right text-green-400">{t.credit > 0 ? `${currencySymbol}${t.credit.toFixed(2)}` : '-'}</td>
                    <td className="px-6 py-4 text-right font-bold">{currencySymbol}{t.balance.toFixed(2)}</td>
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

export default CustomerLedger;