import React, { createContext, useState, useCallback } from 'react';
import { saveBackendAnswer } from '../services/interview';

export const InterviewContext = createContext();

export const InterviewProvider = ({ children }) => {
  const [activeInterview, setActiveInterview] = useState(null);
  const [answers, setAnswers] = useState({});

  const startInterview = useCallback((interviewDetails) => {
    setActiveInterview({
      ...interviewDetails,
      startTime: new Date().toISOString()
    });
    setAnswers({});
  }, []);

  const saveAnswer = useCallback(async (questionId, answerData) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answerData
    }));

    await saveBackendAnswer(questionId, answerData.prompt, answerData.answer, answerData.type);
  }, []);

  const endInterview = useCallback(() => {
    const finalData = {
      interview: activeInterview,
      answers,
      endTime: new Date().toISOString()
    };
    setActiveInterview(null);
    setAnswers({});
    return finalData;
  }, [activeInterview, answers]);

  return (
    <InterviewContext.Provider value={{
      activeInterview,
      answers,
      startInterview,
      saveAnswer,
      endInterview
    }}>
      {children}
    </InterviewContext.Provider>
  );
};
