import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, GraduationCap, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import ThemeToggle from './ThemeToggle';
import { entrance, sequence, MotionSegments } from './ui/motion';
import PrerequisitePreview from './ui/PrerequisitePreview';

const roles = [{ id: 'STUDENT', label: 'Student' }, { id: 'EDUCATOR', label: 'Educator' }];
const modes = [{ id: 'signin', label: 'Sign In' }, { id: 'register', label: 'Register Account' }];
const demos = [
  { role: 'STUDENT', email: 'john.doe@university.edu', label: 'Demo Student', code: 'ELIGIBLE', icon: Zap },
  { role: 'EDUCATOR', email: 'alan.turing@university.edu', label: 'Demo Educator', code: 'FACULTY', icon: GraduationCap },
  { role: 'STUDENT', email: 'jane.smith@university.edu', label: 'Demo Student', code: 'LOCKED', icon: Zap },
];

export default function LoginPage({ initialRegisterMode = false }) {
  const { login } = useAuth();
  const reduced = useReducedMotion();
  const [mode, setMode] = useState(initialRegisterMode ? 'register' : 'signin');
  const [role, setRole] = useState('STUDENT');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [regData, setRegData] = useState({ full_name: '', email: '', password: '', roll_or_emp: '',
    college: 'University College of Engineering', department: 'Computer Science & Engineering' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const registering = mode === 'register';

  const signIn = async (accountEmail, accountPassword) => {
    setError(null);
    setLoading(true);
    try {
      await login(accountEmail, accountPassword);
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!registering) return signIn(email, password);
    setError(null);
    setLoading(true);
    try {
      const { roll_or_emp, ...fields } = regData;
      await api.post('/auth/register', {
        ...fields, role, ...(role === 'STUDENT' ? { roll_number: roll_or_emp } : { employee_id: roll_or_emp })
      });
      await login(regData.email, regData.password);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const demoLogin = ({ email: account, role: demoRole }) => {
    const demoPassword = 'password123';
    setMode('signin');
    setRole(demoRole);
    setEmail(account);
    setPassword(demoPassword);
    signIn(account, demoPassword);
  };

  const setField = (field, value) => setRegData((data) => ({ ...data, [field]: value }));

  return (
    <main className="campus-ui campus-auth-split min-h-screen">
      <div className="campus-auth-form-column">
        <header>
          <a href="/" className="campus-auth-brand"><img src="/campus-mark.svg" width="34" height="34" alt="" /> Campus.</a>
          <ThemeToggle className="campus-auth-theme" />
        </header>
        <div className="campus-auth-form-content">
          <a href="/" className="campus-auth-back"><ArrowLeft size={15} aria-hidden="true" /> Back to Campus</a>
          <MotionSegments label="Account access" layoutId="authMode" value={mode} options={modes} disabled={loading}
            onChange={(value) => { setMode(value); setError(null); }} />
          <motion.form key={mode} className="campus-auth-form" variants={sequence} initial={reduced ? false : 'hidden'}
            animate="visible" onSubmit={handleSubmit}>
            <motion.div variants={entrance}>
              <h1>{registering ? `Create your ${role === 'STUDENT' ? 'student' : 'educator'} account` : 'Welcome back to Campus'}</h1>
              <p>{registering ? 'Join your university workspace.' : `Sign in to your ${role === 'STUDENT' ? 'student' : 'educator'} workspace.`}</p>
            </motion.div>
            <motion.div variants={entrance}>
              <MotionSegments label="Portal role" layoutId="authRole" value={role} options={roles} disabled={loading} onChange={setRole} />
            </motion.div>
            {registering && <motion.label variants={entrance}>Full Name
              <input type="text" required autoComplete="name" value={regData.full_name} placeholder="e.g. Grace Hopper" onChange={(event) => setField('full_name', event.target.value)} />
            </motion.label>}
            <motion.label variants={entrance}>{registering ? 'Email' : 'Institutional Email'}
              <input type="email" required autoComplete="email" value={registering ? regData.email : email}
                placeholder="name@university.edu"
                onChange={(event) => registering ? setField('email', event.target.value) : setEmail(event.target.value)} />
            </motion.label>
            <motion.label variants={entrance}>Password
              <input type="password" required autoComplete={registering ? 'new-password' : 'current-password'}
                value={registering ? regData.password : password} placeholder="Enter password"
                onChange={(event) => registering ? setField('password', event.target.value) : setPassword(event.target.value)} />
            </motion.label>
            {registering && <motion.label variants={entrance}>{role === 'STUDENT' ? 'Roll Number' : 'Employee ID'}
              <input className="campus-number" type="text" required value={regData.roll_or_emp}
                placeholder={role === 'STUDENT' ? '1BM26EC130' : 'EMP-CSE-202'} onChange={(event) => setField('roll_or_emp', event.target.value)} />
            </motion.label>}
            {error && <p className="portal-feedback" role="alert">{error}</p>}
            <motion.button variants={entrance} type="submit" disabled={loading} className="campus-primary-button">
              {loading ? 'Please wait…' : registering ? 'Complete Registration' : 'Sign In to Portal'}
              <ArrowRight size={16} className="campus-cta-arrow" aria-hidden="true" />
            </motion.button>
          </motion.form>
          <div className="campus-auth-demos">
            <h2>Quick Demo Access</h2>
            {demos.map(({ icon: Icon, ...demo }) => (
              <button key={demo.email} type="button" className="campus-secondary-button" disabled={loading} onClick={() => demoLogin(demo)}>
                <Icon size={15} aria-hidden="true" /> {demo.label} <span className="portal-course-code">{demo.code}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <aside className="campus-auth-showcase">
        <PrerequisitePreview />
      </aside>
    </main>
  );
}
