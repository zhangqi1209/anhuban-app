import React from 'react';
import { AppProvider } from './context/AppContext';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import EmergencyButton from './components/EmergencyButton';
import Toast from './components/Toast';
import HomePage from './pages/HomePage';

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

function AppContent() {
  // 这里可以访问 AppContext
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50">
      <Header />
      <main className="pt-0">
        <HomePage />
      </main>
      <BottomNav />
      <EmergencyButton />
      <Toast />
    </div>
  );
}

export default App;
