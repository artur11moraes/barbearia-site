import { useBarberSession } from "./useBarberSession";
import { BarberLoginPage } from "./BarberLoginPage";
import { BarberDashboardPage } from "./BarberDashboardPage";

export function BarberApp() {
  const { session, checkingSession, barbers, login, loginError, loggingIn, logout } =
    useBarberSession();

  if (checkingSession) return null;

  if (!session) {
    return (
      <BarberLoginPage
        barbers={barbers}
        loginError={loginError}
        loggingIn={loggingIn}
        onLogin={login}
      />
    );
  }

  return <BarberDashboardPage session={session} onLogout={logout} />;
}
