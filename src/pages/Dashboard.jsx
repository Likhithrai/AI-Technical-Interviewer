import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { fetchInterviewStats, downloadInterviewReport } from '../services/interview';
import { motion } from 'framer-motion';
import { Play, Sparkles, Award, History, Download, Trophy, Eye } from 'lucide-react';
import { PageLayout } from '../components/ui/Layout/PageLayout';
import { Container } from '../components/ui/Layout/Container';
import { Navbar } from '../components/ui/Navigation/Navbar';
import { Card } from '../components/ui/Layout/Card';
import { Button } from '../components/ui/Form/Button';
import { ActivityCard } from '../components/ui/Dashboard/ActivityCard';
import { StatCard } from '../components/ui/Dashboard/StatCard';
import { Section } from '../components/ui/Layout/Section';
import { EmptyState } from '../components/ui/Feedback/EmptyState';
import { Skeleton } from '../components/ui/Feedback/Skeleton';
import { ErrorState } from '../components/ui/Feedback/ErrorState';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
};

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [statsError, setStatsError] = useState('');
  const [stats, setStats] = useState({
    totalInterviews: 0,
    aiEvaluatedInterviews: 0,
    fallbackInterviews: 0,
    averageScore: 0,
    bestScore: 0,
    scoreTrend: [],
    sectionAverages: {},
    recentInterviews: []
  });

  useEffect(() => {
    const loadDashboardStats = async () => {
      setLoading(true);
      setStatsError('');
      try {
        const data = await fetchInterviewStats();
        setStats(data);
      } catch (error) {
        setStatsError(error.message);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardStats();
  }, []);

  const handleStartInterview = () => {
    navigate('/interview');
  };

  const handleDownloadPDF = (e, interviewId) => {
    e.stopPropagation();
    downloadInterviewReport(interviewId).catch((error) => {
      window.alert(error.message || 'Could not download the interview report.');
    });
  };

  const handleViewResults = (e, interviewId) => {
    e.stopPropagation();
    navigate(`/result?id=${encodeURIComponent(interviewId)}`);
  };

  return (
    <PageLayout>
      {/* Navbar Header */}
      <Navbar user={user} onLogout={logout} />

      <Container size="xl" className="py-6 sm:py-10 space-y-8">
        {/* Welcome Hero Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="p-6 sm:p-10 mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden bg-gradient-to-br from-slate-900/90 via-slate-900/60 to-primary/10 border-slate-800/80 shadow-2xl">
            <motion.div
              animate={{ opacity: [0.2, 0.4, 0.2], scale: [1, 1.08, 1] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute right-0 top-0 w-80 h-80 bg-primary/20 rounded-full blur-3xl pointer-events-none translate-x-1/3 -translate-y-1/3"
            />

            <div className="max-w-2xl relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/30 text-xs font-bold text-primary mb-3">
                <Sparkles className="w-3.5 h-3.5" /> AI Interview Simulation Engine
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white leading-tight mb-3 tracking-tight">
                Ready for your next challenge, {user?.name?.split(' ')[0]}?
              </h1>
              <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
                Practice specialized interview scenarios tailored for your software engineering role. Receive instant real-time evaluation feedback on algorithms, communication, and coding precision.
              </p>
            </div>

            <Button
              onClick={handleStartInterview}
              size="lg"
              icon={Play}
              className="relative z-10 shrink-0 text-base font-bold shadow-xl shadow-primary/30"
            >
              Start New Interview
            </Button>
          </Card>
        </motion.div>

        {/* Top KPI Metrics Row */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <Skeleton variant="card" height="100px" />
            <Skeleton variant="card" height="100px" />
            <Skeleton variant="card" height="100px" />
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-3 gap-5"
          >
            <motion.div variants={itemVariants}>
              <StatCard
                title="Sessions Completed"
                value={stats.totalInterviews}
                change={stats.totalInterviews > 0 ? "Persisted in MongoDB" : "No sessions yet"}
                icon={History}
                trend="up"
              />
            </motion.div>
            <motion.div variants={itemVariants}>
              <StatCard
                title="Average AI Score"
                value={stats.aiEvaluatedInterviews > 0 ? `${stats.averageScore}/100` : "N/A"}
                change={stats.aiEvaluatedInterviews > 0 ? "AI-evaluated sessions only" : "No AI evaluations yet"}
                icon={Award}
                trend="up"
              />
            </motion.div>
            <motion.div variants={itemVariants}>
              <StatCard
                title="Best AI Score"
                value={stats.aiEvaluatedInterviews > 0 ? `${stats.bestScore}/100` : "N/A"}
                change={stats.aiEvaluatedInterviews > 0 ? "AI-evaluated sessions only" : "Unranked"}
                icon={Trophy}
                trend="up"
              />
            </motion.div>
          </motion.div>
        )}

        {/* Past Performance History Section */}
        <Section
          title="Past Performance History"
          subtitle="Review your previous AI technical evaluation breakdowns and download PDF reports"
        >
          {statsError ? (
            <ErrorState
              title="Could not load dashboard statistics"
              description={statsError}
              onRetry={() => window.location.reload()}
            />
          ) : loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <Skeleton variant="card" height="140px" />
              <Skeleton variant="card" height="140px" />
            </div>
          ) : stats.recentInterviews.length === 0 ? (
            <EmptyState
              title="No Interview History Found"
              description="You haven't completed any technical interviews yet. Click 'Start New Interview' to begin your first AI evaluation!"
              actionLabel="Start First Interview"
              onAction={handleStartInterview}
            />
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
            >
              {stats.recentInterviews.map((interview) => (
                <motion.div key={interview.id} variants={itemVariants} className="relative group">
                  <ActivityCard
                    role={interview.role}
                    score={interview.score}
                    date={interview.date}
                    duration={interview.duration}
                    status={interview.status}
                    isFallback={interview.isFallback}
                  />
                  <div className="mt-2 flex justify-end">
                    {interview.status === 'completed' && (
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={Eye}
                          onClick={(e) => handleViewResults(e, interview.id)}
                          className="text-xs text-slate-400 hover:text-primary py-1 px-2.5"
                        >
                          View Results
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={Download}
                          onClick={(e) => handleDownloadPDF(e, interview.id)}
                          className="text-xs text-slate-400 hover:text-primary py-1 px-2.5"
                        >
                          Download PDF Report
                        </Button>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </Section>
      </Container>
    </PageLayout>
  );
};

export default Dashboard;
