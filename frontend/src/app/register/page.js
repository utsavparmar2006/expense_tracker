'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import ProtectedRoute from '../../components/ProtectedRoute.js';
import { useAuth } from '../../context/AuthContext.js';
import { 
  XCircle, 
  Loader2, 
  ShieldCheck, 
  Zap, 
  Sparkles
} from 'lucide-react';

export default function Register() {
  const { register, errorMsg, setErrorMsg } = useAuth();

  // Input states
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [tosChecked, setTosChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Profile Picture Upload States
  const [profileImageFile, setProfileImageFile] = useState(null);
  const [profileImagePreview, setProfileImagePreview] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImageFile(file);
      setProfileImagePreview(URL.createObjectURL(file));
    }
  };

  const handleRemoveImage = () => {
    setProfileImageFile(null);
    setProfileImagePreview(null);
  };

  // Clear previous errors when page mounts
  useEffect(() => {
    setErrorMsg('');
  }, [setErrorMsg]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    // 1. Client-Side Validations
    if (!firstName.trim()) return setErrorMsg('First name is required.');
    if (!email.trim()) return setErrorMsg('Email address is required.');
    if (!role) return setErrorMsg('Please select your professional role.');
    if (!password) return setErrorMsg('Password is required.');
    if (password.length < 6) return setErrorMsg('Password must be at least 6 characters long.');
    if (password !== confirmPassword) return setErrorMsg('Passwords do not match.');
    if (!tosChecked) return setErrorMsg('You must agree to the Terms of Service & Privacy Policy.');

    setSubmitting(true);

    try {
      let uploadedImageUrl = null;

      // 2. Direct Frontend Upload to Cloudinary if image selected
      if (profileImageFile) {
        const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || '';
        const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || '';

        if (!cloudName || !uploadPreset || cloudName === 'YOUR_CLOUD_NAME' || uploadPreset === 'YOUR_UPLOAD_PRESET') {
          throw new Error('Please configure NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET in frontend/.env.local to upload profile pictures.');
        }

        const formData = new FormData();
        formData.append('file', profileImageFile);
        formData.append('upload_preset', uploadPreset);

        const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
          method: 'POST',
          body: formData,
        });

        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) {
          throw new Error(uploadData.error?.message || 'Failed to upload profile picture to Cloudinary.');
        }
        uploadedImageUrl = uploadData.secure_url;
      }

      // 3. Query global auth context registration pipeline with uploaded picture
      await register({
        firstName: firstName.trim(),
        lastName: lastName.trim() || null,
        email: email.toLowerCase().trim(),
        phone: phone.trim() || null,
        role: role,
        password: password,
        profileImage: uploadedImageUrl
      });
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed.');
      console.warn('Registration request failed:', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ProtectedRoute publicOnly={true}>
      <div className="min-h-screen flex flex-col bg-surface text-on-surface select-none">
        
        {/* Fixed Header */}
        <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-6 py-4 bg-slate-950/20 backdrop-blur-md border-b border-outline-variant/10">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-gradient-to-tr from-primary to-secondary rounded-full animate-pulse" />
            <Link href="/" className="font-headline-md text-xl font-extrabold tracking-tight text-primary cursor-pointer hover:opacity-90">
              Norvan ERP
            </Link>
          </div>
          <div className="flex items-center gap-6">
            <nav className="hidden md:flex gap-6">
              <a className="text-on-surface-variant font-medium text-sm hover:text-primary transition-colors cursor-pointer">Support</a>
            </nav>
            <div className="flex items-center gap-2.5">
              <button className="p-1.5 hover:bg-surface-variant rounded-full text-primary transition-colors cursor-pointer border-none bg-transparent">
                <span className="material-symbols-outlined text-md" data-icon="help">help</span>
              </button>
              <button className="p-1.5 hover:bg-surface-variant rounded-full text-primary transition-colors cursor-pointer border-none bg-transparent">
                <span className="material-symbols-outlined text-md" data-icon="dark_mode">dark_mode</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Grid Content */}
        <main className="flex-grow flex flex-col lg:flex-row pt-[68px]">
          
          {/* LEFT SIDE: Brand & Graphic Illustration (Hidden on mobile) */}
          <section className="hidden lg:flex lg:w-1/2 bg-surface-container-lowest relative overflow-hidden items-center justify-center p-8 bg-[#0d0f12]">
            <div className="absolute inset-0 illustration-glow" />
            
            <div className="relative z-10 max-w-xl text-center">
              
              {/* Visual Header Image Container with glow */}
              <div className="mb-8 rounded-2xl overflow-hidden shadow-2xl border border-outline-variant/30 hover:border-primary/40 transition-colors duration-300">
                <img 
                  alt="Corporate connectivity illustration" 
                  className="w-full h-auto object-cover" 
                  src="https://lh3.googleusercontent.com/aida/ADBb0ugxlbpHq95z74DBb7GuEKgX4JRt_MZWak7NEjmU8PHZCEEUQw4xcO6hrjAYzfFcdWJeVhxpw4mAB4fRkUlWP1jaOtkG7i1DbSmqRO2K5bgo3AP9Whh7bjtrCFqqvwV4ewGcGhSZ-Jk_PSQdWbJpLopnb8QmKIQ1rLfE5xsX22O-cO8GLTaQWzap62vV3DIz-jC5WiZvFVhTcOIDJFC9krYlJ7Eh7r7wLy3rGf-2O9ZXnwKEyBkbW0Ut-A"
                />
              </div>

              <h1 className="font-extrabold text-3xl sm:text-4xl text-primary mb-4 tracking-tight leading-tight text-white font-sans">
                Master your business operations in one place.
              </h1>
              <p className="text-md sm:text-lg text-on-surface-variant/90 max-w-md mx-auto leading-relaxed text-slate-400">
                The enterprise-grade solution for finance, logistics, and human resource management.
              </p>

              <div className="mt-8 flex justify-center gap-8 opacity-75">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="text-secondary w-5 h-5 text-emerald-400" />
                  <span className="text-xs font-semibold tracking-wide uppercase text-on-surface text-white">Bank-grade Security</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="text-secondary w-5 h-5 animate-bounce text-emerald-400" />
                  <span className="text-xs font-semibold tracking-wide uppercase text-on-surface text-white">Real-time Analytics</span>
                </div>
              </div>

            </div>
          </section>

          {/* RIGHT SIDE: Interactive Registration API Form */}
          <section className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8 lg:p-12 bg-surface relative bg-[#0b0c10]">
            
            <div className="max-w-md w-full glass-card p-6 sm:p-8 rounded-2xl shadow-2xl relative bg-[#1f2833]/15 border border-[#2b3a4a]/40">
              
              <div className="mb-6">
                <h2 className="text-xl sm:text-2xl font-bold text-on-surface tracking-tight text-white">Create your account</h2>
                <p className="text-xs sm:text-sm text-on-surface-variant mt-1 leading-relaxed text-slate-400">
                  Enter your professional details to get started.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                
                {/* Circular Profile Picture Picker */}
                <div className="flex flex-col items-center justify-center mb-6 pb-2 border-b border-[#2b3a4a]/10">
                  <div className="relative group w-20 h-20 rounded-full bg-[#0d0e12]/80 border border-[#2b3a4a]/45 flex items-center justify-center overflow-hidden hover:border-[#4edea3] transition-all cursor-pointer shadow-inner">
                    {profileImagePreview ? (
                      <>
                        <img src={profileImagePreview} alt="Avatar Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity">
                          <span className="material-symbols-outlined text-[16px] text-white">edit_square</span>
                          <span className="text-[8px] font-bold text-white uppercase mt-0.5">Change</span>
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-slate-500 hover:text-slate-300">
                        <span className="material-symbols-outlined text-[20px]" data-icon="add_a_photo">add_a_photo</span>
                        <span className="text-[8px] font-bold uppercase mt-1">Photo</span>
                      </div>
                    )}
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleImageChange}
                      className="absolute inset-0 opacity-0 cursor-pointer" 
                    />
                  </div>
                  {profileImagePreview ? (
                    <button 
                      type="button" 
                      onClick={handleRemoveImage}
                      className="text-[9px] font-bold text-rose-400 hover:underline mt-2 bg-transparent border-none cursor-pointer"
                    >
                      Remove Photo
                    </button>
                  ) : (
                    <span className="text-[9.5px] text-slate-500 font-semibold mt-2">Add Profile Picture (Optional)</span>
                  )}
                </div>

                {/* Grid Name Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">First Name</label>
                    <input 
                      type="text" 
                      placeholder="John" 
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full bg-[#0d0e12]/80 border border-[#2b3a4a]/45 rounded-lg px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-primary/20 transition-all placeholder-slate-600 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Last Name</label>
                    <input 
                      type="text" 
                      placeholder="Doe" 
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full bg-[#0d0e12]/80 border border-[#2b3a4a]/45 rounded-lg px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-primary/20 transition-all placeholder-slate-600 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Email Address</label>
                  <input 
                    type="email" 
                    placeholder="john.doe@company.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#0d0e12]/80 border border-[#2b3a4a]/45 rounded-lg px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-primary/20 transition-all placeholder-slate-600 focus:outline-none"
                  />
                </div>

                {/* Phone Number */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Phone Number</label>
                  <input 
                    type="tel" 
                    placeholder="+1 (555) 000-0000" 
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#0d0e12]/80 border border-[#2b3a4a]/45 rounded-lg px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-primary/20 transition-all placeholder-slate-600 focus:outline-none"
                  />
                </div>

                {/* Role Dropdown */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Role</label>
                  <div className="relative">
                    <select 
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full bg-[#0d0e12]/80 border border-[#2b3a4a]/45 rounded-lg px-4 py-2.5 text-sm text-white appearance-none focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer focus:outline-none"
                    >
                      <option disabled value="">Select your role</option>
                      <option value="admin">Admin</option>
                      <option value="manager">Manager</option>
                      <option value="employee">Employee</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500 text-sm animate-pulse" data-icon="expand_more">
                      expand_more
                    </span>
                  </div>
                </div>

                {/* Password & Confirm Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Password</label>
                    <input 
                      type="password" 
                      placeholder="••••••••" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-[#0d0e12]/80 border border-[#2b3a4a]/45 rounded-lg px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-primary/20 transition-all placeholder-slate-600 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Confirm Password</label>
                    <input 
                      type="password" 
                      placeholder="••••••••" 
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-[#0d0e12]/80 border border-[#2b3a4a]/45 rounded-lg px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-primary/20 transition-all placeholder-slate-600 focus:outline-none"
                    />
                  </div>
                </div>

                {/* TOS Checkbox */}
                <div className="flex items-start gap-3 pt-1">
                  <input 
                    type="checkbox" 
                    id="tos" 
                    checked={tosChecked}
                    onChange={(e) => setTosChecked(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-slate-700 bg-[#0d0e12] text-[#4edea3] focus:ring-[#4edea3] focus:ring-offset-surface cursor-pointer"
                  />
                  <label className="text-xs text-slate-400 leading-relaxed cursor-pointer" htmlFor="tos">
                    I agree to the <a className="text-[#4edea3] hover:underline font-semibold cursor-pointer">Terms of Service</a> and <a className="text-[#4edea3] hover:underline font-semibold cursor-pointer">Privacy Policy</a>
                  </label>
                </div>

                {/* Feedback Error Container */}
                {errorMsg && (
                  <div className="flex gap-2 p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs leading-relaxed">
                    <XCircle size={16} className="flex-shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {/* Primary Registration Submit Button */}
                <button 
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-gradient-to-r from-[#00a572] to-[#4edea3] text-white font-bold py-3 rounded-xl hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer text-sm shadow-lg"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="animate-spin" size={16} />
                      Creating Account...
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} />
                      Create Account
                    </>
                  )}
                </button>

                {/* OR Separator */}
                <div className="flex items-center gap-3 py-1">
                  <div className="flex-grow h-[1px] bg-slate-800" />
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">OR</span>
                  <div className="flex-grow h-[1px] bg-slate-800" />
                </div>

                {/* Google OAuth signup mock button */}
                <button 
                  type="button" 
                  className="w-full bg-[#1f2833]/30 border border-[#2b3a4a]/30 py-3 rounded-xl flex items-center justify-center gap-3 hover:bg-[#1f2833]/55 transition-colors group cursor-pointer text-sm font-semibold"
                >
                  <svg className="w-4 h-4 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"></path>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
                  </svg>
                  <span className="text-white">Sign up with Google</span>
                </button>

                {/* Redirect Login */}
                <div className="text-center pt-2">
                  <p className="text-xs text-slate-400 font-medium">
                    Already have an account? <Link href="/" className="text-[#4edea3] font-bold hover:underline cursor-pointer">Log in</Link>
                  </p>
                </div>

              </form>
            </div>
          </section>

        </main>

        {/* Footer */}
        <footer className="w-full py-4 px-6 flex flex-col md:flex-row justify-between items-center bg-[#0d0f12] border-t border-outline-variant/10 text-xs gap-3">
          <span className="text-slate-500">© 2026 Norvan ERP Systems. All rights reserved.</span>
          <div className="flex gap-6">
            <a className="text-slate-500 hover:text-slate-400 transition-colors cursor-pointer">Support</a>
            <a className="text-slate-500 hover:text-slate-400 transition-colors cursor-pointer">Privacy Policy</a>
            <a className="text-slate-500 hover:text-slate-400 transition-colors cursor-pointer">Security</a>
            <a className="text-slate-500 hover:text-slate-400 transition-colors cursor-pointer">GDPR</a>
          </div>
        </footer>

      </div>
    </ProtectedRoute>
  );
}
