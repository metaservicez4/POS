import React, { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Printer, X } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';

const PrintReceipt = React.forwardRef(({ sale, onPrinted, onCancel }, ref) => {
    const { settings, getCurrencySymbol, getCustomerBalance } = useAppContext();
    const currencySymbol = getCurrencySymbol(settings.currency);
    const printRef = useRef();

    useEffect(() => {
        if (sale) {
            const timer = setTimeout(() => {
                handlePrint();
            }, 300);
            return () => clearTimeout(timer);
        }
    }, [sale]);

    if (!sale) return null;

    const handlePrint = () => {
        const printContents = printRef.current.innerHTML;
        const printWindow = window.open('', '_blank');
        printWindow.document.write('<html><head><title>Print Receipt</title>');
        printWindow.document.write(`<style>
            body { 
                margin: 0; 
                font-family: 'monospace', sans-serif; 
                font-size: 10px;
                line-height: 1.4;
                color: #000;
            }
            .receipt-container { 
                width: 100%;
                padding: 2mm;
                box-sizing: border-box;
            }
            .text-center { text-align: center; }
            .font-bold { font-weight: bold; }
            .text-sm { font-size: 12px; }
            .text-xs { font-size: 9px; }
            .mb-1 { margin-bottom: 4px; }
            .mx-auto { margin-left: auto; margin-right: auto; }
            .max-h-10 { max-height: 40px; }
            hr { border: 0; border-top: 1px dashed #000; margin: 4px 0; }
            table { width: 100%; border-collapse: collapse; font-size: 9px; }
            th, td { padding: 1px 0; }
            .text-left { text-align: left; }
            .text-right { text-align: right; }
            .pr-1 { padding-right: 4px; }
            .align-top { vertical-align: top; }
            .w-full { width: 100%; }
            .justify-between { display: flex; justify-content: space-between; }
            @media print {
                @page { margin: 0; }
                body { margin: 0; }
                .receipt-58mm { max-width: 58mm; }
                .receipt-80mm { max-width: 80mm; }
            }
        </style></head><body>`);
        printWindow.document.write(printContents);
        printWindow.document.write('</body></html>');
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        printWindow.close();
        if (onPrinted) onPrinted();
    };

    const customerBalance = sale.customerId ? getCustomerBalance(sale.customerId) : null;

    const ReceiptLayout = ({ widthClass }) => (
        <div className={`receipt-container ${widthClass} bg-white text-black`}>
            <div className="text-center mb-1">
                {settings.logo && <img src={settings.logo} alt="logo" className="mx-auto max-h-10 mb-1" />}
                <h2 className="font-bold text-sm">{settings.storeName}</h2>
                <p>{settings.address}</p>
                <p>Phone: {settings.phone}</p>
            </div>
            <hr />
            <div className="justify-between text-xs">
                <span>Invoice: {sale.id}</span>
                <span>Date: {new Date(sale.date).toLocaleDateString()}</span>
            </div>
            <p className="text-xs">Salesman: {sale.salesman}</p>
            <p className="text-xs">Customer: {sale.customer}</p>
            <hr />
            <table className="w-full">
                <thead>
                    <tr>
                        <th className="text-left">Item</th>
                        <th className="text-center">Qty</th>
                        <th className="text-right">Price</th>
                        <th className="text-right">Total</th>
                    </tr>
                </thead>
                <tbody>
                    {sale.items.map((item, index) => (
                        <tr key={index}>
                            <td className="text-left pr-1 align-top">{item.name}</td>
                            <td className="text-center align-top">{item.quantity}{item.saleType === 'weight' ? 'kg' : ''}</td>
                            <td className="text-right align-top">{item.price.toFixed(2)}</td>
                            <td className="text-right align-top">{item.total.toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <hr />
            <div className="text-right text-xs">
                <p>Subtotal: {currencySymbol}{sale.subtotal.toFixed(2)}</p>
                {sale.discount > 0 && <p>Discount ({sale.discount}%): -{currencySymbol}{(sale.subtotal * sale.discount / 100).toFixed(2)}</p>}
                <p>Tax ({sale.taxRate}%): {currencySymbol}{sale.taxAmount.toFixed(2)}</p>
                <p className="font-bold text-sm">Total: {currencySymbol}{sale.total.toFixed(2)}</p>
                <hr />
                <p>Paid Amount: {currencySymbol}{sale.paidAmount.toFixed(2)}</p>
                {sale.paymentMethod === 'Cash' && <p>Change: {currencySymbol}{sale.changeDue.toFixed(2)}</p>}
                {customerBalance !== null && <p className="font-bold">New Balance: {currencySymbol}{customerBalance.toFixed(2)}</p>}
            </div>
            <hr />
            <p className="text-center text-xs">Thank you for your business!</p>
            <p className="text-center text-xs">{settings.phone}</p>
        </div>
    );

    return (
        <div ref={ref} className="bg-background p-4 rounded-lg">
            <div ref={printRef} className="hidden print:block">
                <ReceiptLayout widthClass="receipt-58mm" />
            </div>
            <div className="flex flex-col items-center gap-4 print:hidden">
                <h3 className="font-bold mb-2 text-lg">Receipt Preview</h3>
                <div className="p-4 bg-gray-300 rounded-md shadow-lg">
                    <div className="w-[80mm]">
                        <ReceiptLayout widthClass="w-full" />
                    </div>
                </div>
            </div>
            <div className="flex justify-end gap-2 mt-4 print:hidden">
                <Button variant="outline" onClick={onCancel}><X className="mr-2 h-4 w-4" /> Close</Button>
                <Button onClick={handlePrint} className="gradient-button"><Printer className="mr-2 h-4 w-4" /> Print</Button>
            </div>
        </div>
    );
});

export default PrintReceipt;