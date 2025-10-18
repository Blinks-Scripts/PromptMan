import { openAuthWindow } from '../common/auth';

export function SignInButton() {
 return (
    <button className="button" onClick={() => openAuthWindow("google")}>
      Sign in
    </button>
  );
}