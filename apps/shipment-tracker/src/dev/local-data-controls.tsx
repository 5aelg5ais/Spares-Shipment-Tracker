import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { getLocalRole } from './local-users';

export default function LocalDataControls() {
  const [resetting, setResetting] = useState(false);

  async function reset() {
    if (!window.confirm('Replace this browser’s local edits with the sample data?')) return;
    setResetting(true);
    try {
      const { resetLocalData } = await import('./indexed-db-client');
      await resetLocalData();
      window.location.reload();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to reset local data.');
      setResetting(false);
    }
  }

  return (
    <aside className="flex flex-wrap items-center gap-3 border-b border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-950">
      <strong>Local development data</strong>
      <label className="flex items-center gap-2">
        Role
        <select
          className="rounded-md border border-amber-400 bg-white px-2 py-1"
          defaultValue={getLocalRole()}
          onChange={(event) => {
            const url = new URL(window.location.href);
            url.searchParams.set('role', event.target.value);
            window.location.assign(url);
          }}
        >
          <option value="admin">Admin</option>
          <option value="editor">Editor</option>
          <option value="viewer">Viewer</option>
        </select>
      </label>
      <Button size="sm" variant="outline" onClick={reset} disabled={resetting}>
        Reset sample data
      </Button>
    </aside>
  );
}
