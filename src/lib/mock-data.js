const mockData = {
  products: [
    { id: 1, name: 'Wireless Mouse', sku: 'WM-001', category: 'Electronics', purchasePrice: 15.00, salePrice: 29.99, stock: 15, lowStockThreshold: 10, expireDate: '2026-12-31', image: null, unit: 'piece', saleBy: 'Quantity' },
    { id: 2, name: 'Mechanical Keyboard', sku: 'MK-002', category: 'Electronics', purchasePrice: 75.00, salePrice: 129.99, stock: 80, lowStockThreshold: 20, expireDate: '2027-01-15', image: null, unit: 'piece', saleBy: 'Quantity' },
    { id: 3, name: 'USB-C Hub', sku: 'UCH-003', category: 'Accessories', purchasePrice: 25.00, salePrice: 49.99, stock: 5, lowStockThreshold: 5, expireDate: '2025-10-20', image: null, unit: 'piece', saleBy: 'Quantity' },
    { id: 4, name: 'Laptop Stand', sku: 'LS-004', category: 'Accessories', purchasePrice: 20.00, salePrice: 39.99, stock: 200, lowStockThreshold: 30, expireDate: null, image: null, unit: 'piece', saleBy: 'Quantity' },
    { id: 5, name: 'Webcam 1080p', sku: 'WC-005', category: 'Electronics', purchasePrice: 40.00, salePrice: 69.99, stock: 95, lowStockThreshold: 15, expireDate: '2025-11-30', image: null, unit: 'piece', saleBy: 'Quantity' },
  ],
  sales: [
    {
      id: 'INV-001', date: '2025-09-10', customer: 'John Doe', customerId: 1, status: 'Paid', total: 79.98,
      items: [
        { productId: 1, name: 'Wireless Mouse', quantity: 1, price: 29.99 },
        { productId: 3, name: 'USB-C Hub', quantity: 1, price: 49.99 },
      ],
      subtotal: 79.98, discount: 0, tax: 0, paymentMethod: 'Card', paidAmount: 79.98
    },
    {
      id: 'INV-002', date: '2025-09-10', customer: 'Jane Smith', customerId: 2, status: 'Paid', total: 129.99,
      items: [{ productId: 2, name: 'Mechanical Keyboard', quantity: 1, price: 129.99 }],
      subtotal: 129.99, discount: 0, tax: 0, paymentMethod: 'Cash', paidAmount: 129.99
    },
  ],
  purchases: [
    { id: 'PO-001', date: '2025-09-01', supplier: 'TechSupplier Inc.', total: 3750.00 },
    { id: 'PO-002', date: '2025-09-05', supplier: 'AccessoryWorld', total: 5000.00 },
  ],
  salesReturns: [
    { id: 'SR-1', date: '2025-09-11', saleId: 'INV-001', amount: 29.99, reason: 'Faulty unit' },
  ],
  purchaseReturns: [],
  expenses: [
    { id: 1, date: '2025-09-01', category: 'Rent', details: 'September Office Rent', amount: 1500.00 },
    { id: 2, date: '2025-09-05', category: 'Utilities', details: 'Electricity Bill', amount: 250.00 },
    { id: 3, date: '2025-09-10', category: 'Marketing', details: 'Social Media Campaign', amount: 500.00 },
  ],
  stockAdjustments: [
    { id: 1, date: '2025-09-02', productId: 1, productName: 'Wireless Mouse', quantity: -2, type: 'Out', reason: 'Damaged in warehouse' },
    { id: 2, date: '2025-09-06', productId: 4, productName: 'Laptop Stand', quantity: 10, type: 'In', reason: 'Inventory recount correction' },
  ],
  journal: [
    { id: 1, date: '2025-09-10', details: 'Sale INV-001', account: 'Sales', debit: 0, credit: 79.98 },
    { id: 2, date: '2025-09-10', details: 'Sale INV-001', account: 'Accounts Receivable', debit: 79.98, credit: 0 },
    { id: 3, date: '2025-09-01', details: 'Expense: Rent', account: 'Rent Expense', debit: 1500.00, credit: 0 },
    { id: 4, date: '2025-09-01', details: 'Expense: Rent', account: 'Cash', debit: 0, credit: 1500.00 },
  ],
  customers: [
    { id: 1, name: 'John Doe', phone: '123-456-7890', email: 'john.doe@example.com', address: '123 Main St', city: 'Anytown', openingBalance: 0, creditLimit: 500 },
    { id: 2, name: 'Jane Smith', phone: '987-654-3210', email: 'jane.smith@example.com', address: '456 Oak Ave', city: 'Otherville', openingBalance: 100, creditLimit: 1000 },
  ],
  customerPayments: [
      { id: 1, customerId: 1, date: '2025-09-10', amount: 79.98, type: 'Sale Payment', reference: 'INV-001' },
      { id: 2, customerId: 2, date: '2025-09-10', amount: 129.99, type: 'Sale Payment', reference: 'INV-002' },
  ]
};

export default mockData;