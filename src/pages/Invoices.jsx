import React, { useState, useMemo } from 'react';
import PageShell from '@/components/PageShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Edit, Trash2, Printer, CheckCircle, XCircle, Search, Receipt } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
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
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from '@/components/ui/command';
import { Checkbox } from '@/components/ui/checkbox';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import PrintReceipt from './PrintReceipt';

const InvoiceForm = ({ invoice, onSave, closeDialog }) => {
    const { data, settings, getCurrencySymbol } = useAppContext();
    const { users } = useAuth();
    const currencySymbol = getCurrencySymbol(settings.currency);
    const [formData, setFormData] = useState(
        invoice || {
            customer: '',
            customerPhone: '',
            customerAddress: '',
            date: new Date().toISOString().split('T')[0],
            salesman: '',
            items: [],
            discount: 0,
            tax: 5,
            paymentMethod: 'Cash',
            status: 'Unpaid',
            note: '',
        }
    );
    const [openProductSearch, setOpenProductSearch] = useState(false);

    const handleAddItem = (productId) => {
        const product = data.products.find(p => p.id === productId);
        if (product && !formData.items.find(i => i.productId === product.id)) {
            const itemToAdd = {
                productId: product.id,
                name: product.name,
                quantity: 1,
                price: product.salePrice,
                saleBy: product.saleBy,
                total: product.salePrice,
            };

            if (product.saleBy === 'Weight') {
                itemToAdd.quantity = 1;
            }
            
            setFormData(prev => ({
                ...prev,
                items: [...prev.items, itemToAdd]
            }));
        }
        setOpenProductSearch(false);
    };

    const handleItemChange = (productId, field, value) => {
        setFormData(prev => ({
            ...prev,
            items: prev.items.map(item => {
                if (item.productId === productId) {
                    const newItem = { ...item, [field]: value };
                    newItem.total = newItem.quantity * newItem.price;
                    return newItem;
                }
                return item;
            })
        }));
    };

    const subtotal = useMemo(() => formData.items.reduce((acc, item) => acc + item.total, 0), [formData.items]);
    const total = useMemo(() => {
        const discounted = subtotal * (1 - formData.discount / 100);
        return discounted * (1 + formData.tax / 100);
    }, [subtotal, formData.discount, formData.tax]);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ ...formData, subtotal, total, taxAmount: total - (subtotal * (1 - formData.discount / 100)), paidAmount: total });
        closeDialog();
    };

    return (
        <form onSubmit={handleSubmit} className="grid gap-4 py-4 max-h-[80vh] overflow-y-auto pr-2">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="customer">Customer Name</Label>
                    <Input id="customer" value={formData.customer} onChange={e => setFormData(p => ({...p, customer: e.target.value}))} required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="customerPhone">Customer Phone</Label>
                    <Input id="customerPhone" value={formData.customerPhone} onChange={e => setFormData(p => ({...p, customerPhone: e.target.value}))} />
                </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="customerAddress">Customer Address</Label>
                <Input id="customerAddress" value={formData.customerAddress} onChange={e => setFormData(p => ({...p, customerAddress: e.target.value}))} />
            </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="date">Invoice Date</Label>
                    <Input id="date" type="date" value={formData.date} onChange={e => setFormData(p => ({...p, date: e.target.value}))} required />
                </div>
                <div className="space-y-2">
                    <Label>Salesman / Manager</Label>
                    <Select value={formData.salesman} onValueChange={val => setFormData(p => ({ ...p, salesman: val }))}>
                        <SelectTrigger><SelectValue placeholder="Select a user" /></SelectTrigger>
                        <SelectContent>
                            {users.filter(u => u.role !== 'Admin').map(u => <SelectItem key={u.id} value={u.name}>{u.name} ({u.role})</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <Card>
                <CardHeader><CardTitle className="text-base">Products</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                    <Popover open={openProductSearch} onOpenChange={setOpenProductSearch}>
                        <PopoverTrigger asChild>
                            <Button variant="outline" role="combobox" aria-expanded={openProductSearch} className="w-full justify-between">
                                Select product to add...
                                <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                            <Command>
                                <CommandInput placeholder="Search product..." />
                                <CommandEmpty>No product found.</CommandEmpty>
                                <CommandGroup>
                                    {data.products.map((product) => (
                                        <CommandItem key={product.id} onSelect={() => handleAddItem(product.id)}>
                                            {product.name}
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            </Command>
                        </PopoverContent>
                    </Popover>

                    {formData.items.map(item => (
                        <div key={item.productId} className="flex items-center gap-2">
                            <span className="flex-grow">{item.name}</span>
                            <Input type="number" min="0.01" step="0.01" value={item.quantity} onChange={e => handleItemChange(item.productId, 'quantity', parseFloat(e.target.value) || 1)} className="w-20" placeholder={item.saleBy === 'Weight' ? 'kg/m' : 'Qty'}/>
                            <Input type="number" min="0" step="0.01" value={item.price} onChange={e => handleItemChange(item.productId, 'price', parseFloat(e.target.value) || 0)} className="w-24" />
                            <Button type="button" variant="ghost" size="icon" onClick={() => setFormData(p => ({...p, items: p.items.filter(i => i.productId !== item.productId)}))}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </div>
                    ))}
                </CardContent>
            </Card>

            <div className="space-y-2">
                <Label htmlFor="note">Note</Label>
                <Textarea id="note" value={formData.note} onChange={e => setFormData(p => ({...p, note: e.target.value}))} placeholder="Add any special instructions for the invoice..." />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="discount">Discount (%)</Label>
                    <Input id="discount" type="number" value={formData.discount} onChange={e => setFormData(p => ({...p, discount: parseFloat(e.target.value) || 0}))} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="tax">Tax (%)</Label>
                    <Input id="tax" type="number" value={formData.tax} onChange={e => setFormData(p => ({...p, tax: parseFloat(e.target.value) || 0}))} />
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label>Payment Method</Label>
                    <Select value={formData.paymentMethod} onValueChange={val => setFormData(p => ({...p, paymentMethod: val}))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Cash">Cash</SelectItem>
                            <SelectItem value="Card">Card</SelectItem>
                            <SelectItem value="Bank">Bank Transfer</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label>Status</Label>
                    <Select value={formData.status} onValueChange={val => setFormData(p => ({...p, status: val}))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Paid">Paid</SelectItem>
                            <SelectItem value="Unpaid">Unpaid</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <p className="text-right font-bold text-lg">Total: {currencySymbol}{total.toFixed(2)}</p>
            <DialogFooter>
                <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                <Button type="submit" className="gradient-button">Save Invoice</Button>
            </DialogFooter>
        </form>
    );
};

const Invoices = () => {
  const { data, settings, addSale, updateSale, deleteSale, getCurrencySymbol } = useAppContext();
  const { toast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [receiptData, setReceiptData] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRows, setSelectedRows] = useState([]);
  const currencySymbol = getCurrencySymbol(settings.currency);

  const filteredSales = useMemo(() => {
    return (data.sales || []).filter(s =>
      s.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.customer.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [data.sales, searchTerm]);

  const totalSales = data.sales.reduce((sum, s) => sum + s.total, 0);
  const salesReturns = data.salesReturns.reduce((sum, r) => sum + r.amount, 0);
  const netSales = totalSales - salesReturns;
  
  const estimatedProfit = useMemo(() => {
    const salesProfit = data.sales.reduce((profit, sale) => {
        const costOfGoods = sale.items.reduce((cost, item) => {
            const product = data.products.find(p => p.id === item.productId);
            return cost + (product ? product.purchasePrice * item.quantity : 0);
        }, 0);
        return profit + (sale.total - costOfGoods);
    }, 0);

    const returnsCost = data.salesReturns.reduce((cost, sReturn) => {
        const originalSale = data.sales.find(s => s.id === sReturn.saleId);
        if (!originalSale) return cost;

        const saleProfit = originalSale.items.reduce((profit, item) => {
            const product = data.products.find(p => p.id === item.productId);
            return profit + ((item.price - (product?.purchasePrice || 0)) * item.quantity);
        }, 0);
        
        const profitMargin = originalSale.total > 0 ? saleProfit / originalSale.total : 0;
        return cost + (sReturn.amount * profitMargin);
    }, 0);

    return salesProfit - returnsCost;
  }, [data.sales, data.salesReturns, data.products]);


  const handleSaveInvoice = (invoiceData) => {
    if (editingInvoice) {
        updateSale({ ...invoiceData, id: editingInvoice.id });
        toast({ title: "Success", description: "Invoice updated successfully." });
    } else {
        addSale(invoiceData);
        toast({ title: "Success", description: "Invoice created successfully." });
    }
    setEditingInvoice(null);
    setIsFormOpen(false);
  };

  const handleDeleteInvoice = (invoiceId) => {
    deleteSale(invoiceId);
    toast({ title: "Success", description: "Invoice deleted successfully." });
  };

  const handleBulkDelete = () => {
    selectedRows.forEach(id => deleteSale(id));
    toast({ title: "Success", description: `${selectedRows.length} invoices deleted.` });
    setSelectedRows([]);
  };

  const toggleStatus = (invoice) => {
    const newStatus = invoice.status === 'Paid' ? 'Unpaid' : 'Paid';
    updateSale({ ...invoice, status: newStatus });
    toast({ title: "Status Updated", description: `Invoice ${invoice.id} marked as ${newStatus}.` });
  };

  const printInvoice = (invoice) => {
    const doc = new jsPDF();
    
    doc.addFont('Poppins-Regular.ttf', 'Poppins', 'normal');
    doc.setFont('Poppins', 'normal');
    
    if (settings.logo) {
        try {
          doc.addImage(settings.logo, 'PNG', 15, 12, 25, 25);
        } catch (e) { console.error("Error adding logo to PDF:", e); }
    }
    doc.setFontSize(22);
    doc.setFont('Poppins', 'bold');
    doc.text(settings.storeName, 45, 20);
    doc.setFont('Poppins', 'normal');
    doc.setFontSize(9);
    doc.text(settings.address, 45, 26);
    doc.text(`Phone: ${settings.phone} | Email: ${settings.email}`, 45, 31);

    doc.setFontSize(16);
    doc.setFont('Poppins', 'bold');
    doc.text('INVOICE', 195, 20, { align: 'right' });
    doc.setFont('Poppins', 'normal');
    doc.setFontSize(10);
    doc.text(`Invoice #: ${invoice.id}`, 195, 27, { align: 'right' });
    doc.text(`Date: ${new Date(invoice.date).toLocaleDateString()}`, 195, 32, { align: 'right' });

    doc.setDrawColor(230);
    doc.line(15, 40, 195, 40);

    doc.setFontSize(10);
    doc.setFont('Poppins', 'bold');
    doc.text('Bill To:', 15, 48);
    doc.setFont('Poppins', 'normal');
    doc.text(invoice.customer, 15, 54);
    if(invoice.customerAddress) doc.text(invoice.customerAddress, 15, 60);
    if(invoice.customerPhone) doc.text(`Phone: ${invoice.customerPhone}`, 15, 66);

    const head = [['#', 'Product', 'Quantity', 'Price', 'Total']];
    const body = invoice.items.map((item, index) => [
        index + 1,
        item.name,
        item.quantity + (item.saleBy === 'Weight' ? ' kg' : ''),
        `${currencySymbol}${item.price.toFixed(2)}`,
        `${currencySymbol}${(item.quantity * item.price).toFixed(2)}`
    ]);
    
    doc.autoTable({
        startY: 75,
        head: head,
        body: body,
        theme: 'striped',
        headStyles: { fillColor: [22, 163, 74], font: 'Poppins', fontStyle: 'bold' },
        bodyStyles: { font: 'Poppins', fontStyle: 'normal' },
        didDrawPage: (data) => {
            data.settings.margin.top = 10;
        }
    });

    const finalY = doc.lastAutoTable.finalY;
    const summaryX = 140;
    const summaryY = finalY + 10;
    doc.setFontSize(10);
    doc.text('Subtotal:', summaryX, summaryY);
    doc.text(`${currencySymbol}${invoice.subtotal.toFixed(2)}`, 195, summaryY, { align: 'right' });
    doc.text('Discount:', summaryX, summaryY + 7);
    doc.text(`${invoice.discount}%`, 195, summaryY + 7, { align: 'right' });
    doc.text('Tax:', summaryX, summaryY + 14);
    doc.text(`${invoice.tax || invoice.taxRate}%`, 195, summaryY + 14, { align: 'right' });
    doc.setDrawColor(200);
    doc.line(summaryX - 5, summaryY + 18, 195, summaryY + 18);
    doc.setFontSize(12);
    doc.setFont('Poppins', 'bold');
    doc.text('Total:', summaryX, summaryY + 25);
    doc.text(`${currencySymbol}${invoice.total.toFixed(2)}`, 195, summaryY + 25, { align: 'right' });

    doc.setFont('Poppins', 'normal');
    doc.setFontSize(10);
    if (invoice.note) {
        doc.setFont('Poppins', 'bold');
        doc.text('Notes:', 15, finalY + 10);
        doc.setFont('Poppins', 'normal');
        const splitNotes = doc.splitTextToSize(invoice.note, 100);
        doc.text(splitNotes, 15, finalY + 16);
    }

    const footerY = doc.internal.pageSize.height - 15;
    doc.setDrawColor(230);
    doc.line(15, footerY - 5, 195, footerY - 5);
    doc.setFontSize(9);
    doc.text('Thank you for your business!', doc.internal.pageSize.width / 2, footerY, { align: 'center' });
    doc.text(`If you have any questions, please contact us at ${settings.email} or ${settings.phone}`, doc.internal.pageSize.width / 2, footerY + 5, { align: 'center' });

    doc.autoPrint();
    window.open(doc.output('bloburl'), '_blank');
  };

  return (
    <PageShell title="Sales & Invoices">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold tracking-tighter">Sales & Invoices</h1>
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
                <Button className="gradient-button" onClick={() => { setEditingInvoice(null); setIsFormOpen(true);}}>
                    <PlusCircle className="mr-2 h-4 w-4" /> New Invoice
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl">
                <DialogHeader>
                    <DialogTitle>{editingInvoice ? 'Edit' : 'Create'} Invoice</DialogTitle>
                </DialogHeader>
                <InvoiceForm invoice={editingInvoice} onSave={handleSaveInvoice} closeDialog={() => setIsFormOpen(false)} />
            </DialogContent>
        </Dialog>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card><CardHeader><CardTitle>Total Sales</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold">{currencySymbol}{totalSales.toFixed(2)}</p></CardContent></Card>
        <Card><CardHeader><CardTitle>Sales Returns</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold">{currencySymbol}{salesReturns.toFixed(2)}</p></CardContent></Card>
        <Card><CardHeader><CardTitle>Net Sales</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold">{currencySymbol}{netSales.toFixed(2)}</p></CardContent></Card>
        <Card><CardHeader><CardTitle>Estimated Profit</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold text-green-400">{currencySymbol}{estimatedProfit.toFixed(2)}</p></CardContent></Card>
      </div>
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>All Invoices</CardTitle>
            <div className="flex gap-2 items-center">
                {selectedRows.length > 0 && (
                    <AlertDialog>
                        <AlertDialogTrigger asChild><Button variant="destructive"><Trash2 className="mr-2 h-4 w-4" /> Delete ({selectedRows.length})</Button></AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>This will permanently delete {selectedRows.length} invoices.</AlertDialogDescription></AlertDialogHeader>
                            <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={handleBulkDelete} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction></AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                )}
                <div className="relative w-full max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Search by ID or customer..." className="pl-9" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase">
                <tr>
                  <th scope="col" className="p-4"><Checkbox onCheckedChange={(checked) => setSelectedRows(checked ? filteredSales.map(s => s.id) : [])} checked={selectedRows.length === filteredSales.length && filteredSales.length > 0} /></th>
                  <th scope="col" className="px-6 py-3">Invoice #</th>
                  <th scope="col" className="px-6 py-3">Customer</th>
                  <th scope="col" className="px-6 py-3">Date</th>
                  <th scope="col" className="px-6 py-3">Status</th>
                  <th scope="col" className="px-6 py-3 text-right">Total</th>
                  <th scope="col" className="px-6 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSales.map((invoice) => (
                  <tr key={invoice.id} className="border-b border-border/60 hover:bg-accent">
                    <td className="p-4"><Checkbox checked={selectedRows.includes(invoice.id)} onCheckedChange={() => setSelectedRows(prev => prev.includes(invoice.id) ? prev.filter(id => id !== invoice.id) : [...prev, invoice.id])} /></td>
                    <td className="px-6 py-4 font-medium">{invoice.id}</td>
                    <td className="px-6 py-4">{invoice.customer}</td>
                    <td className="px-6 py-4">{new Date(invoice.date).toLocaleDateString()}</td>
                    <td className="px-6 py-4"><span className={`text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full ${invoice.status === 'Paid' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{invoice.status}</span></td>
                    <td className="px-6 py-4 text-right">{currencySymbol}{invoice.total.toFixed(2)}</td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center gap-1">
                        <Button variant="ghost" size="icon" onClick={() => toggleStatus(invoice)}>{invoice.status === 'Paid' ? <XCircle className="h-4 w-4 text-yellow-500" /> : <CheckCircle className="h-4 w-4 text-green-500" />}</Button>
                        <Button variant="ghost" size="icon" onClick={() => { setEditingInvoice(invoice); setIsFormOpen(true); }}><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => printInvoice(invoice)}><Printer className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => setReceiptData(invoice)}><Receipt className="h-4 w-4" /></Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild><Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive" /></Button></AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>This will permanently delete the invoice.</AlertDialogDescription></AlertDialogHeader>
                            <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => handleDeleteInvoice(invoice.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction></AlertDialogFooter>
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
      <Dialog open={!!receiptData} onOpenChange={() => setReceiptData(null)}>
          <DialogContent className="p-0 border-0 bg-transparent shadow-none max-w-md" hideCloseButton>
              <PrintReceipt sale={receiptData} onPrinted={() => setReceiptData(null)} onCancel={() => setReceiptData(null)} />
          </DialogContent>
      </Dialog>
    </PageShell>
  );
};

export default Invoices;