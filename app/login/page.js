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
import axios from 'axios';

// API Base URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';

export default function AuthPage() {
  const router = useRouter()
  const { toast } = useToast()

  // --- NEW STATE FOR OTP LOGIN ---
  const [loginEmail, setLoginEmail] = useState('')
  const [loginOtp, setLoginOtp] = useState('');
  const [loginStep, setLoginStep] = useState('enterEmail'); // 'enterEmail' | 'enterOtp'
  const [otpRequestStatus, setOtpRequestStatus] = useState(''); // 'loading' | 'success' | 'error'
  const [otpRequestMessage, setOtpRequestMessage] = useState('');

  // --- State for Register (Password removed) ---
  const [registerUsername, setRegisterUsername] = useState('');
  const [registerEmail, setRegisterEmail] = useState('')
  
  // General loading state for form submissions that redirect
  const [loading, setLoading] = useState(false)
  const defaultRole = 'user'

  // This useEffect pre-fills the email from a URL parameter (e.g., from a welcome email)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const emailFromUrl = params.get('email')
    if (emailFromUrl) {
      setLoginEmail(emailFromUrl)
    }
  }, [])
  
  // -----------------------
  // OTP Login Handler (2 Steps)
  // -----------------------

  // Step 1: Request OTP
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setOtpRequestStatus('loading');
    setOtpRequestMessage('Sending OTP...');
    try {
      const res = await axios.post(`${API_BASE_URL}/api/request-otp`, { email: loginEmail });
      setOtpRequestStatus('success');
      setOtpRequestMessage(res.data.message || 'OTP sent successfully. Please check your inbox.');
      setLoginStep('enterOtp'); // Move to the next step
    } catch (err) {
      setOtpRequestStatus('error');
      setOtpRequestMessage(err.response?.data?.message || 'Failed to send OTP. Please try again.');
    }
  };

  // Step 2: Verify OTP and Login
  const handleOtpLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/api/login`, {
        email: loginEmail,
        otp: loginOtp,
      });
      localStorage.setItem('lms_auth_token', res.data.token);
      toast({ title: 'Login Successful!', description: `Welcome back!` });
      router.replace('/');
    } catch (err) {
      toast({ title: 'Login Failed', description: err.response?.data?.message || 'An error occurred.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  // -----------------------
  // Register Handler (Password removed)
  // -----------------------
  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Password is no longer sent, as per the new server logic
      const res = await fetch(`${API_BASE_URL}/api/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: registerUsername,
          email: registerEmail,
          role: defaultRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registration failed');
      
      // The server returns a token on successful registration, so we log the user in directly.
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
            {/* Updated Tabs: Login and Register only */}
            <TabsList className="grid w-full grid-cols-1">
              <TabsTrigger value="login">Login</TabsTrigger>
            </TabsList>
            
            {/* --- UPDATED LOGIN TAB (OTP FLOW) --- */}
            <TabsContent value="login">
              {loginStep === 'enterEmail' && (
                <form onSubmit={handleRequestOtp} className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input 
                        id="login-email" 
                        type="email" 
                        placeholder="john@example.com" 
                        className="pl-9" 
                        value={loginEmail} 
                        onChange={(e) => setLoginEmail(e.target.value)} 
                        required 
                        disabled={otpRequestStatus === 'loading'}
                      />
                    </div>
                  </div>
                  <Button type="submit" className="w-full" disabled={otpRequestStatus === 'loading'}>
                    {otpRequestStatus === 'loading' ? 'Sending...' : 'Send OTP'}
                  </Button>
                  {otpRequestMessage && (
                    <p className={`text-sm text-center pt-2 ${
                      otpRequestStatus === 'error' ? 'text-red-500' : 'text-muted-foreground'
                    }`}>
                      {otpRequestMessage}
                    </p>
                  )}
                </form>
              )}

              {loginStep === 'enterOtp' && (
                <form onSubmit={handleOtpLogin} className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email-confirm">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input 
                        id="login-email-confirm" 
                        type="email" 
                        className="pl-9" 
                        value={loginEmail} 
                        disabled // Email is confirmed, shouldn't be changed here
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-otp">One-Time Password (OTP)</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input 
                        id="login-otp" 
                        type="text"
                        inputMode="numeric"
                        placeholder="Enter 6-digit OTP" 
                        className="pl-9" 
                        value={loginOtp} 
                        onChange={(e) => setLoginOtp(e.target.value)} 
                        required 
                        maxLength={6}
                        disabled={loading}
                      />
                    </div>
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? 'Verifying...' : 'Sign In'}
                  </Button>
                  <Button 
                    variant="link" 
                    className="w-full" 
                    onClick={() => {
                      setLoginStep('enterEmail');
                      setOtpRequestMessage('');
                      setOtpRequestStatus('');
                      setLoginOtp('');
                    }}
                    type="button" // Important to prevent form submission
                  >
                    Use a different email
                  </Button>
                </form>
              )}
            </TabsContent>

            {/* --- UPDATED REGISTER TAB (PASSWORDLESS) --- */}
            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-4 pt-4">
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
                {/* Password field is removed */}
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Registering...' : 'Register'}
                </Button>
              </form>
            </TabsContent>

            {/* "Forgot Password" tab has been removed as it is redundant */}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
