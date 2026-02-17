import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { X, CheckCircle } from 'lucide-react';

export function SetupGuide() {
  const [isVisible, setIsVisible] = useState(
    !localStorage.getItem('setup_guide_dismissed')
  );

  if (!isVisible) return null;

  const handleDismiss = () => {
    localStorage.setItem('setup_guide_dismissed', 'true');
    setIsVisible(false);
  };

  return (
    <div className="fixed bottom-4 right-4 w-96 z-50">
      <Card className="shadow-2xl border-amber-200">
        <CardHeader className="bg-amber-50">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Quick Setup Guide</CardTitle>
            <button
              onClick={handleDismiss}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </CardHeader>
        <CardContent className="pt-4 space-y-3">
          <h4 className="font-semibold text-sm">Getting Started:</h4>
          <div className="space-y-2 text-sm">
            <div className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
              <p>
                <strong>Create Admin Account:</strong> Sign up with role "Admin" to get full access
              </p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
              <p>
                <strong>Add Products:</strong> Go to Inventory and click "+ Add product"
              </p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
              <p>
                <strong>Manage Staff:</strong> Add staff members in Settings → Team Management
              </p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
              <p>
                <strong>Track Inventory:</strong> Select dates in Dashboard to view daily inventory
              </p>
            </div>
          </div>
          <Button
            onClick={handleDismiss}
            className="w-full bg-amber-600 hover:bg-amber-700 mt-4"
          >
            Got it!
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
