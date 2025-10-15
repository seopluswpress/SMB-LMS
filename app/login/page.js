'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { GraduationCap, Mail, Lock } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export default function LoginPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [otpEmail, setOtpEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [role, setRole] = useState('user')
  const [loading, setLoading] = useState(false)

  const handleEmailPasswordLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    // Mock authentication - in real app, this would call Supabase
    setTimeout(() => {
      const mockUser = {
        id: Math.random().toString(36).substr(2, 9),
        email,
        role,
        name: email.split('@')[0]
      }
      
      localStorage.setItem('lms_user_session', JSON.stringify(mockUser))
      
      toast({
        title: 'Login Successful!',
        description: `Welcome back, ${mockUser.name}!`
      })
      
      setLoading(false)
      
      // Redirect based on role
      switch(role) {
        case 'admin':
          router.push('/admin')
          break
        case 'educator':
          router.push('/educator')
          break
        case 'marketer':
          router.push('/marketer')
          break
        default:
          router.push('/courses')
      }
    }, 1000)
  }

  const handleSendOTP = async () => {
    if (!otpEmail) {
      toast({
        title: 'Error',
        description: 'Please enter your email',
        variant: 'destructive'
      })
      return
    }
    
    setLoading(true)
    // Mock OTP sending
    setTimeout(() => {
      setOtpSent(true)
      setLoading(false)
      toast({
        title: 'OTP Sent!',
        description: 'Check your email for the magic link code (Use: 123456)'
      })
    }, 1000)
  }

  const handleOTPLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    // Mock OTP verification
    setTimeout(() => {
      if (otp === '123456') {
        const mockUser = {
          id: Math.random().toString(36).substr(2, 9),
          email: otpEmail,
          role,
          name: otpEmail.split('@')[0]
        }
        
        localStorage.setItem('lms_user_session', JSON.stringify(mockUser))
        
        toast({
          title: 'Login Successful!',
          description: `Welcome, ${mockUser.name}!`
        })
        
        setLoading(false)
        
        switch(role) {
          case 'admin':
            router.push('/admin')
            break
          case 'educator':
            router.push('/educator')
            break
          case 'marketer':
            router.push('/marketer')
            break
          default:
            router.push('/courses')
        }
      } else {
        toast({
          title: 'Invalid OTP',
          description: 'Please try again',
          variant: 'destructive'
        })
        setLoading(false)
      }
    }, 1000)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-primary rounded-full">
              <GraduationCap className="h-8 w-8 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-2xl">Welcome to LearnHub</CardTitle>
          <CardDescription>Sign in to access your learning dashboard</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="email" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="email">Email & Password</TabsTrigger>
              <TabsTrigger value="otp">Magic Link</TabsTrigger>
            </TabsList>
            
            <TabsContent value="email">
              <form onSubmit={handleEmailPasswordLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="john@example.com"
                      className="pl-9"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      className="pl-9"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role">Login As</Label>
                  <Select value={role} onValueChange={setRole}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user">Student</SelectItem>
                      <SelectItem value="educator">Educator</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="marketer">Marketer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Signing in...' : 'Sign In'}
                </Button>
              </form>
            </TabsContent>
            
            <TabsContent value="otp">
              <form onSubmit={handleOTPLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="otp-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="otp-email"
                      type="email"
                      placeholder="john@example.com"
                      className="pl-9"
                      value={otpEmail}
                      onChange={(e) => setOtpEmail(e.target.value)}
                      required
                      disabled={otpSent}
                    />
                  </div>
                </div>
                
                {!otpSent ? (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="role-otp">Login As</Label>
                      <Select value={role} onValueChange={setRole}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select role" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="user">Student</SelectItem>
                          <SelectItem value="educator">Educator</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="marketer">Marketer</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button type="button" onClick={handleSendOTP} className="w-full" disabled={loading}>
                      {loading ? 'Sending...' : 'Send Magic Link'}
                    </Button>
                  </>
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="otp">Enter OTP Code</Label>
                      <Input
                        id="otp"
                        type="text"
                        placeholder="123456"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        required
                      />
                      <p className="text-xs text-muted-foreground">Use code: 123456</p>
                    </div>
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? 'Verifying...' : 'Verify & Sign In'}
                    </Button>
                    <Button type="button" variant="ghost" onClick={() => setOtpSent(false)} className="w-full">
                      Resend OTP
                    </Button>
                  </>
                )}
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
