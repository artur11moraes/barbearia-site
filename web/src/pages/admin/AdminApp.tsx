import { useOwnerSession } from "./useOwnerSession";
import { OwnerSetupPage } from "./OwnerSetupPage";
import { OwnerLoginPage } from "./OwnerLoginPage";
import { OwnerDashboardPage } from "./OwnerDashboardPage";

export function AdminApp() {
  const { session, accountExists, checking, busy, error, setup, login, logout } = useOwnerSession();

  if (checking || accountExists === null) return null;

  if (session) return <OwnerDashboardPage session={session} onLogout={logout} />;

  if (!accountExists) return <OwnerSetupPage busy={busy} error={error} onSetup={setup} />;

  return <OwnerLoginPage busy={busy} error={error} onLogin={login} />;
}
