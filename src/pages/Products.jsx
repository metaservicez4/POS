import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import PageShell from '@/components/PageShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Edit, Trash2, Eye, Upload, Download, Search } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { useToast } from '@/components/ui/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import ExcelJS from 'exceljs';

const Products = () => {
  const { data, deleteProduct, addProduct, settings, getCurrencySymbol } = useAppContext();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRows, setSelectedRows] = useState([]);
  const currencySymbol = getCurrencySymbol(settings.currency);

  const filteredProducts = useMemo(() => {
    return (data.products || []).filter(p =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.sku && p.sku.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [data.products, searchTerm]);

  const handleDelete = (productId) => {
    deleteProduct(productId);
    toast({ title: "Success", description: "Product deleted successfully." });
  };

  const handleBulkDelete = () => {
    selectedRows.forEach(id => deleteProduct(id));
    toast({ title: "Success", description: `${selectedRows.length} products deleted.` });
    setSelectedRows([]);
  };

  const handleSelectRow = (id) => {
    setSelectedRows(prev => prev.includes(id) ? prev.filter(rowId => rowId !== id) : [...prev, id]);
  };

  const handleSelectAll = (e) => {
    const isChecked = e.target.checked || e === '[object Object]';
    setSelectedRows(isChecked ? filteredProducts.map(p => p.id) : []);
  };

  const handleExport = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Products');

    worksheet.columns = [
      { header: 'Name', key: 'name', width: 30 },
      { header: 'SKU', key: 'sku', width: 20 },
      { header: 'Category', key: 'category', width: 20 },
      { header: 'Purchase Price', key: 'purchasePrice', width: 15 },
      { header: 'Sale Price', key: 'salePrice', width: 15 },
      { header: 'Stock', key: 'stock', width: 10 },
      { header: 'Low Stock Threshold', key: 'lowStockThreshold', width: 20 },
      { header: 'Expire Date', key: 'expireDate', width: 15 },
      { header: 'Sale By', key: 'saleBy', width: 15 },
      { header: 'Unit', key: 'unit', width: 10 },
      { header: 'Weight Unit', key: 'weightUnit', width: 15 },
      { header: 'Volume Unit', key: 'volumeUnit', width: 15 },
      { header: 'Carton Sale Price', key: 'cartonSalePrice', width: 20 },
      { header: 'Carton Pieces', key: 'cartonPieces', width: 15 },
    ];

    filteredProducts.forEach(p => {
      worksheet.addRow({
        name: p.name,
        sku: p.sku,
        category: p.category,
        purchasePrice: p.purchasePrice,
        salePrice: p.salePrice,
        stock: p.stock,
        lowStockThreshold: p.lowStockThreshold,
        expireDate: p.expireDate,
        saleBy: p.saleBy,
        unit: p.unit,
        weightUnit: p.weightUnit,
        volumeUnit: p.volumeUnit,
        cartonSalePrice: p.cartonSalePrice,
        cartonPieces: p.cartonPieces,
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'products.xlsx';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImport = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const buffer = e.target.result;
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(buffer);
        const worksheet = workbook.getWorksheet(1);
        
        const headers = worksheet.getRow(1).values.slice(1);
        let importedCount = 0;

        worksheet.eachRow((row, rowNumber) => {
          if (rowNumber > 1) {
            const rowData = {};
            row.values.slice(1).forEach((value, index) => {
              rowData[headers[index]] = value;
            });

            const newProduct = {
              name: rowData['Name'],
              sku: rowData['SKU'],
              category: rowData['Category'],
              purchasePrice: parseFloat(rowData['Purchase Price']) || 0,
              salePrice: parseFloat(rowData['Sale Price']) || 0,
              stock: parseInt(rowData['Stock']) || 0,
              lowStockThreshold: parseInt(rowData['Low Stock Threshold']) || 0,
              expireDate: rowData['Expire Date'] instanceof Date ? rowData['Expire Date'].toISOString().split('T')[0] : null,
              saleBy: rowData['Sale By'] || 'Quantity',
              unit: rowData['Unit'] || 'pc',
              weightUnit: rowData['Weight Unit'] || 'kg',
              volumeUnit: rowData['Volume Unit'] || 'l',
              cartonSalePrice: parseFloat(rowData['Carton Sale Price']) || 0,
              cartonPieces: parseInt(rowData['Carton Pieces']) || 0,
              image: null,
            };
            addProduct(newProduct, rowNumber);
            importedCount++;
          }
        });
        toast({ title: 'Success', description: `${importedCount} products imported successfully.` });
      } catch (error) {
        console.error("Import error:", error);
        toast({ title: 'Import Error', description: 'Failed to import products. Please check file format.', variant: 'destructive' });
      }
    };
    reader.readAsArrayBuffer(file);
    event.target.value = null;
  };

  return (
    <PageShell title="Products">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Products</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => document.getElementById('import-input').click()}>
            <Upload className="mr-2 h-4 w-4" /> Import
          </Button>
          <Input type="file" id="import-input" className="hidden" accept=".xlsx" onChange={handleImport} />
          <Button variant="outline" onClick={handleExport}><Download className="mr-2 h-4 w-4" /> Export</Button>
          <Button className="gradient-button" onClick={() => navigate('/products/upload')}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add Product
          </Button>
        </div>
      </div>
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>All Products</CardTitle>
            <div className="flex gap-2 items-center">
              {selectedRows.length > 0 && (
                <AlertDialog>
                  <AlertDialogTrigger asChild><Button variant="destructive"><Trash2 className="mr-2 h-4 w-4" /> Delete ({selectedRows.length})</Button></AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>This will permanently delete {selectedRows.length} products.</AlertDialogDescription></AlertDialogHeader>
                    <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={handleBulkDelete} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction></AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
              <div className="relative w-full max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search by name or SKU..." className="pl-9" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase">
                <tr>
                  <th scope="col" className="p-4"><Checkbox onCheckedChange={handleSelectAll} checked={selectedRows.length === filteredProducts.length && filteredProducts.length > 0} /></th>
                  <th scope="col" className="px-6 py-3">Name</th>
                  <th scope="col" className="px-6 py-3">SKU</th>
                  <th scope="col" className="px-6 py-3">Category</th>
                  <th scope="col" className="px-6 py-3 text-right">Sale Price</th>
                  <th scope="col" className="px-6 py-3 text-right">Stock</th>
                  <th scope="col" className="px-6 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="border-b border-border/60 hover:bg-accent">
                    <td className="p-4"><Checkbox checked={selectedRows.includes(product.id)} onCheckedChange={() => handleSelectRow(product.id)} /></td>
                    <td className="px-6 py-4 font-medium whitespace-nowrap">{product.name}</td>
                    <td className="px-6 py-4">{product.sku}</td>
                    <td className="px-6 py-4">{product.category}</td>
                    <td className="px-6 py-4 text-right">{currencySymbol}{product.salePrice.toFixed(2)}</td>
                    <td className="px-6 py-4 text-right">{product.stock}</td>
                    <td className="px-6 py-4 text-center">
                       <div className="flex justify-center gap-1">
                        <Button variant="ghost" size="icon" onClick={() => { setSelectedProduct(product); setIsViewOpen(true); }}><Eye className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => navigate('/products/upload', { state: { product } })}><Edit className="h-4 w-4" /></Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild><Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive" /></Button></AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>This will permanently delete the product.</AlertDialogDescription></AlertDialogHeader>
                            <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => handleDelete(product.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction></AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Product Details</DialogTitle></DialogHeader>
          {selectedProduct && (
            <div className="space-y-2 py-4">
              <p><strong>Name:</strong> {selectedProduct.name}</p>
              <p><strong>SKU:</strong> {selectedProduct.sku}</p>
              <p><strong>Category:</strong> {selectedProduct.category}</p>
              <p><strong>Sale By:</strong> {selectedProduct.saleBy || 'Quantity'}</p>
              <p><strong>Stock:</strong> {selectedProduct.stock}</p>
              <p><strong>Low Stock Threshold:</strong> {selectedProduct.lowStockThreshold}</p>
              <p><strong>Sale Price:</strong> {currencySymbol}{selectedProduct.salePrice.toFixed(2)}</p>
              <p><strong>Purchase Price:</strong> {currencySymbol}{selectedProduct.purchasePrice.toFixed(2)}</p>
              {selectedProduct.cartonSalePrice > 0 && <p><strong>Carton Price:</strong> {currencySymbol}{selectedProduct.cartonSalePrice.toFixed(2)}</p>}
              {selectedProduct.cartonPieces > 0 && <p><strong>Pieces in Carton:</strong> {selectedProduct.cartonPieces}</p>}
              <p><strong>Expire Date:</strong> {selectedProduct.expireDate ? new Date(selectedProduct.expireDate).toLocaleDateString() : 'N/A'}</p>
              <p><strong>Description:</strong> {selectedProduct.description}</p>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setIsViewOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
};

export default Products;