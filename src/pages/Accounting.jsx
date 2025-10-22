import React from 'react';
import PageShell from '@/components/PageShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppContext } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Printer, FileDown } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const Accounting = () => {
  const { data, settings, getCurrencySymbol } = useAppContext();
  const currencySymbol = getCurrencySymbol(settings.currency);

  // Link sales and expenses to journal
  const salesEntries = data.sales.map(s => ({
    id: `s-${s.id}`,
    date: s.date,
    account: 'Sales Revenue',
    details: `Sale ${s.id}`,
    debit: 0,
    credit: s.total,
  }));

  const expensesEntries = data.expenses.map(e => ({
    id: `e-${e.id}`,
    date: e.date,
    account: 'Expenses',
    details: `${e.category}: ${e.details}`,
    debit: e.amount,
    credit: 0,
  }));
  
  const journalEntries = [...salesEntries, ...expensesEntries].sort((a, b) => new Date(a.date) - new Date(b.date));

  const totalDebit = journalEntries.reduce((sum, entry) => sum + entry.debit, 0);
  const totalCredit = journalEntries.reduce((sum, entry) => sum + entry.credit, 0);
  const netBalance = totalCredit - totalDebit;

  const handlePrint = (action) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Journal & Ledger Report', 14, 22);
    
    doc.setFontSize(11);
    doc.text(`Total Debit: ${currencySymbol}${totalDebit.toFixed(2)}`, 14, 32);
    doc.text(`Total Credit: ${currencySymbol}${totalCredit.toFixed(2)}`, 14, 39);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`Net Balance: ${currencySymbol}${netBalance.toFixed(2)}`, 14, 48);
    doc.setFont('helvetica', 'normal');


    const head = [['Date', 'Account', 'Details', 'Debit', 'Credit']];
    const body = journalEntries.map(entry => [
        new Date(entry.date).toLocaleDateString(),
        entry.account,
        entry.details,
        entry.debit > 0 ? `${currencySymbol}${entry.debit.toFixed(2)}` : '-',
        entry.credit > 0 ? `${currencySymbol}${entry.credit.toFixed(2)}` : '-',
    ]);

    doc.autoTable({
        startY: 55,
        head,
        body,
        theme: 'striped',
        headStyles: { fillColor: [30, 144, 255] },
    });

    if (action === 'pdf') {
        doc.save('journal_ledger_report.pdf');
    } else {
        doc.autoPrint();
        window.open(doc.output('bloburl'), '_blank');
    }
  };


  return (
    <PageShell title="Journal & Ledger">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Journal & Ledger</h1>
        <div className="flex gap-2">
            <Button variant="outline" onClick={() => handlePrint('print')}><Printer className="mr-2 h-4 w-4" /> Print</Button>
            <Button onClick={() => handlePrint('pdf')}><FileDown className="mr-2 h-4 w-4" /> Download PDF</Button>
        </div>
      </div>
      
      <div className="grid gap-6 md:grid-cols-3 mb-6">
        <Card>
            <CardHeader><CardTitle>Total Debit</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold text-red-400">{currencySymbol}{totalDebit.toFixed(2)}</p></CardContent>
        </Card>
        <Card>
            <CardHeader><CardTitle>Total Credit</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold text-green-400">{currencySymbol}{totalCredit.toFixed(2)}</p></CardContent>
        </Card>
        <Card>
            <CardHeader><CardTitle>Net Balance</CardTitle></CardHeader>
            <CardContent>
                <p className={`text-2xl font-bold ${netBalance >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {currencySymbol}{netBalance.toFixed(2)}
                </p>
            </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>General Journal</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase">
                <tr>
                  <th scope="col" className="px-6 py-3">Date</th>
                  <th scope="col" className="px-6 py-3">Account</th>
                  <th scope="col" className="px-6 py-3">Details</th>
                  <th scope="col" className="px-6 py-3 text-right">Debit</th>
                  <th scope="col" className="px-6 py-3 text-right">Credit</th>
                </tr>
              </thead>
              <tbody>
                {journalEntries.map((entry) => (
                  <tr key={entry.id} className="border-b border-border/60 hover:bg-accent">
                    <td className="px-6 py-4">{new Date(entry.date).toLocaleDateString()}</td>
                    <td className="px-6 py-4 font-medium">{entry.account}</td>
                    <td className="px-6 py-4 text-muted-foreground">{entry.details}</td>
                    <td className="px-6 py-4 text-right">{entry.debit > 0 ? `${currencySymbol}${entry.debit.toFixed(2)}` : '-'}</td>
                    <td className="px-6 py-4 text-right">{entry.credit > 0 ? `${currencySymbol}${entry.credit.toFixed(2)}` : '-'}</td>
                  </tr>
                ))}
                {journalEntries.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center p-10 text-muted-foreground">No journal entries found.</td>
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

export default Accounting;