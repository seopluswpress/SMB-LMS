// File: app/login/page.js

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Mail, Lock } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
// 1. IMPORT AXIOS - This was the main cause of the error.
import axios from 'axios';

// API Base URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';

export default function AuthPage() {
  const router = useRouter()
  const { toast } = useToast()

  // State for Login
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  // State for Register
  const [registerUsername, setRegisterUsername] = useState('');
  const [registerEmail, setRegisterEmail] = useState('')
  const [registerPassword, setRegisterPassword] = useState('')
  
  // State for Forgot Password
  const [resetEmail, setResetEmail] = useState("");
  const [resetStatus, setResetStatus] = useState(""); // 'loading' | 'success' | 'error' | ''
  const [resetMessage, setResetMessage] = useState("");

  const [loading, setLoading] = useState(false)
  const defaultRole = 'user'

  // This useEffect is good - it pre-fills the email from a URL parameter (e.g., from the welcome email)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const emailFromUrl = params.get('email')
    if (emailFromUrl) {
      setLoginEmail(emailFromUrl)
    }
  }, [])
  
  // 2. REMOVED the useEffect that was auto-submitting the password reset form.
  //    This was causing unexpected behavior. The form should only submit when the user clicks the button.

  // -----------------------
  // Login Handler (Unchanged)
  // -----------------------
  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE_URL}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword, role: defaultRole }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Login failed')
      localStorage.setItem('lms_auth_token', data.token)
      toast({ title: 'Login Successful!', description: `Welcome back!` })
      router.replace('/') 
    } catch (err) {
      toast({ title: 'Login Failed', description: err.message, variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  // -----------------------
  // Register Handler (Unchanged)
  // -----------------------
  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: registerUsername,
          email: registerEmail,
          password: registerPassword,
          role: defaultRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registration failed');
      localStorage.setItem('lms_auth_token', data.token);
      toast({
        title: 'Registration Successful!',
        description: `Welcome, ${data.user.username}!`,
      });
      router.replace('/');
    } catch (err) {
      toast({
        title: 'Registration Failed',
        description: err.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };
  
  // 3. RENAMED and SIMPLIFIED the password reset handler.
  //    This function is now only called when the form is submitted.
  const handlePasswordReset = async (e) => {
    e.preventDefault(); // Prevent page reload
    setResetStatus("loading");
    setResetMessage("Sending reset link...");

    try {
      const res = await axios.post(`${API_BASE_URL}/api/request-password-reset`, {
        email: resetEmail,
      });
      setResetStatus("success");
      setResetMessage(res.data.message || "Reset link sent successfully.");
    } catch (error) {
      console.error("❌ Password reset request failed:", error);
      setResetStatus("error");
      setResetMessage(error.response?.data?.message || "Failed to send reset link.");
    }
  };


  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <img src="/images/login.png" alt="Logo" className="h-20 w-25" />
          </div>
          <CardTitle className="text-2xl">Welcome to SMBJugaad LMS</CardTitle>
          <CardDescription>Sign in or create your account</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="register">Register</TabsTrigger>
              <TabsTrigger value="forgot-password">Forgot Password</TabsTrigger>
            </TabsList>
            
            {/* Login Tab (Unchanged) */}
            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                 {/* ... form fields ... */}
                <div className="space-y-2">
                  <Label htmlFor="login-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input id="login-email" type="email" placeholder="john@example.com" className="pl-9" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="login-password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input id="login-password" type="password" placeholder="••••••••" className="pl-9" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} required />
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Authenticating...' : 'Sign In'}
                </Button>
              </form>
            </TabsContent>

            {/* Register Tab (Unchanged) */}
            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-4">
                 {/* ... form fields ... */}
                <div className="space-y-2">
                  <Label htmlFor="register-username">Username</Label>
                  <Input id="register-username" type="text" placeholder="john_doe" value={registerUsername} onChange={(e) => setRegisterUsername(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="register-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input id="register-email" type="email" placeholder="john@example.com" className="pl-9" value={registerEmail} onChange={(e) => setRegisterEmail(e.target.value)} required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="register-password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input id="register-password" type="password" placeholder="••••••••" className="pl-9" value={registerPassword} onChange={(e) => setRegisterPassword(e.target.value)} required />
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Registering...' : 'Register'}
                </Button>
              </form>
            </TabsContent>

            {/* Forgot Password Tab (UPDATED) */}
            <TabsContent value="forgot-password">
              <form onSubmit={handlePasswordReset} className="text-center py-8 space-y-4">
                <label className="text-sm font-bold text-muted-foreground">
                  Enter your email to reset your password.
                </label>
                <div className="mt-4 flex justify-center">
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    className="w-full max-w-sm"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    disabled={resetStatus === "loading"}
                    required
                  />
                </div>
                <Button type="submit" className="w-full max-w-sm mt-4" disabled={resetStatus === "loading"}>
                  {resetStatus === "loading" ? "Sending..." : "Send Reset Link"}
                </Button>
                {/* Status Messages */}
                {resetMessage && (
                  <p className={`text-sm mt-3 ${
                      resetStatus === 'success' ? 'text-green-500' : 
                      resetStatus === 'error' ? 'text-red-500' : 'text-blue-500'
                  }`}>
                    {resetMessage}
                  </p>
                )}
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}