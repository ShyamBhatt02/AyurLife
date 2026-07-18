import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import Loader from '../components/common/Loader';
import Button from '../components/common/Button';
import { useGetSettingsQuery, useUpdateSettingsMutation } from '../features/misc/miscApi';

export default function Settings() {
  const { data, isLoading } = useGetSettingsQuery();
  const [updateSettings, { isLoading: saving }] = useUpdateSettingsMutation();
  const [values, setValues] = useState({});

  useEffect(() => {
    if (data?.data) {
      const flat = {};
      Object.values(data.data).flat().forEach((s) => { flat[s.key] = s.value; });
      setValues(flat);
    }
  }, [data]);

  if (isLoading) return <Loader />;

  const groups = data?.data || {};

  const handleSave = async () => {
    const settings = Object.entries(values).map(([key, value]) => ({ key, value }));
    try {
      await updateSettings(settings).unwrap();
      toast.success('Settings updated successfully.');
    } catch {
      toast.error('Could not update settings.');
    }
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-herb-900">Settings</h1>

      <div className="space-y-6">
        {Object.entries(groups).map(([group, settings]) => (
          <div key={group} className="rounded-2xl border border-herb-100 bg-white p-6">
            <p className="mb-4 font-semibold capitalize text-herb-900">{group}</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {settings.map((s) => (
                <div key={s.key}>
                  <label className="mb-1 block text-xs font-medium capitalize text-herb-600">{s.key.replace(/_/g, ' ')}</label>
                  <input
                    value={values[s.key] ?? ''}
                    onChange={(e) => setValues({ ...values, [s.key]: e.target.value })}
                    className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm"
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <Button onClick={handleSave} disabled={saving} className="mt-6">Save Settings</Button>
    </div>
  );
}
