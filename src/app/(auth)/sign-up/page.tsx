import type { Metadata } from "next";
import AuthForm from "../_components/AuthForm";

export const metadata: Metadata = {
  title: "Sign Up — FitLog",
  description: "Create a FitLog account with your email or Google account.",
};

const SignUpPage = () => {
  return <AuthForm mode="sign-up" />;
};

export default SignUpPage;
