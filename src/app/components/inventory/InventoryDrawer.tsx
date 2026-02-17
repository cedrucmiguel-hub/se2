import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { projectId } from '/utils/supabase/info';
import { Button } from '../ui/button';
import { X, Minus, Plus } from 'lucide-react';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { toast } from 'sonner';

interface Product {
  id: string;
  name: string;
  size: string;
  category: string;
  price: number;
  image_url: string;
}

interface InventoryItem {
  date: string;
  product_id: string;
  beg: number;
  in: number;
  out: number;
  total: number;
  end: number;
}

interface InventoryDrawerProps {
  selectedProductId: string | null;
  onClose: () => void;
  selectedDate: string;
  onUpdate: () => void;
}

export function InventoryDrawer({ selectedProductId, onClose, selectedDate, onUpdate }: InventoryDrawerProps) {
  const { accessToken, permissions } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [inventory, setInventory] = useState<InventoryItem | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalItems, setTotalItems] = useState(0);

  // Edit form state
  const [editData, setEditData] = useState({
    name: '',
    size: '',
    category: '',
    price: 0,
    beg: 0,
    in: 0,
    out: 0,
  });

  const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-e179288f`;

  useEffect(() => {
    if (selectedProductId) {
      fetchProductAndInventory();
    } else {
      fetchOverviewData();
    }
  }, [selectedProductId, selectedDate]);

  const fetchProductAndInventory = async () => {
    if (!selectedProductId) return;
    
    setLoading(true);
    try {
      // Fetch product
      const productRes = await fetch(`${API_BASE}/products/${selectedProductId}`, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });
      
      if (productRes.ok) {
        const productData = await productRes.json();
        setProduct(productData.product);
        setEditData({
          name: productData.product.name,
          size: productData.product.size,
          category: productData.product.category,
          price: productData.product.price,
          beg: 0,
          in: 0,
          out: 0,
        });
      }

      // Fetch inventory for selected date
      const invRes = await fetch(`${API_BASE}/inventory/${selectedDate}/${selectedProductId}`, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });

      if (invRes.ok) {
        const invData = await invRes.json();
        setInventory(invData.inventory);
        setEditData(prev => ({
          ...prev,
          beg: invData.inventory.beg,
          in: invData.inventory.in,
          out: invData.inventory.out,
        }));
      }
    } catch (error) {
      console.error('Error fetching product/inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOverviewData = async () => {
    try {
      const response = await fetch(`${API_BASE}/products`, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });

      if (response.ok) {
        const data = await response.json();
        setTotalProducts(data.products?.length || 0);
      }

      const invResponse = await fetch(`${API_BASE}/inventory/${selectedDate}`, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });

      if (invResponse.ok) {
        const invData = await invResponse.json();
        const total = invData.inventory?.reduce((sum: number, item: any) => sum + (item.end || 0), 0) || 0;
        setTotalItems(total);
      }
    } catch (error) {
      console.error('Error fetching overview data:', error);
    }
  };

  const handleSave = async () => {
    if (!selectedProductId) return;

    setLoading(true);
    try {
      // Update product details
      const productRes = await fetch(`${API_BASE}/products/${selectedProductId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          name: editData.name,
          size: editData.size,
          category: editData.category,
          price: editData.price,
        }),
      });

      if (!productRes.ok) {
        throw new Error('Failed to update product');
      }

      // Update inventory
      const invRes = await fetch(`${API_BASE}/inventory/${selectedDate}/${selectedProductId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          beg: editData.beg,
          in: editData.in,
          out: editData.out,
        }),
      });

      if (!invRes.ok) {
        const error = await invRes.json();
        throw new Error(error.error || 'Failed to update inventory');
      }

      toast.success('Changes saved successfully');
      setEditMode(false);
      await fetchProductAndInventory();
      onUpdate();
    } catch (error: any) {
      console.error('Error saving changes:', error);
      toast.error(error.message || 'Failed to save changes');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (product && inventory) {
      setEditData({
        name: product.name,
        size: product.size,
        category: product.category,
        price: product.price,
        beg: inventory.beg,
        in: inventory.in,
        out: inventory.out,
      });
    }
    setEditMode(false);
  };

  const canEdit = permissions?.can_edit_product;
  const canAddItem = permissions?.can_add_item;
  const canDeleteItem = permissions?.can_delete_item;

  // Calculate totals
  const calculatedTotal = editData.beg + editData.in;
  const calculatedEnd = calculatedTotal - editData.out;

  if (!selectedProductId) {
    // Overview mode
    return (
      <div className="w-80 bg-gray-900 text-white p-6 overflow-auto">
        <h2 className="text-xl font-bold mb-8">OVERVIEW</h2>
        
        <div className="space-y-6">
          <div className="bg-gray-800 p-4 rounded-lg">
            <p className="text-sm text-gray-400 mb-2">TOTAL NO. OF ITEMS</p>
            <p className="text-4xl font-bold">{totalItems}</p>
          </div>

          <div className="bg-gray-800 p-4 rounded-lg">
            <p className="text-sm text-gray-400 mb-2">TOTAL NO. OF PRODUCTS</p>
            <p className="text-4xl font-bold">{totalProducts}</p>
          </div>
        </div>
      </div>
    );
  }

  if (loading || !product || !inventory) {
    return (
      <div className="w-96 bg-gray-900 text-white p-6 flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (editMode) {
    // Edit mode
    return (
      <div className="w-96 bg-gray-900 text-white p-6 overflow-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">EDIT MODE</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Product Image */}
          <div className="space-y-2">
            <ImageWithFallback
              src={product.image_url || 'https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=400'}
              alt={product.name}
              className="w-full h-48 object-cover rounded-lg"
            />
            <Button variant="outline" size="sm" className="w-full">
              Edit Image
            </Button>
          </div>

          {/* Product Details */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-white">Display Name</Label>
              <Input
                value={editData.name}
                onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                className="bg-gray-800 border-gray-700 text-white"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-white">Size</Label>
              <Input
                value={editData.size}
                onChange={(e) => setEditData({ ...editData, size: e.target.value })}
                className="bg-gray-800 border-gray-700 text-white"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-white">Category</Label>
              <Input
                value={editData.category}
                onChange={(e) => setEditData({ ...editData, category: e.target.value })}
                className="bg-gray-800 border-gray-700 text-white"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-white">Price</Label>
              <Input
                type="number"
                value={editData.price}
                onChange={(e) => setEditData({ ...editData, price: parseFloat(e.target.value) || 0 })}
                className="bg-gray-800 border-gray-700 text-white"
              />
            </div>
          </div>

          {/* Inventory Quantities */}
          <div className="space-y-4 pt-4 border-t border-gray-700">
            <div className="space-y-2">
              <Label className="text-white">Beginning Inventory (Qty)</Label>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditData({ ...editData, beg: Math.max(0, editData.beg - 1) })}
                  className="bg-gray-800 border-gray-700 hover:bg-gray-700"
                >
                  <Minus className="w-4 h-4" />
                </Button>
                <Input
                  type="number"
                  value={editData.beg}
                  onChange={(e) => setEditData({ ...editData, beg: parseInt(e.target.value) || 0 })}
                  className="bg-gray-800 border-gray-700 text-white text-center"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditData({ ...editData, beg: editData.beg + 1 })}
                  className="bg-gray-800 border-gray-700 hover:bg-gray-700"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-white">Addtl Stock In</Label>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditData({ ...editData, in: Math.max(0, editData.in - 1) })}
                  disabled={!canAddItem}
                  className="bg-gray-800 border-gray-700 hover:bg-gray-700"
                >
                  <Minus className="w-4 h-4" />
                </Button>
                <Input
                  type="number"
                  value={editData.in}
                  onChange={(e) => setEditData({ ...editData, in: parseInt(e.target.value) || 0 })}
                  disabled={!canAddItem}
                  className="bg-gray-800 border-gray-700 text-white text-center"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditData({ ...editData, in: editData.in + 1 })}
                  disabled={!canAddItem}
                  className="bg-gray-800 border-gray-700 hover:bg-gray-700"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="bg-gray-800 p-3 rounded">
              <Label className="text-gray-400 text-sm">Total Stock in Warehouse</Label>
              <p className="text-2xl font-bold">{calculatedTotal}</p>
            </div>

            <div className="space-y-2">
              <Label className="text-white">Stock out from Warehouse</Label>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditData({ ...editData, out: Math.max(0, editData.out - 1) })}
                  disabled={!canDeleteItem}
                  className="bg-gray-800 border-gray-700 hover:bg-gray-700"
                >
                  <Minus className="w-4 h-4" />
                </Button>
                <Input
                  type="number"
                  value={editData.out}
                  onChange={(e) => setEditData({ ...editData, out: parseInt(e.target.value) || 0 })}
                  disabled={!canDeleteItem}
                  className="bg-gray-800 border-gray-700 text-white text-center"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditData({ ...editData, out: editData.out + 1 })}
                  disabled={!canDeleteItem}
                  className="bg-gray-800 border-gray-700 hover:bg-gray-700"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="bg-gray-800 p-3 rounded">
              <Label className="text-gray-400 text-sm">Total End Stock</Label>
              <p className={`text-2xl font-bold ${calculatedEnd < 0 ? 'text-red-500' : ''}`}>
                {calculatedEnd}
              </p>
              {calculatedEnd < 0 && (
                <p className="text-sm text-red-500 mt-1">Stock out cannot exceed total stock</p>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button onClick={handleCancel} variant="outline" className="flex-1">
              CLOSE
            </Button>
            <Button
              onClick={handleSave}
              disabled={loading || calculatedEnd < 0}
              className="flex-1 bg-amber-600 hover:bg-amber-700"
            >
              SAVE
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // View mode
  return (
    <div className="w-96 bg-gray-900 text-white p-6 overflow-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">ITEM OVERVIEW</h2>
        <button onClick={onClose} className="text-gray-400 hover:text-white">
          <X className="w-5 h-5" />
        </button>
      </div>

      {canEdit && (
        <Button
          onClick={() => setEditMode(true)}
          variant="outline"
          className="w-full mb-6"
        >
          Edit
        </Button>
      )}

      <div className="space-y-6">
        {/* Product Image */}
        <ImageWithFallback
          src={product.image_url || 'https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=400'}
          alt={product.name}
          className="w-full h-48 object-cover rounded-lg"
        />

        {/* Product Details */}
        <div className="space-y-4">
          <div>
            <Label className="text-gray-400 text-sm">Display Name</Label>
            <p className="text-lg font-semibold">{product.name}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-gray-400 text-sm">Size</Label>
              <p className="text-lg">{product.size}</p>
            </div>
            <div>
              <Label className="text-gray-400 text-sm">Category</Label>
              <p className="text-lg">{product.category}</p>
            </div>
          </div>

          <div>
            <Label className="text-gray-400 text-sm">Price</Label>
            <p className="text-lg">₱{product.price.toFixed(2)}</p>
          </div>
        </div>

        {/* Inventory Details */}
        <div className="space-y-4 pt-4 border-t border-gray-700">
          <div>
            <Label className="text-gray-400 text-sm">Beginning Inventory (Qty)</Label>
            <p className="text-2xl font-bold">{inventory.beg}</p>
          </div>

          <div>
            <Label className="text-gray-400 text-sm">Addtl Stock In</Label>
            <p className="text-2xl font-bold">{inventory.in}</p>
          </div>

          <div>
            <Label className="text-gray-400 text-sm">Total Stock in Warehouse</Label>
            <p className="text-2xl font-bold">{inventory.total}</p>
          </div>

          <div>
            <Label className="text-gray-400 text-sm">Stock out from Warehouse</Label>
            <p className="text-2xl font-bold">{inventory.out}</p>
          </div>

          <div>
            <Label className="text-gray-400 text-sm">Total End Stock</Label>
            <p className="text-2xl font-bold">{inventory.end}</p>
          </div>
        </div>

        {/* Close Button */}
        <Button onClick={onClose} variant="outline" className="w-full mt-6">
          CLOSE
        </Button>
      </div>
    </div>
  );
}
