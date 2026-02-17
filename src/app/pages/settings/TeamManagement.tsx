import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router';
import { projectId } from '/utils/supabase/info';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Checkbox } from '../../components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog';
import { toast } from 'sonner';
import { UserPlus } from 'lucide-react';

interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: string;
  permissions: {
    can_add_product: boolean;
    can_edit_product: boolean;
    can_delete_product: boolean;
    can_add_item: boolean;
    can_delete_item: boolean;
  };
}

export function TeamManagement() {
  const { user, accessToken, refreshPermissions } = useAuth();
  const navigate = useNavigate();
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [addStaffOpen, setAddStaffOpen] = useState(false);
  const [editingPermissions, setEditingPermissions] = useState<string | null>(null);
  const [newStaff, setNewStaff] = useState({
    name: '',
    email: '',
    password: '',
  });

  const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-e179288f`;

  // Check if user is admin
  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/settings/profile');
    } else {
      fetchStaffMembers();
    }
  }, [user]);

  const fetchStaffMembers = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/staff`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setStaffMembers(data.staff || []);
      }
    } catch (error) {
      console.error('Error fetching staff members:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddStaff = async () => {
    if (!newStaff.name || !newStaff.email || !newStaff.password) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          ...newStaff,
          role: 'staff',
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to add staff member');
      }

      toast.success('Staff member added successfully');
      setAddStaffOpen(false);
      setNewStaff({ name: '', email: '', password: '' });
      fetchStaffMembers();
    } catch (error: any) {
      console.error('Error adding staff member:', error);
      toast.error(error.message || 'Failed to add staff member');
    }
  };

  const handleUpdatePermissions = async (staffId: string, permissions: any) => {
    try {
      const response = await fetch(`${API_BASE}/staff/${staffId}/permissions`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify(permissions),
      });

      if (!response.ok) {
        throw new Error('Failed to update permissions');
      }

      toast.success('Permissions updated successfully');
      fetchStaffMembers();
      
      // Refresh permissions if updating current user
      if (user?.id === staffId) {
        await refreshPermissions();
      }
    } catch (error) {
      console.error('Error updating permissions:', error);
      toast.error('Failed to update permissions');
    }
  };

  const togglePermission = (staff: StaffMember, permissionKey: string) => {
    const newPermissions = {
      ...staff.permissions,
      [permissionKey]: !staff.permissions[permissionKey as keyof typeof staff.permissions],
    };
    handleUpdatePermissions(staff.id, newPermissions);
  };

  if (user?.role !== 'admin') {
    return null;
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Team Management</h2>
          <p className="text-gray-600 mt-1">Manage staff members and their permissions</p>
        </div>
        <Button
          onClick={() => setAddStaffOpen(true)}
          className="bg-amber-600 hover:bg-amber-700"
        >
          <UserPlus className="w-4 h-4 mr-2" />
          Add Staff Member
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-600">Loading staff members...</p>
        </div>
      ) : staffMembers.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-600">No staff members yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {staffMembers.map((staff) => (
            <Card key={staff.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{staff.name}</CardTitle>
                    <p className="text-sm text-gray-600">{staff.email}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm text-gray-700">Permissions</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={`add-product-${staff.id}`}
                        checked={staff.permissions.can_add_product}
                        onCheckedChange={() => togglePermission(staff, 'can_add_product')}
                      />
                      <Label htmlFor={`add-product-${staff.id}`} className="cursor-pointer">
                        Add Product
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={`edit-product-${staff.id}`}
                        checked={staff.permissions.can_edit_product}
                        onCheckedChange={() => togglePermission(staff, 'can_edit_product')}
                      />
                      <Label htmlFor={`edit-product-${staff.id}`} className="cursor-pointer">
                        Edit Product
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={`delete-product-${staff.id}`}
                        checked={staff.permissions.can_delete_product}
                        onCheckedChange={() => togglePermission(staff, 'can_delete_product')}
                      />
                      <Label htmlFor={`delete-product-${staff.id}`} className="cursor-pointer">
                        Delete Product
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={`add-item-${staff.id}`}
                        checked={staff.permissions.can_add_item}
                        onCheckedChange={() => togglePermission(staff, 'can_add_item')}
                      />
                      <Label htmlFor={`add-item-${staff.id}`} className="cursor-pointer">
                        Add Item (Stock In)
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={`delete-item-${staff.id}`}
                        checked={staff.permissions.can_delete_item}
                        onCheckedChange={() => togglePermission(staff, 'can_delete_item')}
                      />
                      <Label htmlFor={`delete-item-${staff.id}`} className="cursor-pointer">
                        Delete Item (Stock Out)
                      </Label>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Staff Dialog */}
      <Dialog open={addStaffOpen} onOpenChange={setAddStaffOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Staff Member</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="staff-name">Name</Label>
              <Input
                id="staff-name"
                value={newStaff.name}
                onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
                placeholder="Enter staff name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="staff-email">Email</Label>
              <Input
                id="staff-email"
                type="email"
                value={newStaff.email}
                onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                placeholder="Enter staff email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="staff-password">Password</Label>
              <Input
                id="staff-password"
                type="password"
                value={newStaff.password}
                onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })}
                placeholder="Enter password"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddStaffOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddStaff} className="bg-amber-600 hover:bg-amber-700">
              Add Staff Member
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}