import React, { createContext, useContext, useState, useEffect } from 'react';
import mockData from '@/lib/mock-data';

const AppContext = createContext();

const initialSettings = {
    storeName: 'MetaServiceZ POS',
    email: 'info@metaservicez.com',
    phone: '03098113265',
    address: '1st Floor, Medina Tower, Bahria Orchard, Lahore',
    logo: null,
    currency: 'PKR',
    fontFamily: "'Poppins', sans-serif",
};

export const AppProvider = ({ children }) => {
    const [data, setDataState] = useState(() => {
        try {
            const localData = localStorage.getItem('pos-data');
            return localData ? JSON.parse(localData) : mockData;
        } catch (error) {
            console.error("Failed to parse data from localStorage", error);
            return mockData;
        }
    });

    const [settings, setSettingsState] = useState(() => {
        try {
            const localSettings = localStorage.getItem('pos-settings');
            const parsed = localSettings ? JSON.parse(localSettings) : initialSettings;
            return {...initialSettings, ...parsed};
        } catch (error) {
            console.error("Failed to parse settings from localStorage", error);
            return initialSettings;
        }
    });

    const [notifications, setNotifications] = useState([]);

    const setData = (newData) => {
        setDataState(newData);
        localStorage.setItem('pos-data', JSON.stringify(newData));
    };

    const setSettings = (newSettings) => {
        setSettingsState(prev => {
            const updated = {...prev, ...newSettings};
            localStorage.setItem('pos-settings', JSON.stringify(updated));
            return updated;
        });
    };

    useEffect(() => {
        localStorage.setItem('pos-data', JSON.stringify(data));
    }, [data]);
    
    useEffect(() => {
        localStorage.setItem('pos-settings', JSON.stringify(settings));
    }, [settings]);
    
    const addNotification = (notification) => {
        const newNotification = {
            ...notification,
            id: Date.now(),
            date: new Date(),
            read: false,
        };
        setNotifications(prev => [newNotification, ...prev].slice(0, 20)); // Keep last 20
    };

    const markNotificationAsRead = (id) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    };

    const addProduct = (product, index = 0) => {
        setData(prevData => ({
            ...prevData,
            products: [...prevData.products, { ...product, id: `${Date.now()}-${index}` }]
        }));
    };

    const updateProduct = (updatedProduct) => {
        setData(prevData => ({
            ...prevData,
            products: prevData.products.map(p => p.id === updatedProduct.id ? updatedProduct : p)
        }));
    };

    const deleteProduct = (productId) => {
        setData(prevData => ({
            ...prevData,
            products: prevData.products.filter(p => p.id !== productId)
        }));
    };
    
    const addExpense = (expense) => {
        setData(prevData => ({
            ...prevData,
            expenses: [...prevData.expenses, { ...expense, id: Date.now() }]
        }));
    };

    const updateExpense = (updatedExpense) => {
        setData(prevData => ({
            ...prevData,
            expenses: prevData.expenses.map(e => e.id === updatedExpense.id ? updatedExpense : e)
        }));
    };

    const deleteExpense = (expenseId) => {
        setData(prevData => ({
            ...prevData,
            expenses: prevData.expenses.filter(e => e.id !== expenseId)
        }));
    };

    const addPurchase = (purchase) => {
        setData(prevData => ({
            ...prevData,
            purchases: [...prevData.purchases, { ...purchase, id: `PO-${String(Date.now()).slice(-6)}` }]
        }));
    };

    const updatePurchase = (updatedPurchase) => {
        setData(prevData => ({
            ...prevData,
            purchases: prevData.purchases.map(p => p.id === updatedPurchase.id ? updatedPurchase : p)
        }));
    };

    const deletePurchase = (purchaseId) => {
        setData(prevData => ({
            ...prevData,
            purchases: prevData.purchases.filter(p => p.id !== purchaseId)
        }));
    };

    const addPurchaseReturn = (purchaseReturn) => {
        setData(prevData => ({
            ...prevData,
            purchaseReturns: [...prevData.purchaseReturns, { ...purchaseReturn, id: `PR-${String(Date.now()).slice(-6)}` }]
        }));
    };

    const updatePurchaseReturn = (updatedReturn) => {
        setData(prevData => ({
            ...prevData,
            purchaseReturns: prevData.purchaseReturns.map(pr => pr.id === updatedReturn.id ? updatedReturn : pr)
        }));
    };

    const deletePurchaseReturn = (returnId) => {
        setData(prevData => ({
            ...prevData,
            purchaseReturns: prevData.purchaseReturns.filter(pr => pr.id !== returnId)
        }));
    };
    
    const addSale = (sale, isPOS = false) => {
        let newSaleId;
        setData(prevData => {
            const newProducts = [...prevData.products];
            sale.items.forEach(item => {
                const productIndex = newProducts.findIndex(p => p.id === item.productId);
                if (productIndex !== -1) {
                    newProducts[productIndex].stock -= item.quantity;
                }
            });

            const nextInvoiceNumber = (prevData.sales.length + 1).toString().padStart(4, '0');
            newSaleId = `INV-${nextInvoiceNumber}`;
            const newSale = { ...sale, id: newSaleId };
            
            const journalEntries = [
                ...prevData.journal,
                { id: Date.now(), date: newSale.date, account: 'Sales Revenue', details: `Sale ${newSale.id}`, debit: 0, credit: newSale.total },
                { id: Date.now()+1, date: newSale.date, account: 'Cash/Receivables', details: `Payment for ${newSale.id}`, debit: newSale.total, credit: 0 },
            ];

            return {
                ...prevData,
                sales: [...prevData.sales, newSale],
                products: newProducts,
                journal: journalEntries
            };
        });
        addNotification({title: 'Order Complete', description: `New sale ${newSaleId} for ${getCurrencySymbol(settings.currency)}${sale.total.toFixed(2)}`});
        return newSaleId;
    };

    const updateSale = (updatedSale) => {
        setData(prevData => ({
            ...prevData,
            sales: prevData.sales.map(s => s.id === updatedSale.id ? updatedSale : s)
        }));
    };

    const deleteSale = (saleId) => {
        setData(prevData => ({
            ...prevData,
            sales: prevData.sales.filter(s => s.id !== saleId)
        }));
    };
    
    const addSalesReturn = (salesReturn) => {
        setData(prevData => ({
            ...prevData,
            salesReturns: [...prevData.salesReturns, { ...salesReturn, id: `SR-${String(Date.now()).slice(-6)}` }],
        }));
    };

    const deleteSalesReturn = (returnId) => {
        setData(prevData => ({
            ...prevData,
            salesReturns: prevData.salesReturns.filter(sr => sr.id !== returnId)
        }));
    };

    const addStockAdjustment = (adjustment) => {
        setData(prevData => {
            const newProducts = [...prevData.products];
            const productIndex = newProducts.findIndex(p => p.id === adjustment.productId);
            if (productIndex !== -1) {
                newProducts[productIndex].stock += adjustment.quantity;
            }
            return {
                ...prevData,
                stockAdjustments: [...(prevData.stockAdjustments || []), { ...adjustment, id: Date.now() }],
                products: newProducts,
            };
        });
    };

    const deleteStockAdjustment = (adjustmentId) => {
        setData(prevData => ({
            ...prevData,
            stockAdjustments: prevData.stockAdjustments.filter(adj => adj.id !== adjustmentId)
        }));
    };

    const addCustomer = (customer) => {
        setData(prevData => ({
            ...prevData,
            customers: [...(prevData.customers || []), { ...customer, id: Date.now() }]
        }));
    };

    const updateCustomer = (updatedCustomer) => {
        setData(prevData => ({
            ...prevData,
            customers: (prevData.customers || []).map(c => c.id === updatedCustomer.id ? updatedCustomer : c)
        }));
    };

    const deleteCustomer = (customerId) => {
        setData(prevData => ({
            ...prevData,
            customers: (prevData.customers || []).filter(c => c.id !== customerId)
        }));
    };

    const addCustomerPayment = (payment) => {
        setData(prevData => ({
            ...prevData,
            customerPayments: [...(prevData.customerPayments || []), { ...payment, id: Date.now() }]
        }));
    };

    const getCustomerBalance = (customerId) => {
        const customer = (data.customers || []).find(c => c.id === customerId);
        if (!customer) return 0;

        const totalSales = (data.sales || [])
            .filter(s => s.customerId === customerId)
            .reduce((sum, s) => sum + s.total, 0);

        const totalPayments = (data.customerPayments || [])
            .filter(p => p.customerId === customerId)
            .reduce((sum, p) => sum + p.amount, 0);
        
        return customer.openingBalance + totalSales - totalPayments;
    };

    const getCurrencySymbol = (currencyCode) => {
        const symbols = {
            PKR: '₨',
            AED: 'AED',
            IND: '₹',
            USD: '$',
        };
        return symbols[currencyCode] || '$';
    };

    const value = {
        data,
        setData,
        settings,
        setSettings,
        notifications,
        addNotification,
        markNotificationAsRead,
        addProduct,
        updateProduct,
        deleteProduct,
        addExpense,
        updateExpense,
        deleteExpense,
        addPurchase,
        updatePurchase,
        deletePurchase,
        addPurchaseReturn,
        updatePurchaseReturn,
        deletePurchaseReturn,
        addSale,
        updateSale,
        deleteSale,
        addSalesReturn,
        deleteSalesReturn,
        addStockAdjustment,
        deleteStockAdjustment,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        addCustomerPayment,
        getCustomerBalance,
        getCurrencySymbol,
    };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};