import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';

import { AppLayout } from '../ui/AppLayout';
import { HomePage } from '../pages/HomePage';
import { ResultPage } from '../pages/ResultPage';
import { HistoryPage } from '../pages/HistoryPage';
import { ProfilePage } from '../pages/ProfilePage';

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/result', element: <ResultPage /> },
      { path: '/result/:id', element: <ResultPage /> },
      { path: '/history', element: <HistoryPage /> },
      { path: '/profile', element: <ProfilePage /> },
      { path: '*', element: <Navigate to="/" replace /> }
    ]
  }
]);

