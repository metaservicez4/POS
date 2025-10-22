import React from 'react';
import PageShell from '@/components/PageShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppContext } from '@/context/AppContext';

const LowStockProducts = () => {
    const { data, getCurrencySymbol, settings } = useAppContext();
    const currencySymbol = getCurrencySymbol(settings.currency);

    const lowStockProducts = data.products.filter(p => p.stock <= p.lowStockThreshold);

    return (
        <PageShell title="Low Stock Products">
            <h1 className="text-3xl font-bold mb-6">Low Stock Products</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Products Running Low</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                        <thead className="text-xs text-muted-foreground uppercase">
                            <tr>
                                <th scope="col" className="px-6 py-3">Name</th>
                                <th scope="col" className="px-6 py-3">SKU</th>
                                <th scope="col" className="px-6 py-3 text-right">Stock</th>
                                <th scope="col" className="px-6 py-3 text-right">Threshold</th>
                            </tr>
                        </thead>
                        <tbody>
                            {lowStockProducts.map((product) => (
                            <tr key={product.id} className="border-b border-border/60 hover:bg-accent">
                                <td className="px-6 py-4 font-medium whitespace-nowrap">{product.name}</td>
                                <td className="px-6 py-4">{product.sku}</td>
                                <td className="px-6 py-4 text-right font-bold text-destructive">{product.stock}</td>
                                <td className="px-6 py-4 text-right">{product.lowStockThreshold}</td>
                            </tr>
                            ))}
                            {lowStockProducts.length === 0 && (
                                <tr>
                                    <td colSpan="4" className="text-center p-10 text-muted-foreground">No products are low on stock.</td>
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

export default LowStockProducts;