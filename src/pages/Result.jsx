import React, { useEffect, useState, useContext, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { InterviewContext } from '../context/InterviewContext';
import { AuthContext } from '../context/AuthContext';
import { evaluateInterview, fetchInterviewResult } from '../services/interview';
import { motion } from 'framer-motion';
import { BrainCircuit, BarChart3, ChevronLeft, Star, CheckCircle2, AlertTriangle, Cpu } from 'lucide-react';
import { PageLayout } from '../components/ui/Layout/PageLayout';
import { Container } from '../components/ui/Layout/Container';
import { ScoreCard } from '../components/ui/Dashboard/ScoreCard';
import { Card } from '../components/ui/Layout/Card';
import { Button } from '../components/ui/Form/Button';
import { Skeleton } from '../components/ui/Feedback/Skeleton';
import { ProgressBar } from '../components/ui/Feedback/ProgressBar';
import { ErrorState } from '../components/ui/Feedback/ErrorState';
import { Alert } from '../components/ui/Feedback/Alert';
import { ChartCard } from '../components/ui/Dashboard/ChartCard';

const formatInterviewDate = (date) => {
  if (!date) return 'Date unavailable';
  const parsedDate = new Date(date);
  return Number.isNaN(parsedDate.getTime())
    ? 'Date unavailable'
    : parsedDate.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
};

const getCorrectnessStatus = (evaluation) => evaluation.correctnessStatus
  || (evaluation.score >= 80 ? 'correct' : evaluation.score >= 35 ? 'partially_correct' : 'incorrect');

const getTopicScores = (evaluations = []) => {
  const topics = new Map();
  evaluations.forEach(evaluation => {
    if (!evaluation.category) return;
    const topic = topics.get(evaluation.category) || { total: 0, count: 0 };
    topic.total += evaluation.score;
    topic.count += 1;
    topics.set(evaluation.category, topic);
  });
  return [...topics].map(([name, topic]) => ({
    name,
    score: Math.round(topic.total / topic.count)
  }));
};

const Result = () => {
  const { endInterview } = useContext(InterviewContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const interviewId = searchParams.get('id');
  
  const [isProcessing, setIsProcessing] = useState(true);
  const [results, setResults] = useState(null);
  const [processError, setProcessError] = useState('');
  const processedRef = useRef(false);

  useEffect(() => {
    if (processedRef.current) return;
    processedRef.current = true;

    const processResults = async () => {
      try {
        if (interviewId) {
          // Viewing a completed interview from history OR waiting for evaluation
          let interview = await fetchInterviewResult(interviewId);
          if (interview.status === 'in-progress' || interview.status === 'evaluating') {
            // Trigger evaluation then re-fetch
            await evaluateInterview();
            interview = await fetchInterviewResult(interviewId);
          }
          if (interview.status !== 'completed') {
            throw new Error('Results are available only for completed interviews.');
          }
          setResults(interview);
          return;
        }

        // No id in URL — evaluate the current session then redirect with id
        endInterview();
        const evalData = await evaluateInterview();
        navigate(`/result?id=${encodeURIComponent(evalData.interviewId)}`, { replace: true });
        setResults(evalData);
      } catch (error) {
        setProcessError(error.message);
      } finally {
        setIsProcessing(false);
      }
    };
    
    processResults();
  }, [endInterview, interviewId, navigate]);

  if (isProcessing) {
    return (
      <PageLayout className="items-center justify-center p-6 text-center">
        <div className="max-w-md w-full flex flex-col items-center space-y-6">
          <BrainCircuit className="w-16 h-16 text-primary animate-bounce" />
          <div>
            <h2 className="text-2xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent mb-2">
              AI is analyzing your performance...
            </h2>
            <p className="text-sm text-slate-400">Evaluating correctness, concept coverage, reasoning, and question-specific criteria.</p>
          </div>
          <div className="w-full space-y-3 pt-4">
            <Skeleton variant="text" width="100%" />
            <Skeleton variant="text" width="80%" />
            <Skeleton variant="card" height="120px" />
          </div>
        </div>
      </PageLayout>
    );
  }

  if (processError) {
    return (
      <PageLayout className="items-center justify-center p-6">
        <div className="w-full max-w-xl">
          <ErrorState
            title="Could not complete the evaluation"
            description={processError}
            onRetry={() => window.location.reload()}
          />
        </div>
      </PageLayout>
    );
  }

  if (!results) return null;
  const evaluations = results.questionEvaluations || [];
  const scoreDenominator = results.totalMaximumScore || 100;
  const overallPercentage = Math.min(100, Math.max(
    0,
    Math.round((results.totalScore / scoreDenominator) * 100)
  ));
  const statusCounts = evaluations.reduce((counts, evaluation) => {
    const status = getCorrectnessStatus(evaluation);
    counts[status] = (counts[status] || 0) + 1;
    return counts;
  }, { correct: 0, partially_correct: 0, incorrect: 0 });
  const topicScores = getTopicScores(evaluations);

  return (
    <PageLayout>
      <Container size="xl" className="py-8 sm:py-12 space-y-10">
        <Button
          variant="ghost"
          size="sm"
          icon={ChevronLeft}
          onClick={() => navigate('/dashboard')}
          className="mb-2"
        >
          Back to Dashboard
        </Button>

        {/* Overall Score & Feedback Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="p-6 sm:p-10 border border-slate-800 shadow-2xl backdrop-blur-xl">
            {results.isFallback && (
              <Alert type="warning" className="mb-6">
                The AI evaluation provider was unavailable. The displayed scores and feedback are a
                fallback estimate, not an AI assessment.
              </Alert>
            )}
            <div className="flex flex-col md:flex-row items-center gap-8 md:gap-12">
              <ScoreCard score={results.totalScore} title="Total AI Score" />

              <div className="flex-1 text-center md:text-left">
                <h1 className="text-3xl font-extrabold text-white mb-2">{results.role || 'Technical Interview'}</h1>
                <div className="mb-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-slate-400 md:justify-start">
                  <span>Candidate: {results.candidateName || user?.name || 'Candidate'}</span>
                  <span>Interview date: {formatInterviewDate(results.createdAt)}</span>
                </div>
                <p className="mb-3 text-sm font-semibold text-primary">
                  Overall result: {overallPercentage}% ({results.totalScore}/{scoreDenominator})
                </p>
                <h2 className="mb-2 text-lg font-bold text-white">Performance summary</h2>
                <div className="bg-slate-800/60 p-5 rounded-2xl border border-slate-700/60 leading-relaxed text-slate-300 text-sm sm:text-base">
                  {results.generalFeedback}
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {evaluations.length > 0 && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <ChartCard title="Question-wise performance" subtitle="Score percentage for each evaluated question">
              <div className="w-full space-y-4">
                {evaluations.map((evaluation, index) => (
                  <div key={evaluation.questionId || index} className="space-y-1.5">
                    <div className="flex justify-between gap-3 text-xs">
                      <span className="truncate text-slate-300">
                        Q{evaluation.questionNumber || index + 1}: {evaluation.category || 'Interview'}
                      </span>
                      <span className="shrink-0 font-semibold text-white">{evaluation.score}%</span>
                    </div>
                    <div
                      className="h-2 overflow-hidden rounded-full bg-slate-800"
                      role="progressbar"
                      aria-label={`Question ${evaluation.questionNumber || index + 1} score`}
                      aria-valuemin="0"
                      aria-valuemax="100"
                      aria-valuenow={evaluation.score}
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                        style={{ width: `${Math.min(100, Math.max(0, evaluation.score))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </ChartCard>

            <ChartCard title="Answer correctness" subtitle="Distribution across evaluated questions">
              <div className="w-full space-y-4">
                {[
                  { key: 'correct', label: 'Correct', color: 'bg-emerald-400' },
                  { key: 'partially_correct', label: 'Partially correct', color: 'bg-amber-400' },
                  { key: 'incorrect', label: 'Incorrect', color: 'bg-rose-400' }
                ].map(item => (
                  <div key={item.key} className="space-y-1.5">
                    <div className="flex justify-between text-xs text-slate-300">
                      <span>{item.label}</span>
                      <span>{statusCounts[item.key] || 0}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{
                          width: `${evaluations.length
                            ? ((statusCounts[item.key] || 0) / evaluations.length) * 100
                            : 0}%`
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </ChartCard>

            {topicScores.length > 0 && (
              <ChartCard
                title="Topic-wise performance"
                subtitle="Average score grouped by question category"
                className="lg:col-span-2"
              >
                <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
                  {topicScores.map(topic => (
                    <div key={topic.name} className="space-y-1.5">
                      <div className="flex justify-between gap-3 text-xs">
                        <span className="truncate text-slate-300">{topic.name}</span>
                        <span className="font-semibold text-white">{topic.score}%</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-secondary"
                          style={{ width: `${topic.score}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </ChartCard>
            )}
          </div>
        )}

        {/* Section Category Breakdown */}
        <div>
          <div className="mb-6 flex items-center gap-3">
            <BarChart3 className="text-primary w-6 h-6" />
            <h2 className="text-2xl font-extrabold text-white tracking-tight">Competency Breakdown</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {results.sections?.map((section, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 * idx }}
              >
                <Card className="h-full flex flex-col justify-between relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                    <Star className="w-24 h-24" />
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="text-base font-bold text-white">{section.name}</h3>
                      <span className="text-lg font-black text-primary">{section.score}%</span>
                    </div>
                    <ProgressBar progress={section.score} className="mb-4" />
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                      {section.feedback}
                    </p>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Per-Question Detailed AI Feedback */}
        {results.questionEvaluations && results.questionEvaluations.length > 0 && (
          <div>
            <div className="mb-6 flex items-center gap-3">
              <BrainCircuit className="text-accent w-6 h-6" />
              <h2 className="text-2xl font-extrabold text-white tracking-tight">Per-Question AI Analysis</h2>
            </div>

            <div className="space-y-4">
              {results.questionEvaluations.map((qEval, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.08 * idx }}
                >
                  <Card className="p-5 sm:p-6 space-y-4 border border-slate-800">
                    <div className="flex flex-wrap gap-2 text-xs">
                      <span className="rounded-full bg-slate-800 px-3 py-1 text-slate-300">
                        {qEval.category || 'Interview'} · {qEval.questionType || 'Question'} · {qEval.difficulty || 'Unspecified'}
                      </span>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                      <div className="flex items-center gap-3">
                        <span className="w-7 h-7 rounded-lg bg-primary/20 text-primary border border-primary/40 flex items-center justify-center font-bold text-xs font-mono">
                          Q{qEval.questionNumber || idx + 1}
                        </span>
                        <h4 className="text-base font-bold text-white">
                          {qEval.question
                            || results.questions?.find(question =>
                              (question.id || question._id?.toString()) === qEval.questionId
                            )?.prompt
                            || `Question ${qEval.questionNumber || idx + 1}`}
                        </h4>
                      </div>
                      <div className="flex items-center gap-3">
                        {qEval.complexity && qEval.complexity !== 'N/A' && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 text-xs font-mono text-cyan-400 border border-slate-700">
                            <Cpu className="w-3.5 h-3.5" /> {qEval.complexity}
                          </span>
                        )}
                        <span className={`rounded-full border px-3 py-1 text-xs font-bold ${
                          getCorrectnessStatus(qEval) === 'correct'
                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                            : getCorrectnessStatus(qEval) === 'incorrect'
                              ? 'border-rose-500/30 bg-rose-500/10 text-rose-400'
                              : 'border-amber-500/30 bg-amber-500/10 text-amber-400'
                        }`}>
                          {getCorrectnessStatus(qEval).replaceAll('_', ' ')}
                        </span>
                        <span className="whitespace-nowrap rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-sm font-black text-primary">
                          Score: {qEval.score}/{qEval.maximumScore || 100}
                        </span>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                      <h5 className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Your submitted answer
                      </h5>
                      <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-200">
                        {(results.answers || []).find(answer => answer.questionId === qEval.questionId)?.answer
                          || <span className="italic text-slate-500">No answer submitted.</span>}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-4 text-xs text-slate-400">
                      <span>Technical accuracy: <strong className="text-slate-200">{qEval.technicalAccuracy ?? qEval.score}%</strong></span>
                    </div>

                    <p className="text-sm text-slate-300 leading-relaxed">
                      {qEval.explanation || qEval.feedback}
                    </p>

                    {Array.isArray(qEval.criteria) && qEval.criteria.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {qEval.criteria.map((criterion) => (
                          <div key={criterion.name} className="rounded-xl border border-slate-700/70 bg-slate-900/50 p-3">
                            <div className="mb-1 flex justify-between gap-3 text-xs">
                              <span className="font-semibold text-slate-200">{criterion.name}</span>
                              <span className="font-bold text-primary">{criterion.score}%</span>
                            </div>
                            <p className="text-xs leading-relaxed text-slate-400">{criterion.feedback}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {qEval.correctConcepts?.length > 0 && (
                      <div className="text-sm">
                        <h5 className="mb-1 font-semibold text-emerald-400">Correct concepts</h5>
                        <ul className="list-disc space-y-1 pl-5 text-slate-300">
                          {qEval.correctConcepts.map((concept, conceptIndex) => (
                            <li key={`${concept}-${conceptIndex}`}>{concept}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {qEval.missingConcepts?.length > 0 && (
                      <div className="text-sm">
                        <h5 className="mb-1 font-semibold text-amber-400">Missing concepts</h5>
                        <ul className="list-disc space-y-1 pl-5 text-slate-300">
                          {qEval.missingConcepts.map((concept, conceptIndex) => (
                            <li key={`${concept}-${conceptIndex}`}>{concept}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {qEval.technicalErrors?.length > 0 && (
                      <div className="text-sm">
                        <h5 className="mb-1 font-semibold text-rose-400">Technical errors</h5>
                        <ul className="list-disc space-y-1 pl-5 text-slate-300">
                          {qEval.technicalErrors.map((technicalError, errorIndex) => (
                            <li key={`${technicalError}-${errorIndex}`}>{technicalError}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {qEval.suggestedReferenceAnswer && (
                      <div className="rounded-xl border border-slate-700/70 bg-slate-900/50 p-4">
                        <h5 className="mb-1 font-semibold text-cyan-300">One strong answer</h5>
                        <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
                          {qEval.suggestedReferenceAnswer}
                        </p>
                      </div>
                    )}
                    {qEval.improvementSuggestions?.length > 0 && (
                      <div className="text-sm">
                        <h5 className="mb-1 font-semibold text-amber-300">How to improve</h5>
                        <ul className="list-disc space-y-1 pl-5 text-slate-300">
                          {qEval.improvementSuggestions.map((suggestion, suggestionIndex) => (
                            <li key={`${suggestion}-${suggestionIndex}`}>{suggestion}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      {qEval.strengths && qEval.strengths.length > 0 && (
                        <div className="bg-emerald-500/5 p-3 rounded-xl border border-emerald-500/20 text-xs space-y-1">
                          <span className="font-bold text-emerald-400 flex items-center gap-1.5 mb-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Key Strengths
                          </span>
                          <ul className="list-disc list-inside text-slate-300 space-y-0.5">
                            {qEval.strengths.map((str, sIdx) => <li key={sIdx}>{str}</li>)}
                          </ul>
                        </div>
                      )}

                      {qEval.weaknesses && qEval.weaknesses.length > 0 && (
                        <div className="bg-amber-500/5 p-3 rounded-xl border border-amber-500/20 text-xs space-y-1">
                          <span className="font-bold text-amber-400 flex items-center gap-1.5 mb-1">
                            <AlertTriangle className="w-3.5 h-3.5" /> Areas for Improvement
                          </span>
                          <ul className="list-disc list-inside text-slate-300 space-y-0.5">
                            {qEval.weaknesses.map((wk, wIdx) => <li key={wIdx}>{wk}</li>)}
                          </ul>
                        </div>
                      )}
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </Container>
    </PageLayout>
  );
};

export default Result;
