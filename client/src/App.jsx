import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Loader2 } from "lucide-react";
import { GoogleOAuthProvider } from '@react-oauth/google';
import './App.css';

// Lazy load the pages
const Home = lazy(() => import('./pages/home'));
const Login = lazy(() => import('./pages/login'));
const RegisterPage = lazy(() => import('./pages/register'));
const Dashboard = lazy(() => import('./pages/dashboard'));
const Profile = lazy(() => import("./pages/profile"));
import Onboarding from './pages/onboarding';

// Create a simple loading spinner component
const PageLoader = () => (
  <div style={{height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <Loader2 className="animate-spin" size={40} color="#4f46e5"/>
  </div>
);

function App() {
  return (
    <GoogleOAuthProvider clientId="448615241510-s928lpaqa95h56rjspfp597qb21v1aq5.apps.googleusercontent.com">
      <Router>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/onboarding" element={<Onboarding />} />
          </Routes>
        </Suspense>
      </Router>
      </GoogleOAuthProvider>
  )
}

export default App;