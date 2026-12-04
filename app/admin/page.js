import { isAdmin, adminConfigured } from '@/lib/auth';
import { dbConfigured } from '@/lib/db';
import { storageConfigured } from '@/lib/storage';
import Login from './Login';
import Dashboard from './Dashboard';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin', robots: { index: false, follow: false } };

export default async function AdminPage() {
  if (!adminConfigured()) {
    return (
      <div className="login">
        <h2 className="h2" style={{ fontSize: 44 }}>Admin</h2>
        <p className="hint" style={{ marginTop: 16 }}>
          The admin password is not set. In your hosting settings, add an environment variable named ADMIN_PASSWORD, then redeploy.
        </p>
      </div>
    );
  }
  if (!(await isAdmin())) return <Login />;
  return <Dashboard dbReady={dbConfigured} hasStorage={storageConfigured} />;
}
