import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import Button from '../../components/common/Button';
import { selectCurrentUser, updateUser } from '../../features/auth/authSlice';
import { useUpdateProfileMutation, useChangePasswordMutation } from '../../features/auth/authApi';

export default function AccountProfile() {
  const user = useSelector(selectCurrentUser);
  const dispatch = useDispatch();
  const [updateProfile, { isLoading: savingProfile }] = useUpdateProfileMutation();
  const [changePassword, { isLoading: savingPassword }] = useChangePasswordMutation();

  const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [passwordForm, setPasswordForm] = useState({ current_password: '', password: '', password_confirmation: '' });

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await updateProfile(profileForm).unwrap();
      dispatch(updateUser(res.data));
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(err?.data?.message || 'Could not update profile.');
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    try {
      await changePassword(passwordForm).unwrap();
      toast.success('Password changed successfully.');
      setPasswordForm({ current_password: '', password: '', password_confirmation: '' });
    } catch (err) {
      toast.error(err?.data?.message || 'Could not change password.');
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleProfileSubmit} className="rounded-2xl border border-herb-100 bg-white p-6">
        <p className="mb-4 font-semibold text-herb-900">Profile Details</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <input value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} placeholder="Full Name" className="rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <input value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} placeholder="Phone" className="rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <input value={user?.email} disabled className="rounded-lg border border-herb-200 bg-herb-50 px-3 py-2 text-sm text-herb-400 sm:col-span-2" />
        </div>
        <Button type="submit" disabled={savingProfile} className="mt-4">Save Changes</Button>
      </form>

      <form onSubmit={handlePasswordSubmit} className="rounded-2xl border border-herb-100 bg-white p-6">
        <p className="mb-4 font-semibold text-herb-900">Change Password</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <input type="password" required value={passwordForm.current_password} onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })} placeholder="Current Password" className="rounded-lg border border-herb-200 px-3 py-2 text-sm sm:col-span-2" />
          <input type="password" required value={passwordForm.password} onChange={(e) => setPasswordForm({ ...passwordForm, password: e.target.value })} placeholder="New Password" className="rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <input type="password" required value={passwordForm.password_confirmation} onChange={(e) => setPasswordForm({ ...passwordForm, password_confirmation: e.target.value })} placeholder="Confirm New Password" className="rounded-lg border border-herb-200 px-3 py-2 text-sm" />
        </div>
        <Button type="submit" disabled={savingPassword} className="mt-4">Update Password</Button>
      </form>
    </div>
  );
}
