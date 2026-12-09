import type { Metadata } from "next";
import AuthForm from "../_components/AuthForm";

export const metadata: Metadata = {
  title: "Sign In — FitLog",
  description: "Sign in to FitLog with your email or Google account.",
};

const SignInPage = () => {
  return <AuthForm mode="sign-in" />;
};

export default SignInPage;
