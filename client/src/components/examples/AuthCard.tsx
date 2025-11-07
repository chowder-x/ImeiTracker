import { AuthCard } from "../AuthCard";
import { useState } from "react";

export default function AuthCardExample() {
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (email: string, password: string) => {
    console.log("Login:", email, password);
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 2000);
  };

  const handleRegister = (email: string, password: string) => {
    console.log("Register:", email, password);
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 2000);
  };

  const handleSocialLogin = (provider: string) => {
    console.log("Social login:", provider);
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 2000);
  };

  return (
    <AuthCard
      onLogin={handleLogin}
      onRegister={handleRegister}
      onSocialLogin={handleSocialLogin}
      isLoading={isLoading}
    />
  );
}
