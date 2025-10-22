import {
  LayoutDashboard,
  Box,
  ShoppingCart,
  Receipt,
  Undo2,
  Package,
  BarChart3,
  Book,
  Settings,
  Users,
  Printer,
  CreditCard,
  PackageX,
  History,
  FileText,
  ArrowLeftRight,
  UploadCloud,
  Contact,
} from 'lucide-react';

const navItems = [
    { href: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['Admin', 'Manager'], permissions: ['view'] },
    {
      label: 'Products',
      icon: Box,
      roles: ['Admin', 'Manager', 'Salesman'],
      submenu: [
        { href: '/products', label: 'All Products', icon: Package, roles: ['Admin', 'Manager', 'Salesman'], permissions: ['view'] },
        { href: '/products/upload', label: 'Upload Products', icon: UploadCloud, roles: ['Admin', 'Manager'], permissions: ['edit'] },
        { href: '/products/print-barcodes', label: 'Print Barcode', icon: Printer, roles: ['Admin', 'Manager'], permissions: ['edit'] },
        { href: '/products/low-stock', label: 'Low Stock', icon: PackageX, roles: ['Admin', 'Manager'], permissions: ['view'] },
        { href: '/products/expiry', label: 'Expiry Products', icon: History, roles: ['Admin', 'Manager'], permissions: ['view'] },
      ],
    },
    {
      label: 'Purchases',
      icon: ShoppingCart,
      roles: ['Admin', 'Manager'],
      submenu: [
        { href: '/purchases', label: 'All Purchases', icon: ShoppingCart, roles: ['Admin', 'Manager'], permissions: ['view'] },
        { href: '/purchases/returns', label: 'Purchase Returns', icon: Undo2, roles: ['Admin', 'Manager'], permissions: ['view'] },
      ],
    },
    { href: '/pos', label: 'POS', icon: Receipt, roles: ['Admin', 'Manager', 'Salesman'], permissions: ['edit'] },
    { 
      label: 'Sales / Invoices',
      icon: FileText, 
      roles: ['Admin', 'Manager'],
      submenu: [
        { href: '/sales-invoices', label: 'All Sales', icon: FileText, roles: ['Admin', 'Manager'], permissions: ['view'] },
        { href: '/sales-returns', label: 'Sales Returns', icon: Undo2, roles: ['Admin', 'Manager'], permissions: ['view'] },
      ]
    },
    {
      label: 'Customers',
      icon: Contact,
      roles: ['Admin', 'Manager'],
      submenu: [
        { href: '/customers', label: 'All Customers', icon: Contact, roles: ['Admin', 'Manager'], permissions: ['view'] },
        { href: '/customers/reports', label: 'Customer Reports', icon: BarChart3, roles: ['Admin', 'Manager'], permissions: ['view'] },
      ]
    },
    { href: '/stock', label: 'Stock In/Out', icon: ArrowLeftRight, roles: ['Admin', 'Manager'], permissions: ['view'] },
    { href: '/expenses', label: 'Expenses', icon: CreditCard, roles: ['Admin', 'Manager'], permissions: ['view'] },
    { href: '/reports', label: 'Reports', icon: BarChart3, roles: ['Admin', 'Manager'], permissions: ['view'] },
    { href: '/accounting', label: 'Journal & Ledger', icon: Book, roles: ['Admin'], permissions: ['view'] },
    { href: '/settings', label: 'Settings', icon: Settings, roles: ['Admin'], permissions: ['view'] },
    { href: '/users', label: 'Users', icon: Users, roles: ['Admin'], permissions: ['view'] },
];

export default navItems;