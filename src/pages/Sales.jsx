import React from 'react';
import { useNavigate } from 'react-router-dom';
import PageShell from '@/components/PageShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Trash2, Eye, Printer, FileDown } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { useToast } from '@/components/ui/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const Sales = () => {
  const { data, settings, getCurrencySymbol } = useAppContext();
  const { toast } = useToast();
  const navigate = useNavigate();
  const currencySymbol = getCurrencySymbol(settings.currency);

  const handleNotImplemented = () => {
    toast({
      title: 'Feature Not Implemented',
      description: "🚧 This feature isn't implemented yet—but don't worry! You can request it in your next prompt! 🚀",
      variant: 'destructive',
    });
  };

  const totalSales = data.sales.reduce((sum, s) => sum + s.total, 0);
  const salesReturns = data.salesReturns.reduce((sum, r) => sum + r.amount, 0);
  const netSales = totalSales - salesReturns;
  const estimatedProfit = data.sales.reduce((profit, sale) => {
    const costOfGoods = sale.items.reduce((cost, item) => {
      const product = data.products.find(p => p.id === item.productId);
      return cost + (product ? product.purchasePrice * item.quantity : 0);
    }, 0);
    return profit + (sale.total - costOfGoods);
  }, 0);

  return (
    <PageShell title="Sales">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Sales</h1>
        <Button onClick={() => navigate('/pos')} className="gradient-button">
          <PlusCircle className="mr-2 h-4 w-4" /> New Sale
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card>
          <CardHeader><CardTitle>Total Sales</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{currencySymbol}{totalSales.toFixed(2)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Sales Returns</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{currencySymbol}{salesReturns.toFixed(2)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Net Sales</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{currencySymbol}{netSales.toFixed(2)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Estimated Profit</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold text-green-400">{currencySymbol}{estimatedProfit.toFixed(2)}</p></CardContent>
        </Card>
      </div>
      
      <Tabs defaultValue="all">
        <TabsList className="mb-4">
          <TabsTrigger value="all">All Invoices</TabsTrigger>
          <TabsTrigger value="paid" onClick={handleNotImplemented}>Paid</TabsTrigger>
          <TabsTrigger value="unpaid" onClick={handleNotImplemented}>Unpaid</TabsTrigger>
        </TabsList>
        <TabsContent value="all">
          <Card>
            <CardHeader>
              <CardTitle>Recent Invoices</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-muted-foreground uppercase">
                    <tr>
                      <th scope="col" className="px-6 py-3">Invoice ID</th>
                      <th scope="col" className="px-6 py-3">Date</th>
                      <th scope="col" className="px-6 py-3">Customer</th>
                      <th scope="col" className="px-6 py-3">Status</th>
                      <th scope="col" className="px-6 py-3 text-right">Total</th>
                      <th scope="col" className="px-6 py-3 text-right">Profit</th>
                      <th scope="col" className="px-6 py-3 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.sales.map((sale) => {
                       const cost = sale.items.reduce((acc, item) => {
                            const product = data.products.find(p => p.id === item.productId);
                            return acc + (product ? product.purchasePrice * item.quantity : 0);
                        }, 0);
                        const profit = sale.total - cost;
                      return (
                      <tr key={sale.id} className="border-b border-border/60 hover:bg-accent">
                        <td className="px-6 py-4 font-medium">{sale.id}</td>
                        <td className="px-6 py-4">{new Date(sale.date).toLocaleDateString()}</td>
                        <td className="px-6 py-4">{sale.customer}</td>
                        <td className="px-6 py-4">
                          <span className={`text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full ${sale.status === 'Paid' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                            {sale.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">{currencySymbol}{sale.total.toFixed(2)}</td>
                        <td className="px-6 py-4 text-right text-green-400">{currencySymbol}{profit.toFixed(2)}</td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex justify-center gap-1">
                            <Button variant="ghost" size="icon" onClick={handleNotImplemented}><Eye className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" onClick={handleNotImplemented}><Printer className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" onClick={handleNotImplemented}><FileDown className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" onClick={handleNotImplemented}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                          </div>
                        </td>
                      </tr>
                    )})}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </PageShell>
  );
};

export default Sales;