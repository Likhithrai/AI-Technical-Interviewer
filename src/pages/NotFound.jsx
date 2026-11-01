import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileQuestion, ArrowLeft } from 'lucide-react';
import { PageLayout } from '../components/ui/Layout/PageLayout';
import { Card } from '../components/ui/Layout/Card';
import { Button } from '../components/ui/Form/Button';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <PageLayout className="items-center justify-center p-4 sm:p-6 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <Card className="p-8 sm:p-10 border border-slate-800 shadow-2xl backdrop-blur-xl flex flex-col items-center">
          <div className="w-20 h-20 rounded-3xl bg-primary/10 border border-primary/30 flex items-center justify-center text-primary mb-6 shadow-lg shadow-primary/20 animate-pulse">
            <FileQuestion className="w-10 h-10" />
          </div>

          <h1 className="text-6xl font-black bg-clip-text text-transparent bg-gradient-to-r from-primary via-secondary to-accent mb-2">
            404
          </h1>
          <h2 className="text-xl font-bold text-white mb-2">Page Not Found</h2>
          <p className="text-sm text-slate-400 max-w-xs mb-8 leading-relaxed">
            The page you are looking for doesn't exist or has been moved.
          </p>

          <Button
            onClick={() => navigate('/dashboard')}
            icon={ArrowLeft}
            size="lg"
            fullWidth
          >
            Back to Dashboard
          </Button>
        </Card>
      </motion.div>
    </PageLayout>
  );
};

export default NotFound;
