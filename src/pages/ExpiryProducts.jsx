import React, { useMemo } from 'react';
import PageShell from '@/components/PageShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppContext } from '@/context/AppContext';

const ExpiryProducts = () => {
    const { data } = useAppContext();

    const expiringProducts = useMemo(() => {
        const today = new Date();
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(today.getDate() + 30);

        return data.products
            .filter(p => p.expireDate)
            .map(p => ({ ...p, expireDateObj: new Date(p.expireDate) }))
            .filter(p => p.expireDateObj >= today && p.expireDateObj <= thirtyDaysFromNow)
            .sort((a, b) => a.expireDateObj - b.expireDateObj);
    }, [data.products]);

    return (
        <PageShell title="Expiring Products">
            <h1 className="text-3xl font-bold mb-6">Products Expiring Soon</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Products Expiring in the Next 30 Days</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                        <thead className="text-xs text-muted-foreground uppercase">
                            <tr>
                                <th scope="col" className="px-6 py-3">Name</th>
                                <th scope="col" className="px-6 py-3">SKU</th>
                                <th scope="col" className="px-6 py-3 text-right">Stock</th>
                                <th scope="col" className="px-6 py-3 text-right">Expiry Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {expiringProducts.map((product) => (
                            <tr key={product.id} className="border-b border-border/60 hover:bg-accent">
                                <td className="px-6 py-4 font-medium whitespace-nowrap">{product.name}</td>
                                <td className="px-6 py-4">{product.sku}</td>
                                <td className="px-6 py-4 text-right">{product.stock}</td>
                                <td className="px-6 py-4 text-right font-bold text-orange-400">
                                    {product.expireDateObj.toLocaleDateString()}
                                </td>
                            </tr>
                            ))}
                             {expiringProducts.length === 0 && (
                                <tr>
                                    <td colSpan="4" className="text-center p-10 text-muted-foreground">No products are expiring soon.</td>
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

export default ExpiryProducts;