import { AuthForm } from '../AuthForm';
import { AuthShell } from '../AuthShell';

export const metadata = { title: 'Zeitkonto' };

export default function LoginPage() {
  return (
    <AuthShell tagline="taglineLogin">
      <AuthForm mode="login" />
    </AuthShell>
  );
}
