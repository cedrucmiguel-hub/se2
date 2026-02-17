import { useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { AlertTriangle, Download, Upload, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export function DataControls() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/settings/profile');
    }
  }, [user]);

  const handleExportData = () => {
    toast.success('Data export started. This may take a few moments.');
  };

  const handleImportData = () => {
    toast.info('Data import feature coming soon');
  };

  const handleClearInventory = () => {
    if (confirm('Are you sure you want to clear all inventory data? This action cannot be undone.')) {
      toast.success('Inventory data cleared');
    }
  };

  const handleDeleteAllProducts = () => {
    if (confirm('Are you sure you want to delete all products? This action cannot be undone.')) {
      toast.success('All products deleted');
    }
  };

  if (user?.role !== 'admin') {
    return null;
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Data Controls</h2>
        <p className="text-gray-600 mt-1">Manage your inventory data</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Import / Export</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-4 p-4 bg-blue-50 rounded-lg">
            <Download className="w-5 h-5 text-blue-600 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-semibold text-gray-900">Export Data</h4>
              <p className="text-sm text-gray-600 mt-1">
                Download all inventory data, products, and daily sheets as Excel files
              </p>
              <Button
                onClick={handleExportData}
                variant="outline"
                className="mt-3"
              >
                <Download className="w-4 h-4 mr-2" />
                Export to Excel
              </Button>
            </div>
          </div>

          <div className="flex items-start gap-4 p-4 bg-green-50 rounded-lg">
            <Upload className="w-5 h-5 text-green-600 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-semibold text-gray-900">Import Data</h4>
              <p className="text-sm text-gray-600 mt-1">
                Upload Excel files to import products and inventory data
              </p>
              <Button
                onClick={handleImportData}
                variant="outline"
                className="mt-3"
              >
                <Upload className="w-4 h-4 mr-2" />
                Import from Excel
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-red-200">
        <CardHeader>
          <div className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="w-5 h-5" />
            <CardTitle>Danger Zone</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-red-50 rounded-lg">
            <h4 className="font-semibold text-gray-900">Clear Inventory Data</h4>
            <p className="text-sm text-gray-600 mt-1">
              Remove all daily inventory records. Products will remain.
            </p>
            <Button
              onClick={handleClearInventory}
              variant="outline"
              className="mt-3 border-red-300 text-red-700 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear Inventory
            </Button>
          </div>

          <div className="p-4 bg-red-50 rounded-lg">
            <h4 className="font-semibold text-gray-900">Delete All Products</h4>
            <p className="text-sm text-gray-600 mt-1">
              Permanently delete all products and their associated inventory data.
            </p>
            <Button
              onClick={handleDeleteAllProducts}
              variant="outline"
              className="mt-3 border-red-300 text-red-700 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete All Products
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}