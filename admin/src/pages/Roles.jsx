import { useState } from 'react';
import { toast } from 'react-toastify';
import Loader from '../components/common/Loader';
import Button from '../components/common/Button';
import { useGetRolesQuery, useGetPermissionsQuery, useUpdateRolePermissionsMutation } from '../features/misc/miscApi';

export default function Roles() {
  const { data: rolesResp, isLoading } = useGetRolesQuery();
  const { data: permissionsResp } = useGetPermissionsQuery();
  const [updateRolePermissions, { isLoading: saving }] = useUpdateRolePermissionsMutation();
  const [selectedRole, setSelectedRole] = useState(null);
  const [checkedPermissions, setCheckedPermissions] = useState([]);

  if (isLoading) return <Loader />;

  const roles = rolesResp?.data || [];
  const permissions = permissionsResp?.data || [];

  const selectRole = (role) => {
    setSelectedRole(role);
    setCheckedPermissions(role.permissions?.map((p) => p.name) || []);
  };

  const togglePermission = (name) => {
    setCheckedPermissions((prev) => (prev.includes(name) ? prev.filter((p) => p !== name) : [...prev, name]));
  };

  const handleSave = async () => {
    try {
      await updateRolePermissions({ id: selectedRole.id, permissions: checkedPermissions }).unwrap();
      toast.success('Role permissions updated.');
    } catch (err) {
      toast.error(err?.data?.message || 'Could not update permissions.');
    }
  };

  const locked = ['super-admin', 'customer'].includes(selectedRole?.name);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-herb-900">Roles & Permissions</h1>

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <div className="space-y-1">
          {roles.map((role) => (
            <button
              key={role.id}
              onClick={() => selectRole(role)}
              className={`block w-full rounded-lg px-3 py-2 text-left text-sm font-medium capitalize ${selectedRole?.id === role.id ? 'bg-herb-600 text-white' : 'bg-white text-herb-700 hover:bg-herb-50'}`}
            >
              {role.name.replace('-', ' ')}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-herb-100 bg-white p-6">
          {!selectedRole && <p className="text-herb-500">Select a role to view/edit its permissions.</p>}
          {selectedRole && (
            <>
              <p className="mb-4 font-semibold capitalize text-herb-900">{selectedRole.name.replace('-', ' ')} Permissions</p>
              {locked && <p className="mb-4 rounded-lg bg-turmeric-50 p-3 text-sm text-turmeric-700">This role's permissions are fixed and cannot be modified.</p>}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {permissions.map((p) => (
                  <label key={p.id} className="flex items-center gap-2 text-sm text-herb-700">
                    <input
                      type="checkbox"
                      disabled={locked}
                      checked={checkedPermissions.includes(p.name)}
                      onChange={() => togglePermission(p.name)}
                    />
                    {p.name}
                  </label>
                ))}
              </div>
              {!locked && (
                <Button onClick={handleSave} disabled={saving} className="mt-6">Save Permissions</Button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
