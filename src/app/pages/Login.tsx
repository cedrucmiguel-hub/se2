import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import { projectId, publicAnonKey } from '/utils/supabase/info';
import tarzonaLogo from '../../assets/tarzona-logo.jpg';

type LoginRole = 'admin' | 'staff';

export function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [role, setRole] = useState<LoginRole>('admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [signupOpen, setSignupOpen] = useState(false);
  const [signupData, setSignupData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'admin',
  });

  const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-e179288f`;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Username/Email and password are required');
      return;
    }

    setLoading(true);

    try {
      await login(email, password, role);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async () => {
    if (!signupData.name || !signupData.email || !signupData.password) {
      alert('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify(signupData),
      });

      if (!response.ok) {
        const apiError = await response.json();
        throw new Error(apiError.error || 'Signup failed');
      }

      alert('Account created successfully! You can now log in.');
      setSignupOpen(false);
      setSignupData({ name: '', email: '', password: '', role: 'admin' });
      setEmail(signupData.email);
      setRole(signupData.role as LoginRole);
    } catch (signupError: any) {
      alert(signupError.message || 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    alert('Password reset link sent to ' + resetEmail);
    setForgotPasswordOpen(false);
    setResetEmail('');
  };

  const handleRoleChange = (value: string) => {
    const nextRole = value as LoginRole;
    setRole(nextRole);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#ececec] px-3 py-4 md:px-6 md:py-5">
      <div className="pointer-events-none absolute right-0 top-0 h-[190px] w-[78%] bg-[#9f3432] [clip-path:polygon(32%_0,100%_0,100%_100%,38%_100%)]" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-[250px] w-[72%] rounded-tr-[240px] bg-[#9f3432]" />

      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-2rem)] max-w-[1220px] items-center justify-center">
        <div className="w-full rounded-2xl bg-[#dfe2e4] px-6 py-7 md:px-12 md:py-10">
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
            <div className="order-2 flex items-center justify-center lg:order-1">
              <div className="relative w-full max-w-[500px]">
                <div className="absolute inset-5 rounded-3xl bg-[#cfd2d4]" />
                <div className="absolute inset-8 rounded-3xl bg-white/35" />
                <img
                  src={tarzonaLogo}
                  alt="Tarzona"
                  className="relative h-auto w-full object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.22)]"
                />
              </div>
            </div>

            <div className="order-1 mx-auto w-full max-w-md lg:order-2">
              <div className="mb-6 space-y-1">
                <h1 className="text-4xl font-extrabold tracking-tight text-[#612126] md:text-6xl">Welcome Back!</h1>
                <p className="text-xl text-[#9f3432] md:text-[34px]">Login to your account.</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-5">
                <div className="space-y-2">
                  <Select value={role} onValueChange={handleRoleChange}>
                    <SelectTrigger
                      id="role"
                      className="h-12 border-[#bfc3c5] bg-white text-xl font-semibold text-[#8c2f30] focus:ring-[#90c5d8] md:h-[50px] md:text-3xl"
                    >
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="staff">Staff</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-xl text-[#9f3432] md:text-[34px]">
                    Username or Email
                  </Label>
                  <Input
                    id="email"
                    type="text"
                    placeholder="Username or Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-12 border-[#bfc3c5] text-lg placeholder:text-[#b8b8b8] md:h-[50px] md:text-[30px]"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-xl text-[#9f3432] md:text-[34px]">
                    Password
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12 border-[#bfc3c5] text-lg placeholder:text-[#b8b8b8] md:h-[50px] md:text-[30px]"
                    required
                  />
                </div>

                {error && <div className="rounded bg-red-100 p-3 text-sm text-red-700">{error}</div>}

                <Button
                  type="submit"
                  className="h-10 w-full bg-[#f0ac32] text-lg font-medium text-black shadow-[0_6px_0_rgba(202,144,39,0.55)] hover:bg-[#df9f2d] md:h-[44px] md:text-[34px]"
                  disabled={loading}
                >
                  {loading ? 'Logging in...' : 'Log In'}
                </Button>

                <button
                  type="button"
                  onClick={() => setForgotPasswordOpen(true)}
                  className="text-xl md:text-3xl text-[#9f3432] bg-gradient-to-t from-[#9f3432]/20 to-transparent inline-block px-1"


                >
                  Forgot Password?
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={forgotPasswordOpen} onOpenChange={setForgotPasswordOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Forgot Password</DialogTitle>
            <DialogDescription>
              Enter your email address and we&apos;ll send you a reset link.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reset-email">Email</Label>
              <Input
                id="reset-email"
                type="email"
                placeholder="Enter your email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setForgotPasswordOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleForgotPassword} className="bg-[#9f3432] hover:bg-[#852a28]">
              Send reset link
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={signupOpen} onOpenChange={setSignupOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sign Up</DialogTitle>
            <DialogDescription>
              Create a new account to start managing your inventory.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="signup-name">Name</Label>
              <Input
                id="signup-name"
                type="text"
                placeholder="Enter your name"
                value={signupData.name}
                onChange={(e) => setSignupData({ ...signupData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="signup-email">Email</Label>
              <Input
                id="signup-email"
                type="email"
                placeholder="Enter your email"
                value={signupData.email}
                onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="signup-password">Password</Label>
              <Input
                id="signup-password"
                type="password"
                placeholder="Enter your password"
                value={signupData.password}
                onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="signup-role">Role</Label>
              <Select
                value={signupData.role}
                onValueChange={(value) => setSignupData({ ...signupData, role: value })}
              >
                <SelectTrigger id="signup-role">
                  <SelectValue placeholder="Select your role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="staff">Staff</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSignupOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSignup} className="bg-[#9f3432] hover:bg-[#852a28]">
              Sign up
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
