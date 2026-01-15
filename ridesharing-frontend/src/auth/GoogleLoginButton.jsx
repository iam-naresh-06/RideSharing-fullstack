import { GoogleLogin } from "@react-oauth/google";

export default function GoogleLoginButton({ onSuccess }) {
  return (
    <GoogleLogin
      onSuccess={(res) => onSuccess(res.credential)}
      onError={() => alert("Google login failed")}
      useOneTap
    />
  );
}