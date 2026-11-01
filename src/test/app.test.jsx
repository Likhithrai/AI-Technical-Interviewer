import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { InterviewProvider } from '../context/InterviewContext';
import Login from '../pages/Login';
import Interview from '../pages/Interview';
import Dashboard from '../pages/Dashboard';
import Result from '../pages/Result';

const user = { _id: 'candidate-1', name: 'Taylor Candidate', email: 'taylor@example.test' };

const jsonResponse = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { 'Content-Type': 'application/json' }
});

const apiPath = input => new URL(input?.url || input, 'http://localhost:5000').pathname.replace('/api/v1', '');

const renderApp = (initialPath, { showDashboard = false, showResult = false } = {}) => render(
  <MemoryRouter initialEntries={[initialPath]}>
    <AuthProvider>
      <InterviewProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={showDashboard ? <Dashboard /> : <p>Signed in dashboard</p>} />
          <Route path="/interview" element={<Interview />} />
          <Route path="/result" element={showResult ? <Result /> : <p>Interview result route</p>} />
        </Routes>
      </InterviewProvider>
    </AuthProvider>
  </MemoryRouter>
);

beforeEach(() => {
  sessionStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

describe('client interview flows', () => {
  it('logs in through the API and navigates to the dashboard', async () => {
    const fetchMock = vi.fn(async (input, options = {}) => {
      const path = apiPath(input);
      if (path === '/auth/me') return jsonResponse({ success: false }, 401);
      if (path === '/auth/refresh-token') return jsonResponse({ success: false }, 401);
      if (path === '/auth/login') {
        expect(JSON.parse(options.body)).toEqual({ email: user.email, password: 'correct horse battery staple' });
        return jsonResponse({ success: true, data: { user, accessToken: 'test-access-token' } });
      }
      throw new Error(`Unexpected API request: ${path}`);
    });
    vi.stubGlobal('fetch', fetchMock);

    const visitor = userEvent.setup();
    renderApp('/login');
    await visitor.type(screen.getByRole('textbox', { name: /email address/i }), user.email);
    await visitor.type(screen.getByPlaceholderText('••••••••'), 'correct horse battery staple');
    await visitor.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(await screen.findByText('Signed in dashboard')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalled();
  });

  it('starts an interview and submits an answer through the API', async () => {
    const fetchMock = vi.fn(async (input, options = {}) => {
      const path = apiPath(input);
      if (path === '/auth/me') return jsonResponse({ success: true, data: { user } });
      if (path === '/interviews/start') {
        expect(JSON.parse(options.body)).toEqual({ role: 'Software Engineer' });
        return jsonResponse({
          success: true,
          data: {
            interviewId: 'interview-1',
            questions: [{
              id: 'question-1',
              prompt: 'Explain how you would approach this problem.',
              type: 'text',
              category: 'Algorithms',
              difficulty: 'Easy'
            }]
          }
        });
      }
      if (path === '/interviews/interview-1/answer') {
        expect(JSON.parse(options.body)).toMatchObject({
          questionId: 'question-1',
          answer: 'I would clarify requirements, then compare trade-offs.'
        });
        return jsonResponse({ success: true, data: { answersCount: 1 } });
      }
      throw new Error(`Unexpected API request: ${path}`);
    });
    vi.stubGlobal('fetch', fetchMock);

    const visitor = userEvent.setup();
    renderApp('/interview');
    const answerInput = await screen.findByPlaceholderText(/Type your answer here/);
    await visitor.type(answerInput, 'I would clarify requirements, then compare trade-offs.');
    await visitor.click(screen.getByRole('button', { name: 'Finish Interview' }));

    expect(await screen.findByText('Interview result route')).toBeInTheDocument();
    await waitFor(() => {
      expect(fetchMock.mock.calls.some(([url]) => apiPath(url) === '/interviews/interview-1/answer')).toBe(true);
    });
  });

  it('opens a completed result from dashboard history', async () => {
    const fetchMock = vi.fn(async input => {
      const path = apiPath(input);
      if (path === '/auth/me') return jsonResponse({ success: true, data: { user } });
      if (path === '/interviews/stats') {
        return jsonResponse({
          success: true,
          data: {
            totalInterviews: 1,
            aiEvaluatedInterviews: 1,
            fallbackInterviews: 0,
            averageScore: 86,
            bestScore: 86,
            scoreTrend: [],
            sectionAverages: {},
            recentInterviews: [{
              id: 'history-1',
              role: 'Distributed Systems',
              score: 86,
              date: 'January 2, 2026',
              duration: '15m',
              status: 'completed',
              isFallback: false
            }]
          }
        });
      }
      if (path === '/interviews/history-1') {
        return jsonResponse({
          success: true,
          data: {
            interviewId: 'history-1',
            status: 'completed',
            role: 'Distributed Systems',
            candidateName: user.name,
            createdAt: '2026-01-02T00:00:00.000Z',
            totalScore: 86,
            totalMaximumScore: 100,
            generalFeedback: 'Clear reasoning with a strong discussion of trade-offs.',
            questionEvaluations: [{
              questionNumber: 1,
              questionId: 'question-1',
              category: 'Distributed Systems',
              score: 86,
              correctnessStatus: 'correct'
            }]
          }
        });
      }
      throw new Error(`Unexpected API request: ${path}`);
    });
    vi.stubGlobal('fetch', fetchMock);

    const visitor = userEvent.setup();
    renderApp('/dashboard', { showDashboard: true, showResult: true });
    await visitor.click(await screen.findByRole('button', { name: /View Results/ }));

    expect(await screen.findByText('Clear reasoning with a strong discussion of trade-offs.')).toBeInTheDocument();
    expect(screen.getByText('Candidate: Taylor Candidate')).toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([url]) => apiPath(url) === '/interviews/history-1')).toBe(true);
  });
});