import React, { useState, useEffect, useRef } from 'react';
import PageShell from '@/components/PageShell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Printer, Plus, Minus } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import JsBarcode from 'jsbarcode';

const Barcode = ({ product, currencySymbol }) => {
  const barcodeRef = useRef(null);

  useEffect(() => {
    if (barcodeRef.current && product.sku) {
      try {
        JsBarcode(barcodeRef.current, product.sku, {
          format: "CODE128",
          width: 1.5,
          height: 30,
          displayValue: true,
          fontSize: 12,
          margin: 5,
        });
      } catch (e) {
        console.error("Barcode generation failed for SKU:", product.sku, e);
      }
    }
  }, [product.sku]);

  return (
    <div className="p-1 flex flex-col items-center justify-center break-inside-avoid bg-white text-black" style={{ width: '58mm', height: '40mm', pageBreakInside: 'avoid' }}>
      <p className="text-[9px] font-bold truncate w-full text-center">{product.name}</p>
      <svg ref={barcodeRef} className="w-full h-[30px]"></svg>
      <p className="text-[11px] font-bold">{currencySymbol}{product.salePrice.toFixed(2)}</p>
    </div>
  );
};

const PrintBarcodes = () => {
  const { data, settings, getCurrencySymbol } = useAppContext();
  const [selectedProducts, setSelectedProducts] = useState({});
  const currencySymbol = getCurrencySymbol(settings.currency);

  const handleCheckboxChange = (productId) => {
    setSelectedProducts(prev => {
      const newSelection = { ...prev };
      if (newSelection[productId]) {
        delete newSelection[productId];
      } else {
        newSelection[productId] = { ...data.products.find(p => p.id === productId), count: 1 };
      }
      return newSelection;
    });
  };

  const handleCountChange = (productId, delta) => {
    setSelectedProducts(prev => {
      const newSelection = { ...prev };
      if (newSelection[productId]) {
        const newCount = Math.max(1, newSelection[productId].count + delta);
        newSelection[productId].count = newCount;
      }
      return newSelection;
    });
  };

  const handlePrint = () => {
    const printContent = document.getElementById('print-preview-area').innerHTML;
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Print Barcodes</title>
          <style>
            @media print {
              @page {
                size: 58mm 40mm;
                margin: 0;
              }
              body {
                margin: 0;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
              .print-grid {
                display: grid;
                grid-template-columns: 1fr;
                gap: 0;
              }
            }
          </style>
        </head>
        <body>${printContent}</body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  };

  const barcodesToPrint = Object.values(selectedProducts).flatMap(p => Array(p.count).fill(p));

  return (
    <PageShell title="Print Barcodes">
      <div className="flex justify-between items-center mb-6 print:hidden">
        <h1 className="text-3xl font-bold">Print Barcodes</h1>
        <Button onClick={handlePrint} className="gradient-button" disabled={barcodesToPrint.length === 0}>
          <Printer className="mr-2 h-4 w-4" /> Print Selected ({barcodesToPrint.length})
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1 print:hidden">
          <CardHeader>
            <CardTitle>Select Products</CardTitle>
            <CardDescription>Choose products and quantity to print barcodes.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 max-h-[60vh] overflow-y-auto">
            {data.products.map(product => (
              <div key={product.id} className="flex items-center justify-between p-2 rounded-md hover:bg-accent">
                <div className="flex items-center gap-3">
                  <Checkbox
                    id={`product-${product.id}`}
                    checked={!!selectedProducts[product.id]}
                    onCheckedChange={() => handleCheckboxChange(product.id)}
                  />
                  <Label htmlFor={`product-${product.id}`} className="cursor-pointer">{product.name}</Label>
                </div>
                {selectedProducts[product.id] && (
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => handleCountChange(product.id, -1)}><Minus className="h-3 w-3" /></Button>
                    <span className="w-8 text-center">{selectedProducts[product.id].count}</span>
                    <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => handleCountChange(product.id, 1)}><Plus className="h-3 w-3" /></Button>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="md:col-span-2">
           <Card className="bg-gray-300 p-4 rounded-lg shadow-inner">
             <CardContent id="print-preview-area" className="p-0 print-grid">
                {barcodesToPrint.length > 0 ? (
                  barcodesToPrint.map((product, index) => (
                    <Barcode key={`${product.id}-${index}`} product={product} currencySymbol={currencySymbol} />
                  ))
                ) : (
                  <div className="col-span-3 text-center text-muted-foreground py-10">
                    <p>Select products to preview barcodes for printing.</p>
                  </div>
                )}
             </CardContent>
           </Card>
        </div>
      </div>
    </PageShell>
  );
};

export default PrintBarcodes;