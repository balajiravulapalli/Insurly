import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Lock, User } from 'lucide-react';

export default function Login({ setAuth }) {
    const navigate = useNavigate();
    const [credentials, setCredentials] = useState({ username: '', password: '' });

    const handleLogin = (e) => {
        e.preventDefault();
        // Check for admin credentials
        if (credentials.username === 'admin' && credentials.password === 'admin123') {
            setAuth({ isAuthenticated: true, role: 'admin' });
            navigate('/admin');
        } else if (credentials.username.length > 0) {
            // Any other input routes to standard user onboarding for demo
            setAuth({ isAuthenticated: true, role: 'user' });
            navigate('/onboarding');
        }
    };

    return (
        <div className="animate-fade-in" style={{
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            height: '80vh'
        }}>
            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                <Shield size={64} color="var(--color-primary)" style={{
                    filter: 'drop-shadow(0 0 15px rgba(0, 229, 255, 0.5))',
                    marginBottom: '10px'
                }} />
                <h1 style={{
                    fontSize: '32px', fontWeight: '800',
                    background: 'linear-gradient(135deg, #FFFFFF, var(--color-primary))',
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
                }}>Insurly</h1>
                <p className="text-muted mt-1 text-sm">Next-Gen Parametric Income Protection</p>
            </div>

            <form className="card" onSubmit={handleLogin} style={{ width: '100%', maxWidth: '350px' }}>
                <div className="input-group">
                    <label className="flex-row" style={{ gap: '6px' }}><User size={14} /> Username</label>
                    <input 
                        type="text" 
                        className="input-control" 
                        placeholder="e.g. rahul_s" 
                        value={credentials.username}
                        onChange={e => setCredentials({...credentials, username: e.target.value})}
                        required
                    />
                </div>
                
                <div className="input-group">
                    <label className="flex-row" style={{ gap: '6px' }}><Lock size={14} /> Password</label>
                    <input 
                        type="password" 
                        className="input-control" 
                        placeholder="••••••••" 
                        value={credentials.password}
                        onChange={e => setCredentials({...credentials, password: e.target.value})}
                        required
                    />
                </div>

                <button type="submit" className="btn mt-2">Sign In</button>
                <div className="text-center mt-2">
                    <p className="text-xs text-muted" style={{opacity: 0.6}}>Hint: Use 'admin' / 'admin123' for Insurer Portal</p>
                </div>
            </form>
        </div>
    );
}
