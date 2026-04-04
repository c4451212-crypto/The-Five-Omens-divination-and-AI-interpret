import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { AppLayout } from './ui/AppLayout';
import { HomePage } from './pages/HomePage';
import Result from './pages/Result';
import History from './pages/History';
import { ProfilePage } from './pages/ProfilePage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/result/:id" element={<Result />} />
          <Route path="/history" element={<History />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

