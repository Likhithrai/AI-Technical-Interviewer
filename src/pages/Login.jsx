import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Mail, LogIn, ArrowRight } from 'lucide-react';
import { PageLayout } from '../components/ui/Layout/PageLayout';
import { Card } from '../components/ui/Layout/Card';
import { Input } from '../components/ui/Form/Input';
import { PasswordInput } from '../components/ui/Form/PasswordInput';
import { Button } from '../components/ui/Form/Button';
import { Alert } from '../components/ui/Feedback/Alert';

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      staggerChildren: 0.08
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } }
};

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    if (!email || !password) {
      setError('Please fill in all fields.');
      setIsLoading(false);
      return;
    }

    const result = await login(email, password);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
    setIsLoading(false);
  };

  return (
    <PageLayout className="items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Slow Breathing Background Light Glows */}
      <motion.div
        animate={{ opacity: [0.2, 0.4, 0.2], scale: [1, 1.05, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[140px] pointer-events-none z-0"
      />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-md relative z-10"
      >
        <Card className="p-6 sm:p-8 border border-slate-800/80 shadow-2xl backdrop-blur-xl bg-slate-900/60">
          <motion.div variants={itemVariants} className="text-center mb-8">
            <motion.div
              whileHover={{ rotate: 5, scale: 1.08 }}
              transition={{ type: "spring", stiffness: 400, damping: 15 }}
              className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-primary to-secondary mb-4 shadow-lg shadow-primary/30 border border-primary/40 cursor-pointer"
            >
              <LogIn className="w-8 h-8 text-white" />
            </motion.div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Welcome Back</h1>
            <p className="text-slate-400 text-sm mt-2">Sign in to access your personalized AI interview dashboard.</p>
          </motion.div>

          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-6"
            >
              <Alert type="error">{error}</Alert>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <motion.div variants={itemVariants}>
              <Input
                label="Email Address"
                type="email"
                icon={Mail}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </motion.div>

            <motion.div variants={itemVariants}>
              <PasswordInput
                label="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </motion.div>

            <motion.div variants={itemVariants}>
              <Button
                type="submit"
                fullWidth
                isLoading={isLoading}
                size="lg"
                icon={ArrowRight}
                iconPosition="right"
                className="mt-2 text-base font-bold shadow-xl shadow-primary/20"
              >
                Sign In
              </Button>
            </motion.div>
          </form>

          <motion.p variants={itemVariants} className="mt-8 text-center text-xs sm:text-sm text-slate-400">
            Don't have an account?{' '}
            <Link to="/signup" className="font-bold text-accent hover:text-accent/80 transition-colors">
              Create an Account
            </Link>
          </motion.p>
        </Card>
      </motion.div>
    </PageLayout>
  );
};

export default Login;
