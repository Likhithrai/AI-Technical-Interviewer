import React, { useState, useEffect, useContext } from 'react';
import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { InterviewContext } from '../context/InterviewContext';
import { fetchQuestions } from '../services/interview';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Send, Sparkles } from 'lucide-react';
import CodingEditor from '../components/CodingEditor';
import { PageLayout } from '../components/ui/Layout/PageLayout';
import { ProgressIndicator } from '../components/ui/Interview/ProgressIndicator';
import { QuestionCard } from '../components/ui/Interview/QuestionCard';
import { VoiceRecorderUI } from '../components/ui/Interview/VoiceRecorderUI';
import { TextArea } from '../components/ui/Form/TextArea';
import { Button } from '../components/ui/Form/Button';
import { Skeleton } from '../components/ui/Feedback/Skeleton';
import { ErrorState } from '../components/ui/Feedback/ErrorState';

const Interview = () => {
  const { startInterview, saveAnswer } = useContext(InterviewContext);
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [answerError, setAnswerError] = useState('');

  // Input states
  const [textAnswer, setTextAnswer] = useState('');
  const [codeAnswer, setCodeAnswer] = useState('');
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const loadQuestions = async () => {
      setIsLoading(true);
      setLoadError('');
      try {
        const data = await fetchQuestions();
        setQuestions(data);
        if (data[0]?.type === 'code') setCodeAnswer(data[0].placeholder || '');
        startInterview({ role: 'Software Engineer', date: new Date().toISOString() });
      } catch (error) {
        setLoadError(error.message);
      } finally {
        setIsLoading(false);
      }
    };
    loadQuestions();
  }, [startInterview]);

  const handleNext = async () => {
    const currentQ = questions[currentIndex];

    let finalAns = '';
    if (currentQ.type === 'code') {
      finalAns = codeAnswer;
    } else {
      finalAns = textAnswer;
    }

    setAnswerError('');
    try {
      await saveAnswer(currentQ.id, {
        questionId: currentQ.id,
        prompt: currentQ.prompt,
        answer: finalAns,
        type: currentQ.type
      });
    } catch (error) {
      setAnswerError(error.message);
      return;
    }

    // Reset inputs
    setTextAnswer('');
    if (currentIndex < questions.length - 1) {
      const nextQ = questions[currentIndex + 1];
      if (nextQ.type === 'code') setCodeAnswer(nextQ.placeholder || '');
      setCurrentIndex(prev => prev + 1);
    } else {
      const interviewId = sessionStorage.getItem('currentInterviewId');
      navigate(interviewId ? `/result?id=${encodeURIComponent(interviewId)}` : '/result');
    }
  };

  const handleSkip = () => {
    setTextAnswer('');
    if (currentIndex < questions.length - 1) {
      const nextQ = questions[currentIndex + 1];
      if (nextQ.type === 'code') setCodeAnswer(nextQ.placeholder || '');
      setCurrentIndex(prev => prev + 1);
    } else {
      const interviewId = sessionStorage.getItem('currentInterviewId');
      navigate(interviewId ? `/result?id=${encodeURIComponent(interviewId)}` : '/result');
    }
  };

  const handleSpeechTranscript = (transcriptText) => {
    if (transcriptText) {
      setTextAnswer(prev => prev ? `${prev} ${transcriptText}` : transcriptText);
    }
  };

  if (isLoading) {
    return (
      <PageLayout className="items-center justify-center p-6">
        <div className="w-full max-w-4xl space-y-6">
          <div className="flex justify-between items-center">
            <Skeleton variant="title" width="30%" />
            <Skeleton variant="text" width="15%" />
          </div>
          <Skeleton variant="card" height="160px" />
          <Skeleton variant="card" height="260px" />
        </div>
      </PageLayout>
    );
  }

  if (loadError) {
    return (
      <PageLayout className="items-center justify-center p-6">
        <div className="w-full max-w-xl">
          <ErrorState
            title="Could not start the interview"
            description={loadError}
            onRetry={() => window.location.reload()}
          />
        </div>
      </PageLayout>
    );
  }

  if (questions.length === 0) return null;

  const currentQ = questions[currentIndex];
  const isCode = currentQ.type === 'code';
  const isNextDisabled = isCode ? (codeAnswer || '').trim() === '' : (textAnswer || '').trim() === '';

  return (
    <PageLayout className="h-screen h-dvh overflow-hidden">
      {/* Top Session Bar */}
      <div className="h-16 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-900/80 backdrop-blur-md z-20 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary/20 text-primary border border-primary/40 flex items-center justify-center font-bold text-xs shadow-md">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="text-white font-extrabold text-sm sm:text-base tracking-tight">
            AI Technical Interview Session
          </span>
        </div>

        <div className="text-xs sm:text-sm font-mono text-slate-300 bg-slate-800/80 px-3.5 py-1.5 rounded-xl border border-slate-700/80 shadow-inner">
          Question <span className="text-white font-bold">{currentIndex + 1}</span> / {questions.length}
        </div>
      </div>

      {/* Progress Indicator */}
      <ProgressIndicator current={currentIndex} total={questions.length} />

      {/* Main Workspace Area */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full max-w-4xl bg-primary/5 rounded-full blur-3xl pointer-events-none" />

        {/* Left Panel: Question Prompt & Response Input */}
        <div className={`min-h-0 p-6 sm:p-8 flex flex-col justify-center ${isCode ? 'md:w-1/3' : 'md:w-1/2 mx-auto'} z-10 overflow-y-auto w-full`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQ.id || currentIndex}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
            >
              <QuestionCard question={currentQ} index={currentIndex} total={questions.length} />
            </motion.div>
          </AnimatePresence>

          {!isCode && (
            <div className="pt-6 space-y-4">
              <div className="relative">
                <TextArea
                  value={textAnswer}
                  onChange={(e) => setTextAnswer(e.target.value)}
                  placeholder="Type your answer here, or click the microphone for speech-to-text..."
                  rows={6}
                />

                <div className="absolute bottom-3 right-3">
                  <VoiceRecorderUI onTranscript={handleSpeechTranscript} />
                </div>
              </div>
            </div>
          )}
          {answerError && <p role="alert" className="mt-4 text-sm text-red-400">{answerError}</p>}
        </div>

        {/* Right Panel: Monaco Code Editor */}
        {isCode && (
          <div className="md:w-2/3 p-4 flex flex-col h-full z-10 w-full overflow-hidden">
            <CodingEditor
              code={codeAnswer || ''}
              onChange={setCodeAnswer}
              defaultLanguage="javascript"
            />
          </div>
        )}
      </div>

      {/* Bottom Action Footer */}
      <div className="h-20 border-t border-slate-800 bg-slate-900/90 backdrop-blur-md flex items-center justify-end px-3 sm:px-8 z-20 gap-2 sm:gap-3 shrink-0">
        <Button
          size="sm"
          variant="danger"
          className="!px-3 !py-2 text-xs sm:!px-5 sm:!py-2.5 sm:text-sm"
          onClick={handleSkip}
        >
          Skip Question
        </Button>
        <Button
          size="sm"
          isDisabled={isNextDisabled}
          onClick={handleNext}
          icon={currentIndex === questions.length - 1 ? Send : ChevronRight}
          iconPosition="right"
          className="!bg-white !text-slate-950 hover:!bg-slate-200 shadow-xl !px-3 !py-2 text-xs sm:!px-5 sm:!py-2.5 sm:text-sm"
        >
          {currentIndex === questions.length - 1 ? 'Finish Interview' : 'Next Question'}
        </Button>
      </div>
    </PageLayout>
  );
};

export default Interview;
