import { AuthForm } from '../AuthForm';
import { AuthShell } from '../AuthShell';

export const metadata = { title: 'Zeitkonto' };

export default function RegisterPage() {
  return (
    <AuthShell tagline="taglineRegister">
      <AuthForm mode="register" />
    </AuthShell>
  );
}
