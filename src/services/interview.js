import { apiFetch, readApiError } from './api';

let currentInterviewId = null;

const readResponseData = async (response, fallback) => {
  if (!response.ok) {
    throw new Error(await readApiError(response, fallback));
  }
  const body = await response.json();
  return body.data;
};

export const fetchQuestions = async () => {
  const response = await apiFetch('/interviews/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role: 'Software Engineer' })
  });
  const data = await readResponseData(response, 'Could not start an interview.');

  if (!data?.interviewId || !Array.isArray(data.questions) || data.questions.length === 0) {
    throw new Error('The server did not return an interview session with questions.');
  }

  currentInterviewId = data.interviewId;
  sessionStorage.setItem('currentInterviewId', currentInterviewId);
  return data.questions;
};

export const saveBackendAnswer = async (questionId, prompt, answer, type) => {
  const interviewId = currentInterviewId || sessionStorage.getItem('currentInterviewId');
  if (!interviewId) {
    throw new Error('No active interview session is available to save this answer.');
  }

  const response = await apiFetch(`/interviews/${interviewId}/answer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ questionId, prompt, answer, type })
  });
  await readResponseData(response, 'Could not save your answer.');
};

export const evaluateInterview = async () => {
  const interviewId = currentInterviewId || sessionStorage.getItem('currentInterviewId');
  if (!interviewId) {
    throw new Error('No interview session is available to evaluate.');
  }

  const response = await apiFetch(`/interviews/${interviewId}/complete`, { method: 'POST' });
  const data = await readResponseData(response, 'Could not complete the interview.');
  sessionStorage.removeItem('currentInterviewId');
  currentInterviewId = null;
  return data;
};

export const fetchInterviewStats = async () => {
  const response = await apiFetch('/interviews/stats');
  return readResponseData(response, 'Could not load interview statistics.');
};

export const fetchInterviewResult = async (interviewId) => {
  const response = await apiFetch(`/interviews/${interviewId}`);
  return readResponseData(response, 'Could not load the interview result.');
};

export const downloadInterviewReport = async (interviewId) => {
  if (!interviewId) {
    throw new Error('An interview ID is required to download its report.');
  }

  const response = await apiFetch(`/interviews/${interviewId}/report`);
  if (!response.ok) {
    throw new Error(await readApiError(response, 'Could not generate the PDF report.'));
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `interview_report_${interviewId}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const fetchUserInterviews = async () => {
  const response = await apiFetch('/interviews');
  return (await readResponseData(response, 'Could not load interview history.')) || [];
};
