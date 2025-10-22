import React, { useMemo } from 'react';
import PageShell from '@/components/PageShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppContext } from '@/context/AppContext';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const CustomerReports = () => {
  const { data, getCurrencySymbol, settings, getCustomerBalance } = useAppContext();
  const currencySymbol = getCurrencySymbol(settings.currency);

  const salesByCustomer = useMemo(() => {
    const customerData = {};
    (data.customers || []).forEach(c => {
        customerData[c.id] = { name: c.name, totalSales: 0, paidAmount: 0 };
    });

    (data.sales || []).forEach(sale => {
        if (sale.customerId && customerData[sale.customerId]) {
            customerData[sale.customerId].totalSales += sale.total;
        }
    });

    (data.customerPayments || []).forEach(payment => {
        if (payment.customerId && customerData[payment.customerId]) {
            customerData[payment.customerId].paidAmount += payment.amount;
        }
    });

    return Object.values(customerData).map(c => ({
        ...c,
        balance: c.totalSales - c.paidAmount
    }));
  }, [data.customers, data.sales, data.customerPayments]);

  const outstandingBalances = useMemo(() => {
    return (data.customers || []).map(customer => {
        const balance = getCustomerBalance(customer.id);
        return { ...customer, balance };
    }).filter(c => c.balance > 0);
  }, [data.customers, getCustomerBalance]);

  const topCustomers = useMemo(() => {
    return salesByCustomer.sort((a, b) => b.totalSales - a.totalSales).slice(0, 10);
  }, [salesByCustomer]);

  return (
    <PageShell title="Customer Reports">
      <h1 className="text-3xl font-bold mb-6">Customer Reports</h1>
      <Tabs defaultValue="salesByCustomer">
        <TabsList className="mb-4">
          <TabsTrigger value="salesByCustomer">Sales by Customer</TabsTrigger>
          <TabsTrigger value="outstanding">Outstanding Balances</TabsTrigger>
          <TabsTrigger value="topCustomers">Top Customers</TabsTrigger>
        </TabsList>
        <TabsContent value="salesByCustomer">
          <Card>
            <CardHeader><CardTitle>Sales by Customer</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader><TableRow><TableHead>Customer</TableHead><TableHead className="text-right">Total Sales</TableHead><TableHead className="text-right">Amount Paid</TableHead><TableHead className="text-right">Balance</TableHead></TableRow></TableHeader>
                <TableBody>
                  {salesByCustomer.map(c => (
                    <TableRow key={c.name}><TableCell>{c.name}</TableCell><TableCell className="text-right">{currencySymbol}{c.totalSales.toFixed(2)}</TableCell><TableCell className="text-right">{currencySymbol}{c.paidAmount.toFixed(2)}</TableCell><TableCell className="text-right">{currencySymbol}{c.balance.toFixed(2)}</TableCell></TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="outstanding">
          <Card>
            <CardHeader><CardTitle>Outstanding Balances</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader><TableRow><TableHead>Customer</TableHead><TableHead>Phone</TableHead><TableHead className="text-right">Outstanding Balance</TableHead></TableRow></TableHeader>
                <TableBody>
                  {outstandingBalances.map(c => (
                    <TableRow key={c.id}><TableCell>{c.name}</TableCell><TableCell>{c.phone}</TableCell><TableCell className="text-right">{currencySymbol}{c.balance.toFixed(2)}</TableCell></TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="topCustomers">
          <Card>
            <CardHeader><CardTitle>Top 10 Customers by Sales</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader><TableRow><TableHead>Customer</TableHead><TableHead className="text-right">Total Sales</TableHead></TableRow></TableHeader>
                <TableBody>
                  {topCustomers.map(c => (
                    <TableRow key={c.name}><TableCell>{c.name}</TableCell><TableCell className="text-right">{currencySymbol}{c.totalSales.toFixed(2)}</TableCell></TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </PageShell>
  );
};

export default CustomerReports;