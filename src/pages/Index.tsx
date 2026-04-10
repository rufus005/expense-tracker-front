import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import AuthPage from '@/pages/AuthPage';
import DashboardPage from '@/pages/DashboardPage';
import ExpensesPage from '@/pages/ExpensesPage';
import FeaturesPage from '@/pages/FeaturesPage';
import Navbar from '@/components/Navbar';

const Index = () => {
  const { user, loginUser, logout } = useAuth();
  const [page, setPage] = useState('dashboard');

  if (!user) return <AuthPage onLogin={loginUser} />;

  return (
    <div className="min-h-screen bg-background">
      <Navbar currentPage={page} onNavigate={setPage} onLogout={logout} userEmail={user.email} />
      {page === 'dashboard' && <DashboardPage email={user.email} />}
      {page === 'expenses' && <ExpensesPage email={user.email} />}
      {page === 'features' && <FeaturesPage email={user.email} />}
    </div>
  );
};

export default Index;
