import { openAuthWindow } from '../common/auth';
import { ButtonBorderWrapper } from './ButtonBorderWrapper';

export function SignInButton() {
 return (
    <ButtonBorderWrapper>
      <button className="button" onClick={() => openAuthWindow("google")}>
        Sign in
      </button>
    </ButtonBorderWrapper>
  );
}