import { Outlet } from 'react-router-dom';
import { isLocalDevelopment } from '@/dev/local-mode';
import LocalDataControls from '@/dev/local-data-controls';

export default function Layout() {
  return (
    <div className="bg-background text-foreground flex flex-col min-h-svh">
      {import.meta.env.DEV && isLocalDevelopment() && <LocalDataControls />}
      <Outlet />
    </div>
  );
}
