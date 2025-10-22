import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PageShell from '@/components/PageShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppContext } from '@/context/AppContext';
import { useToast } from '@/components/ui/use-toast';
import { UploadCloud, Camera, VideoOff } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';

const UploadProducts = () => {
  const { addProduct, updateProduct } = useAppContext();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const productToEdit = location.state?.product;

  const [formData, setFormData] = useState(
    productToEdit || {
      name: '', sku: '', category: '', purchasePrice: '', salePrice: '', stock: '',
      expireDate: '', lowStockThreshold: '', description: '', cartonSalePrice: '',
      cartonPieces: '', saleBy: 'Quantity', image: null, unit: 'pc',
      weightUnit: 'kg', volumeUnit: 'l'
    }
  );
  const [imagePreview, setImagePreview] = useState(productToEdit?.image || null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const videoRef = useRef(null);
  const scannerRef = useRef(null);

  const startScanner = async () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          
          const { default: BarcodeDetector } = await import('barcode-detector');
          const barcodeDetector = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_39', 'code_128', 'itf'] });

          const detect = async () => {
            if (!videoRef.current || videoRef.current.paused || videoRef.current.ended) return;
            try {
              const barcodes = await barcodeDetector.detect(videoRef.current);
              if (barcodes.length > 0) {
                setFormData(prev => ({...prev, sku: barcodes[0].rawValue}));
                toast({title: "Barcode Scanned", description: `SKU set to ${barcodes[0].rawValue}`});
                stopScanner();
              } else {
                scannerRef.current = requestAnimationFrame(detect);
              }
            } catch (error) {
              console.error("Barcode detection failed:", error);
            }
          };
          scannerRef.current = requestAnimationFrame(detect);
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        toast({ title: "Camera Error", description: "Could not access camera. Please check permissions.", variant: "destructive" });
        setIsScannerOpen(false);
      }
    }
  };

  const stopScanner = () => {
    if (scannerRef.current) {
      cancelAnimationFrame(scannerRef.current);
      scannerRef.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsScannerOpen(false);
  };

  useEffect(() => {
    if (isScannerOpen) {
      startScanner();
    } else {
      stopScanner();
    }
    return () => stopScanner();
  }, [isScannerOpen]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSelectChange = (id, value) => {
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setFormData(prev => ({ ...prev, image: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const productData = {
        ...formData,
        purchasePrice: parseFloat(formData.purchasePrice) || 0,
        salePrice: parseFloat(formData.salePrice) || 0,
        stock: parseInt(formData.stock, 10) || 0,
        lowStockThreshold: parseInt(formData.lowStockThreshold, 10) || 0,
        cartonSalePrice: parseFloat(formData.cartonSalePrice) || 0,
        cartonPieces: parseInt(formData.cartonPieces, 10) || 0,
    };
    
    if (productToEdit) {
      updateProduct({ ...productData, id: productToEdit.id });
      toast({ title: "Success", description: "Product updated successfully." });
    } else {
      addProduct(productData);
      toast({ title: "Success", description: "Product added successfully." });
    }
    navigate('/products');
  };

  return (
    <PageShell title={productToEdit ? 'Edit Product' : 'Add Product'}>
      <h1 className="text-3xl font-bold mb-6">{productToEdit ? 'Edit Product' : 'Add New Product'}</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader><CardTitle>Product Information</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2"><Label htmlFor="name">Name</Label><Input id="name" value={formData.name} onChange={handleChange} required /></div>
                <div className="space-y-2">
                  <Label htmlFor="sku">SKU / Barcode</Label>
                  <div className="flex gap-2">
                    <Input id="sku" value={formData.sku} onChange={handleChange} required />
                    <Button type="button" variant="outline" size="icon" onClick={() => setIsScannerOpen(true)}><Camera className="h-5 w-5" /></Button>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2"><Label htmlFor="category">Category</Label><Input id="category" value={formData.category} onChange={handleChange} /></div>
                  <div className="space-y-2"><Label htmlFor="saleBy">Sale By</Label><Select value={formData.saleBy} onValueChange={(v) => handleSelectChange('saleBy', v)}><SelectTrigger id="saleBy"><SelectValue placeholder="Select sale type" /></SelectTrigger><SelectContent><SelectItem value="Quantity">Quantity</SelectItem><SelectItem value="Weight">Weight</SelectItem><SelectItem value="Volume">Volume</SelectItem></SelectContent></Select></div>
              </div>
              {formData.saleBy === 'Quantity' && <div className="space-y-2"><Label htmlFor="unit">Unit (e.g., pc, bottle, can)</Label><Input id="unit" value={formData.unit} onChange={handleChange} /></div>}
              {formData.saleBy === 'Weight' && <div className="space-y-2"><Label htmlFor="weightUnit">Weight Unit</Label><Select value={formData.weightUnit} onValueChange={(v) => handleSelectChange('weightUnit', v)}><SelectTrigger id="weightUnit"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="kg">kg</SelectItem><SelectItem value="g">g</SelectItem><SelectItem value="lb">lb</SelectItem></SelectContent></Select></div>}
              {formData.saleBy === 'Volume' && <div className="space-y-2"><Label htmlFor="volumeUnit">Volume Unit</Label><Select value={formData.volumeUnit} onValueChange={(v) => handleSelectChange('volumeUnit', v)}><SelectTrigger id="volumeUnit"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="l">liter</SelectItem><SelectItem value="ml">ml</SelectItem><SelectItem value="gal">gallon</SelectItem></SelectContent></Select></div>}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2"><Label htmlFor="purchasePrice">Purchase Price</Label><Input id="purchasePrice" type="number" step="0.01" value={formData.purchasePrice} onChange={handleChange} /></div>
                <div className="space-y-2"><Label htmlFor="salePrice">Sale Price {formData.saleBy !== 'Quantity' && `(per ${formData.weightUnit || formData.volumeUnit})`}</Label><Input id="salePrice" type="number" step="0.01" value={formData.salePrice} onChange={handleChange} required /></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2"><Label htmlFor="cartonSalePrice">Carton Sales Price</Label><Input id="cartonSalePrice" type="number" step="0.01" value={formData.cartonSalePrice} onChange={handleChange} /></div>
                <div className="space-y-2"><Label htmlFor="cartonPieces">Pieces in Carton</Label><Input id="cartonPieces" type="number" value={formData.cartonPieces} onChange={handleChange} /></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2"><Label htmlFor="stock">Stock</Label><Input id="stock" type="number" value={formData.stock} onChange={handleChange} /></div>
                <div className="space-y-2"><Label htmlFor="lowStockThreshold">Low Stock Threshold</Label><Input id="lowStockThreshold" type="number" value={formData.lowStockThreshold} onChange={handleChange} /></div>
                <div className="space-y-2"><Label htmlFor="expireDate">Expire Date</Label><Input id="expireDate" type="date" value={formData.expireDate} onChange={handleChange} /></div>
              </div>
              <div className="space-y-2"><Label htmlFor="description">Description</Label><Textarea id="description" value={formData.description} onChange={handleChange} /></div>
            </CardContent>
          </Card>
          <div className="space-y-6">
            <Card>
              <CardHeader><CardTitle>Product Image</CardTitle></CardHeader>
              <CardContent>
                <div className="w-full h-48 border-2 border-dashed rounded-lg flex items-center justify-center mb-4">
                  {imagePreview ? <img src={imagePreview} alt="Product Preview" className="max-h-full max-w-full object-contain" /> : <UploadCloud className="h-12 w-12 text-muted-foreground" />}
                </div>
                <Input id="image-upload" type="file" accept="image/*" onChange={handleImageChange} />
              </CardContent>
            </Card>
          </div>
        </div>
        <div className="flex justify-end gap-4">
          <Button type="button" variant="secondary" onClick={() => navigate('/products')}>Cancel</Button>
          <Button type="submit" className="gradient-button">Save Product</Button>
        </div>
      </form>

      <Dialog open={isScannerOpen} onOpenChange={setIsScannerOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Scan Barcode</DialogTitle>
            <DialogDescription>Point the camera at a barcode to scan it.</DialogDescription>
          </DialogHeader>
          <div className="relative w-full aspect-video bg-black rounded-md overflow-hidden">
            <video ref={videoRef} className="w-full h-full object-cover" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-3/4 h-1/2 border-2 border-red-500 rounded-lg" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="destructive" onClick={stopScanner}><VideoOff className="mr-2 h-4 w-4" /> Stop Camera</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
};

export default UploadProducts;