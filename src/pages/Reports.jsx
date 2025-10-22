import React, { useState } from 'react';
import PageShell from '@/components/PageShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, ShoppingCart, Undo, Package, CreditCard, Printer, FileDown, Book, Contact } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { useAppContext } from '@/context/AppContext';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const ReportCard = ({ title, icon: Icon, onClick }) => (
  <Card className="hover:border-primary transition-all">
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      <Icon className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent>
      <div className="flex gap-2">
        <Button variant="link" className="p-0 h-auto" onClick={() => onClick('print')}>
            <Printer className="mr-1 h-4 w-4" /> Print
        </Button>
        <Button variant="link" className="p-0 h-auto" onClick={() => onClick('pdf')}>
            <FileDown className="mr-1 h-4 w-4" /> PDF
        </Button>
      </div>
    </CardContent>
  </Card>
);

const Reports = () => {
  const { toast } = useToast();
  const { data, settings, getCurrencySymbol } = useAppContext();
  const currencySymbol = getCurrencySymbol(settings.currency);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  const handleDateChange = (e) => {
    setDateRange(prev => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const filterByDate = (items) => {
    if (!dateRange.start || !dateRange.end) return items;
    const startDate = new Date(dateRange.start);
    const endDate = new Date(dateRange.end);
    endDate.setHours(23, 59, 59, 999); // Include the whole end day
    return items.filter(item => {
        const itemDate = new Date(item.date);
        return itemDate >= startDate && itemDate <= endDate;
    });
  };

  const generatePdf = (title, head, body, footer) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text(title, 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    const dateInfo = dateRange.start && dateRange.end ? `From: ${dateRange.start} To: ${dateRange.end}` : `Generated on: ${new Date().toLocaleDateString()}`;
    doc.text(dateInfo, 14, 30);

    let startY = 35;
    if (footer) {
        startY = 55;
        doc.setFontSize(11);
        doc.text(`Total Debit: ${footer.totalDebit}`, 14, 39);
        doc.text(`Total Credit: ${footer.totalCredit}`, 14, 46);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text(`Net Balance: ${footer.netBalance}`, 14, 53);
        doc.setFont('helvetica', 'normal');
        startY = 60;
    }

    doc.autoTable({ startY, head, body, theme: 'striped', headStyles: { fillColor: [30, 144, 255] } });
    return doc;
  };

  const handleReportAction = (reportType, action) => {
    let doc;
    switch (reportType) {
        case 'Sales Report': {
            const head = [['ID', 'Date', 'Customer', 'Total']];
            const body = filterByDate(data.sales).map(s => [s.id, new Date(s.date).toLocaleDateString(), s.customer, `${currencySymbol}${s.total.toFixed(2)}`]);
            doc = generatePdf('Sales Report', head, body);
            break;
        }
        case 'Sales by Customer': {
            const salesByCustomer = filterByDate(data.sales).reduce((acc, sale) => {
                const customerName = sale.customer || 'Walk-in Customer';
                if (!acc[customerName]) { acc[customerName] = { total: 0, count: 0 }; }
                acc[customerName].total += sale.total;
                acc[customerName].count += 1;
                return acc;
            }, {});
            const head = [['Customer', 'Total Sales', 'No. of Invoices']];
            const body = Object.entries(salesByCustomer).map(([name, { total, count }]) => [name, `${currencySymbol}${total.toFixed(2)}`, count]);
            doc = generatePdf('Sales by Customer Report', head, body);
            break;
        }
        case 'Purchases Report': {
            const head = [['ID', 'Date', 'Supplier', 'Total']];
            const body = filterByDate(data.purchases).map(p => [p.id, new Date(p.date).toLocaleDateString(), p.supplier, `${currencySymbol}${p.total.toFixed(2)}`]);
            doc = generatePdf('Purchases Report', head, body);
            break;
        }
        case 'Expenses Report': {
            const head = [['Date', 'Category', 'Details', 'Amount']];
            const body = filterByDate(data.expenses).map(e => [new Date(e.date).toLocaleDateString(), e.category, e.details, `${currencySymbol}${e.amount.toFixed(2)}`]);
            doc = generatePdf('Expenses Report', head, body);
            break;
        }
        case 'Stock Report': {
            const head = [['SKU', 'Product Name', 'Category', 'Stock']];
            const body = data.products.map(p => [p.sku, p.name, p.category, p.stock]);
            doc = generatePdf('Stock Report', head, body);
            break;
        }
        case 'Returns Report': {
            const head = [['Return ID', 'Date', 'Original Invoice', 'Amount']];
            const body = filterByDate(data.salesReturns).map(sr => [sr.id, new Date(sr.date).toLocaleDateString(), sr.saleId, `${currencySymbol}${sr.amount.toFixed(2)}`]);
            doc = generatePdf('Sales Returns Report', head, body);
            break;
        }
        case 'Journal & Ledger': {
            const salesEntries = filterByDate(data.sales).map(s => ({ date: s.date, account: 'Sales Revenue', details: `Sale ${s.id}`, debit: 0, credit: s.total }));
            const expensesEntries = filterByDate(data.expenses).map(e => ({ date: e.date, account: 'Expenses', details: `${e.category}: ${e.details}`, debit: e.amount, credit: 0 }));
            const journalEntries = [...salesEntries, ...expensesEntries].sort((a, b) => new Date(a.date) - new Date(b.date));
            const totalDebit = journalEntries.reduce((sum, entry) => sum + entry.debit, 0);
            const totalCredit = journalEntries.reduce((sum, entry) => sum + entry.credit, 0);
            const netBalance = totalCredit - totalDebit;
            const head = [['Date', 'Account', 'Details', 'Debit', 'Credit']];
            const body = journalEntries.map(j => [new Date(j.date).toLocaleDateString(), j.account, j.details, j.debit > 0 ? `${currencySymbol}${j.debit.toFixed(2)}` : '-', j.credit > 0 ? `${currencySymbol}${j.credit.toFixed(2)}` : '-']);
            const footerData = { totalDebit: `${currencySymbol}${totalDebit.toFixed(2)}`, totalCredit: `${currencySymbol}${totalCredit.toFixed(2)}`, netBalance: `${currencySymbol}${netBalance.toFixed(2)}` };
            doc = generatePdf('Journal & Ledger Report', head, body, footerData);
            break;
        }
        default:
            toast({ title: 'Feature Not Implemented', description: "This report isn't implemented yet.", variant: 'destructive' });
            return;
    }

    if (action === 'pdf') {
        doc.save(`${reportType.toLowerCase().replace(/ /g, '_')}.pdf`);
    } else if (action === 'print') {
        doc.autoPrint();
        window.open(doc.output('bloburl'), '_blank');
    }
  };

  const reportTypes = [
    { title: 'Sales Report', icon: FileText },
    { title: 'Sales by Customer', icon: Contact },
    { title: 'Purchases Report', icon: ShoppingCart },
    { title: 'Returns Report', icon: Undo },
    { title: 'Stock Report', icon: Package },
    { title: 'Expenses Report', icon: CreditCard },
    { title: 'Journal & Ledger', icon: Book },
  ];

  return (
    <PageShell title="Reports">
      <h1 className="text-3xl font-bold mb-6">Reports</h1>
      <Card className="mb-6">
        <CardHeader><CardTitle>Filter by Date</CardTitle></CardHeader>
        <CardContent className="flex gap-4 items-end">
            <div className="space-y-2"><Label htmlFor="start">Start Date</Label><Input id="start" type="date" value={dateRange.start} onChange={handleDateChange} /></div>
            <div className="space-y-2"><Label htmlFor="end">End Date</Label><Input id="end" type="date" value={dateRange.end} onChange={handleDateChange} /></div>
            <Button onClick={() => setDateRange({ start: '', end: '' })}>Clear</Button>
        </CardContent>
      </Card>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {reportTypes.map(report => (
          <ReportCard key={report.title} title={report.title} icon={report.icon} onClick={(action) => handleReportAction(report.title, action)} />
        ))}
      </div>
    </PageShell>
  );
};

export default Reports;