import React, { useState, useMemo, useEffect, useCallback } from 'react';
import PageShell from '@/components/PageShell';
import { useAppContext } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Search, X, Plus, Minus, ShoppingCart, CreditCard, Box, Camera, Contact } from 'lucide-react';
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
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from '@/components/ui/command';
import { Html5QrcodeScanner } from 'html5-qrcode';
import PrintReceipt from './PrintReceipt';
import { cn } from '@/lib/utils';

const SaleByWeightDialog = ({ product, onAddToCart, onCancel }) => {
    const [weight, setWeight] = useState(1);
    const { getCurrencySymbol, settings } = useAppContext();
    const currencySymbol = getCurrencySymbol(settings.currency);

    const totalPrice = product.salePrice * weight;

    const handleAddToCart = () => {
        onAddToCart({ ...product, quantity: weight, finalPrice: totalPrice, saleType: 'weight' });
    };

    return (
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Sale by Weight/Volume: {product.name}</DialogTitle>
                <DialogDescription>Enter the weight or volume for the product.</DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-4">
                <div className="flex justify-center gap-2">
                    <Button variant="outline" onClick={() => setWeight(0.25)}>0.25</Button>
                    <Button variant="outline" onClick={() => setWeight(0.5)}>0.5</Button>
                    <Button variant="outline" onClick={() => setWeight(1)}>1</Button>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="manual-weight">Manual Entry ({product.weightUnit || product.volumeUnit})</Label>
                    <Input id="manual-weight" type="number" value={weight} onChange={e => setWeight(parseFloat(e.target.value) || 0)} step="0.01" />
                </div>
                <div className="text-center font-bold text-xl">
                    Total Price: {currencySymbol}{totalPrice.toFixed(2)}
                </div>
            </div>
            <DialogFooter>
                <Button variant="secondary" onClick={onCancel}>Cancel</Button>
                <Button onClick={handleAddToCart} className="gradient-button">Add to Cart</Button>
            </DialogFooter>
        </DialogContent>
    );
};

const Pos = ({ isStandalone = false }) => {
  const { data, settings, addSale, getCurrencySymbol, addCustomerPayment, getCustomerBalance } = useAppContext();
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [discount, setDiscount] = useState(0);
  const [taxRate, setTaxRate] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);
  const [productForWeightSale, setProductForWeightSale] = useState(null);
  const [isCameraScanning, setIsCameraScanning] = useState(false);
  const [openCustomerSearch, setOpenCustomerSearch] = useState(false);
  const [receiptData, setReceiptData] = useState(null);
  const currencySymbol = getCurrencySymbol(settings.currency);
  const customerBalance = selectedCustomer ? getCustomerBalance(selectedCustomer.id) : 0;

  const addToCart = useCallback((product, saleType = 'quantity', saleDetails = {}) => {
    if ((product.saleBy === 'Weight' || product.saleBy === 'Volume') && saleType !== 'weight') {
        setProductForWeightSale(product);
        return;
    }
    
    const existingItem = cart.find(item => item.id === product.id && item.saleType === saleType);
    
    if (saleType === 'weight') {
        const newItem = { ...product, quantity: saleDetails.quantity, salePrice: saleDetails.finalPrice / saleDetails.quantity, total: saleDetails.finalPrice, saleType: 'weight', idInCart: Date.now() };
        setCart(prevCart => [...prevCart, newItem]);
        setProductForWeightSale(null);
        return;
    }

    if (existingItem) {
      if (existingItem.quantity < product.stock) {
        setCart(prevCart => prevCart.map(item => item.idInCart === existingItem.idInCart ? { ...item, quantity: item.quantity + 1 } : item));
      } else {
        toast({ title: "Stock limit reached", variant: "destructive" });
      }
    } else {
      if (product.stock > 0) {
        const price = saleType === 'carton' ? product.cartonSalePrice : product.salePrice;
        setCart(prevCart => [...prevCart, { ...product, quantity: 1, salePrice: price, saleType, idInCart: Date.now() }]);
      } else {
        toast({ title: "Product out of stock", variant: "destructive" });
      }
    }
  }, [cart, toast]);

  const handleBarcodeScan = useCallback((scannedSku) => {
    const product = data.products.find(p => p.sku === scannedSku);
    if (product) {
        addToCart(product);
        toast({ title: "Product Added", description: `${product.name} added to cart.` });
    } else {
        toast({ title: "Product Not Found", description: `No product found with SKU: ${scannedSku}`, variant: "destructive" });
    }
    setSearchTerm('');
  }, [data.products, toast, addToCart]);

  useEffect(() => {
    if (!isCameraScanning) {
        let barcode = "";
        let interval;
        const handleKeyDown = e => {
            if (interval) clearInterval(interval);
            if (e.code === 'Enter') {
                if (barcode) { handleBarcodeScan(barcode.trim()); barcode = ""; }
                return;
            }
            if (e.key !== 'Shift') { barcode += e.key; }
            interval = setInterval(() => barcode = "", 20);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [handleBarcodeScan, isCameraScanning]);

  useEffect(() => {
    if (isCameraScanning) {
        const scanner = new Html5QrcodeScanner("camera-scanner", { fps: 10, qrbox: { width: 250, height: 250 } }, false);
        const onScanSuccess = (decodedText) => {
            handleBarcodeScan(decodedText);
            scanner.clear();
            setIsCameraScanning(false);
        };
        scanner.render(onScanSuccess, () => {});
        return () => {
            if (scanner.getState() !== 1) { try { scanner.clear().catch(err => console.error("Scanner cleanup failed", err)); } catch(e) {} }
        };
    }
  }, [isCameraScanning, handleBarcodeScan]);

  const filteredProducts = useMemo(() => {
    if (!searchTerm) return data.products;
    return data.products.filter(p =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.sku && p.sku.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [searchTerm, data.products]);

  const updateQuantity = (idInCart, delta) => {
    setCart(cart.map(item => {
      if (item.idInCart === idInCart) {
        const newQuantity = item.quantity + delta;
        if (item.saleType !== 'weight' && (newQuantity > 0 && newQuantity <= item.stock)) {
          return { ...item, quantity: newQuantity };
        }
        if (item.saleType !== 'weight' && newQuantity > item.stock) {
            toast({ title: "Stock limit reached", variant: "destructive" });
        }
        return item;
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const removeFromCart = (idInCart) => setCart(cart.filter(item => item.idInCart !== idInCart));

  const { subtotal, taxAmount, total } = useMemo(() => {
    const sub = cart.reduce((acc, item) => {
        if (item.saleType === 'weight') return acc + item.total;
        return acc + item.salePrice * item.quantity;
    }, 0);
    const discountedAmount = sub * (1 - discount / 100);
    const tax = discountedAmount * (taxRate / 100);
    const tot = discountedAmount + tax;
    return { subtotal: sub, taxAmount: tax, total: tot };
  }, [cart, discount, taxRate]);

  const changeDue = useMemo(() => (paidAmount > total ? paidAmount - total : 0), [paidAmount, total]);

  useEffect(() => { setPaidAmount(total); }, [total]);

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast({ title: "Cart is empty", variant: "destructive" });
      return;
    }
    const saleData = {
      date: new Date().toISOString(),
      customer: selectedCustomer ? selectedCustomer.name : 'Walk-in Customer',
      customerId: selectedCustomer ? selectedCustomer.id : null,
      salesman: user.name,
      paymentMethod,
      status: paidAmount >= total ? 'Paid' : 'Partial',
      items: cart.map(item => ({ 
          productId: item.id, name: item.name, quantity: item.quantity, price: item.salePrice,
          saleType: item.saleType, total: item.saleType === 'weight' ? item.total : item.salePrice * item.quantity
      })),
      subtotal, discount, taxRate, taxAmount, total, paidAmount,
      changeDue: paidAmount > total ? paidAmount - total : 0,
    };
    const newSaleId = addSale(saleData, true);
    
    if (selectedCustomer && paidAmount < total) {
        const creditAmount = total - paidAmount;
        // This will be reflected in the ledger as a new sale (debit)
    }
    if (paidAmount > 0) {
        addCustomerPayment({
            customerId: selectedCustomer?.id,
            amount: paidAmount,
            date: new Date().toISOString(),
            type: 'Sale Payment',
            reference: newSaleId
        });
    }

    setReceiptData({ ...saleData, id: newSaleId });
    toast({ title: "Sale Completed!", description: `Total: ${currencySymbol}${total.toFixed(2)}` });
    setCart([]); setDiscount(0); setTaxRate(0); setSelectedCustomer(null);
  };

  const posContent = (
    <div className={cn("grid grid-cols-1 lg:grid-cols-3 gap-8", isStandalone ? "h-screen p-8" : "h-[calc(100vh-12rem)]")}>
      <div className="lg:col-span-2 flex flex-col h-full">
        <div className="flex gap-2 mb-4">
          <div className="relative flex-grow"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder="Scan or search..." className="pl-9" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
          <Button variant="outline" size="icon" onClick={() => setIsCameraScanning(!isCameraScanning)}><Camera className={`h-5 w-5 ${isCameraScanning ? 'text-primary' : ''}`} /></Button>
        </div>
        {isCameraScanning && <div id="camera-scanner" className="w-full mb-4"></div>}
        <div className="flex-grow overflow-y-auto pr-2"><div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map(product => (
              <Card key={product.id} className="cursor-pointer hover:border-primary transition-all flex flex-col shadow-lg hover:shadow-primary/20">
                <CardContent className="p-4 flex flex-col items-center justify-center text-center flex-grow" onClick={() => addToCart(product)}>
                  <p className="font-semibold text-sm truncate w-full">{product.name}</p>
                  <p className="text-xs text-muted-foreground">Stock: {product.stock}</p>
                  <p className="font-bold mt-2">{currencySymbol}{product.salePrice.toFixed(2)} {product.saleBy !== 'Quantity' ? `/${product.weightUnit || product.volumeUnit}` : ''}</p>
                </CardContent>
                {product.cartonSalePrice > 0 && (<Button variant="secondary" size="sm" className="w-full rounded-t-none" onClick={() => addToCart(product, 'carton')}><Box className="mr-2 h-4 w-4" /> Carton: {currencySymbol}{product.cartonSalePrice.toFixed(2)}</Button>)}
              </Card>
            ))}
        </div></div>
      </div>
      <div className="flex flex-col h-full bg-card p-6 rounded-lg shadow-2xl shadow-black/30">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold flex items-center gap-2"><ShoppingCart /> Cart</h2>
          <Popover open={openCustomerSearch} onOpenChange={setOpenCustomerSearch}>
              <PopoverTrigger asChild><Button variant="outline"><Contact className="mr-2 h-4 w-4" /> {selectedCustomer ? selectedCustomer.name : 'Select Customer'}</Button></PopoverTrigger>
              <PopoverContent className="w-[250px] p-0"><Command>
                  <CommandInput placeholder="Search customer..." /><CommandEmpty>No customer found.</CommandEmpty>
                  <CommandGroup>
                      <CommandItem onSelect={() => { setSelectedCustomer(null); setOpenCustomerSearch(false); }}>Walk-in Customer</CommandItem>
                      {(data.customers || []).map((customer) => (<CommandItem key={customer.id} onSelect={() => { setSelectedCustomer(customer); setOpenCustomerSearch(false); }}>{customer.name}</CommandItem>))}
                  </CommandGroup>
              </Command></PopoverContent>
          </Popover>
        </div>
        {selectedCustomer && <div className="text-sm text-muted-foreground mb-2">Balance: <span className="font-bold">{currencySymbol}{customerBalance.toFixed(2)}</span></div>}
        <div className="flex-grow overflow-y-auto -mr-2 pr-2 space-y-3">
          {cart.length === 0 ? (<p className="text-muted-foreground text-center mt-10">Your cart is empty.</p>) : (
            cart.map(item => (
              <div key={item.idInCart} className="flex items-center gap-3 bg-background p-2 rounded-md">
                <div className="flex-grow">
                  <p className="font-semibold text-sm">{item.name} {item.saleType === 'carton' && '(Carton)'}</p>
                  {item.saleType === 'weight' ? (<p className="text-xs text-muted-foreground">{item.quantity.toFixed(2)} {item.weightUnit || item.volumeUnit} @ {currencySymbol}{item.salePrice.toFixed(2)}/{item.weightUnit || item.volumeUnit}</p>) : (<p className="text-xs text-muted-foreground">{currencySymbol}{item.salePrice.toFixed(2)} x {item.quantity}</p>)}
                </div>
                {item.saleType !== 'weight' && (<div className="flex items-center gap-1"><Button variant="outline" size="icon" className="h-6 w-6" onClick={() => updateQuantity(item.idInCart, -1)}><Minus className="h-3 w-3" /></Button><Button variant="outline" size="icon" className="h-6 w-6" onClick={() => updateQuantity(item.idInCart, 1)}><Plus className="h-3 w-3" /></Button></div>)}
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeFromCart(item.idInCart)}><X className="h-4 w-4 text-destructive" /></Button>
              </div>
            ))
          )}
        </div>
        <div className="mt-auto pt-4 border-t">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{currencySymbol}{subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between items-center"><Label htmlFor="discount">Discount (%)</Label><Input id="discount" type="number" value={discount} onChange={e => setDiscount(parseFloat(e.target.value) || 0)} className="w-20 h-8" /></div>
            <div className="flex justify-between items-center"><Label htmlFor="taxRate">Tax (%)</Label><Input id="taxRate" type="number" value={taxRate} onChange={e => setTaxRate(parseFloat(e.target.value) || 0)} className="w-20 h-8" /></div>
            <div className="flex justify-between font-bold text-lg"><span>Total</span><span>{currencySymbol}{total.toFixed(2)}</span></div>
          </div>
          <Dialog>
            <DialogTrigger asChild><Button className="w-full mt-4 gradient-button text-lg py-6" disabled={cart.length === 0}><CreditCard className="mr-2" /> Proceed to Payment</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Confirm Payment</DialogTitle><DialogDescription>Finalize the sale for {currencySymbol}{total.toFixed(2)}.</DialogDescription></DialogHeader>
              <div className="py-4 space-y-4">
                <div><Label>Payment Method</Label><div className="flex gap-2 mt-2"><Button variant={paymentMethod === 'Cash' ? 'default' : 'outline'} onClick={() => setPaymentMethod('Cash')}>Cash</Button><Button variant={paymentMethod === 'Card' ? 'default' : 'outline'} onClick={() => setPaymentMethod('Card')}>Card</Button><Button variant={paymentMethod === 'Credit' ? 'default' : 'outline'} onClick={() => setPaymentMethod('Credit')} disabled={!selectedCustomer}>Credit</Button></div></div>
                {paymentMethod !== 'Credit' && (<><div className="space-y-2"><Label htmlFor="paidAmount">Amount Paid</Label><Input id="paidAmount" type="number" value={paidAmount} onChange={e => setPaidAmount(parseFloat(e.target.value) || 0)} /></div>
                <div className="text-right font-semibold">Change Due: {currencySymbol}{changeDue.toFixed(2)}</div></>)}
              </div>
              <DialogFooter><DialogClose asChild><Button onClick={handleCheckout} className="gradient-button">Confirm & Print Receipt</Button></DialogClose></DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );

  if (isStandalone) {
    return (
      <div className="bg-background text-foreground">
        {posContent}
        <Dialog open={!!receiptData} onOpenChange={() => setReceiptData(null)}>
            <DialogContent className="p-0 border-0 bg-transparent shadow-none" hideCloseButton><PrintReceipt sale={receiptData} onPrinted={() => setReceiptData(null)} onCancel={() => setReceiptData(null)} /></DialogContent>
        </Dialog>
        <Dialog open={!!productForWeightSale} onOpenChange={() => setProductForWeightSale(null)}>
          {productForWeightSale && <SaleByWeightDialog product={productForWeightSale} onAddToCart={(item) => addToCart(item, 'weight', item)} onCancel={() => setProductForWeightSale(null)} />}
        </Dialog>
      </div>
    );
  }

  return (
    <PageShell title="Point of Sale">
      {posContent}
      <Dialog open={!!receiptData} onOpenChange={() => setReceiptData(null)}>
          <DialogContent className="p-0 border-0 bg-transparent shadow-none" hideCloseButton><PrintReceipt sale={receiptData} onPrinted={() => setReceiptData(null)} onCancel={() => setReceiptData(null)} /></DialogContent>
      </Dialog>
      <Dialog open={!!productForWeightSale} onOpenChange={() => setProductForWeightSale(null)}>
        {productForWeightSale && <SaleByWeightDialog product={productForWeightSale} onAddToCart={(item) => addToCart(item, 'weight', item)} onCancel={() => setProductForWeightSale(null)} />}
      </Dialog>
    </PageShell>
  );
};

export default Pos;