import { AuthGuard } from "./components/AuthGuard";
import { SecureHub } from "./components/SecureHub";

export default function App() {
  return (
    <AuthGuard>
      <SecureHub />
    </AuthGuard>
  );
}
