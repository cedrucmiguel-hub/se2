import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { projectId, publicAnonKey } from '/utils/supabase/info';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Checkbox } from '../components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { Search, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { InventoryDrawer } from '../components/inventory/InventoryDrawer';
import { AddProductDialog } from '../components/inventory/AddProductDialog';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { cn } from '../components/ui/utils';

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

export function Inventory() {
  const { accessToken, permissions } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [inventory, setInventory] = useState<Record<string, InventoryItem>>({});
  const [selectedDate, setSelectedDate] = useState<string>(
    localStorage.getItem('selectedDate') || format(new Date(), 'yyyy-MM-dd')
  );
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set());
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [addProductOpen, setAddProductOpen] = useState(false);

  const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-e179288f`;

  useEffect(() => {
    fetchProducts();
    fetchInventory();
  }, [selectedDate]);

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_BASE}/products`, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });

      if (response.ok) {
        const data = await response.json();
        setProducts(data.products || []);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchInventory = async () => {
    try {
      const response = await fetch(`${API_BASE}/inventory/${selectedDate}`, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });

      if (response.ok) {
        const data = await response.json();
        const inventoryMap: Record<string, InventoryItem> = {};
        data.inventory.forEach((item: InventoryItem) => {
          inventoryMap[item.product_id] = item;
        });
        setInventory(inventoryMap);
      }
    } catch (error) {
      console.error('Error fetching inventory:', error);
    }
  };

  const getInventoryForProduct = (productId: string): InventoryItem => {
    return inventory[productId] || {
      date: selectedDate,
      product_id: productId,
      beg: 0,
      in: 0,
      out: 0,
      total: 0,
      end: 0,
    };
  };

  const categories = ['all', ...Array.from(new Set(products.map(p => p.category)))];

  const filteredProducts = products.filter(product => {
    const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedProducts(new Set(filteredProducts.map(p => p.id)));
    } else {
      setSelectedProducts(new Set());
    }
  };

  const handleSelectProduct = (productId: string, checked: boolean) => {
    const newSelected = new Set(selectedProducts);
    if (checked) {
      newSelected.add(productId);
    } else {
      newSelected.delete(productId);
    }
    setSelectedProducts(newSelected);
  };

  const handleRowClick = (productId: string) => {
    setSelectedProductId(productId);
  };

  const handleAddProduct = async (productData: any) => {
    await fetchProducts();
    setAddProductOpen(false);
  };

  const handleInventoryUpdate = async () => {
    await fetchInventory();
    await fetchProducts();
  };

  return (
    <div className="flex h-full">
      {/* Main content area */}
      <div className="flex-1 p-8 overflow-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Inventory</h1>
          {permissions?.can_add_product && (
            <button
              onClick={() => setAddProductOpen(true)}
              className="flex items-center gap-2 text-amber-600 hover:text-amber-700 font-medium"
            >
              <Plus className="w-5 h-5" />
              Add product
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-4 mb-6">
          <div className="w-48">
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.filter(c => c !== 'all').map(category => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Quick Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Selected Date Display */}
        <div className="mb-4 text-sm text-gray-600">
          Viewing inventory for: <span className="font-semibold text-gray-900">{format(new Date(selectedDate), 'MMMM dd, yyyy')}</span>
        </div>

        {/* Products Table */}
        <div className="bg-white rounded-lg border">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="p-4 text-left w-12">
                  <Checkbox
                    checked={selectedProducts.size === filteredProducts.length && filteredProducts.length > 0}
                    onCheckedChange={handleSelectAll}
                  />
                </th>
                <th className="p-4 text-left w-20">Image</th>
                <th className="p-4 text-left">Name</th>
                <th className="p-4 text-left">Size</th>
                <th className="p-4 text-left">Category</th>
                <th className="p-4 text-left">Price</th>
                <th className="p-4 text-left">Stock</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-500">
                    Loading products...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-500">
                    No products found
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const inv = getInventoryForProduct(product.id);
                  return (
                    <tr
                      key={product.id}
                      onClick={() => handleRowClick(product.id)}
                      className={cn(
                        "border-b hover:bg-gray-50 cursor-pointer transition-colors",
                        selectedProductId === product.id && "bg-blue-50 hover:bg-blue-50"
                      )}
                    >
                      <td className="p-4" onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          checked={selectedProducts.has(product.id)}
                          onCheckedChange={(checked) => handleSelectProduct(product.id, checked as boolean)}
                        />
                      </td>
                      <td className="p-4">
                        <ImageWithFallback
                          src={product.image_url || 'https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=100'}
                          alt={product.name}
                          className="w-12 h-12 object-cover rounded"
                        />
                      </td>
                      <td className="p-4 font-medium text-gray-900">{product.name}</td>
                      <td className="p-4 text-gray-600">{product.size}</td>
                      <td className="p-4 text-gray-600">{product.category}</td>
                      <td className="p-4 text-gray-900">₱{product.price.toFixed(2)}</td>
                      <td className="p-4">
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-semibold text-gray-900 text-base">{inv.end}</span>
                          <span className="text-gray-400 text-sm">/</span>
                          <span className="text-gray-600 text-sm">{inv.beg}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] text-gray-500 uppercase tracking-wide">END</span>
                          <span className="text-[10px] text-gray-400">/</span>
                          <span className="text-[10px] text-gray-500 uppercase tracking-wide">BEG</span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Right Drawer */}
      <InventoryDrawer
        selectedProductId={selectedProductId}
        onClose={() => setSelectedProductId(null)}
        selectedDate={selectedDate}
        onUpdate={handleInventoryUpdate}
      />

      {/* Add Product Dialog */}
      <AddProductDialog
        open={addProductOpen}
        onClose={() => setAddProductOpen(false)}
        onAdd={handleAddProduct}
      />
    </div>
  );
}
