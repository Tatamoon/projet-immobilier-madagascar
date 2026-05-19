import React, { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ReactGA from 'react-ga4';

import Navbar from './components/Navbar';
import Home from './pages/Home';
import Annonces from './pages/Annonces';
import DetailAnnonce from './pages/DetailAnnonce';
import Connexion from './pages/Connexion';
import Dashboard from './pages/Dashboard';
import Blog from './pages/Blog';
import Publier from './pages/Publier';
import AdminPaiements from './pages/AdminPaiements';
import ChoisirForfaitAvantPublication from './pages/ChoisirForfaitAvantPublication';
import AdminAnnonces from './pages/AdminAnnonces';
import BlogDetail from './pages/BlogDetail';

const ChoisirForfait = lazy(() => import('./pages/ChoisirForfait'));

function TrackPageView() {
  const location = useLocation();
  useEffect(() => {
    ReactGA.send({ hitType: 'pageview', page: location.pathname });
  }, [location]);
  return null;
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <TrackPageView />
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/annonces" element={<Annonces />} />
          <Route path="/annonces/:id" element={<DetailAnnonce />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/connexion" element={<Connexion />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/publier" element={<Publier />} />
          <Route path="/modifier/:id" element={<Publier />} />
          <Route path="/admin/paiements" element={<AdminPaiements />} />
          <Route path="/choisir-forfait-avant-publication" element={<ChoisirForfaitAvantPublication />} />
          <Route path="/admin/annonces" element={<AdminAnnonces />} />
          <Route path="/blog/:id" element={<BlogDetail />} />
          <Route 
            path="/choisir-forfait/:id_annonce" 
            element={
              <Suspense fallback={<div>Chargement...</div>}>
                <ChoisirForfait />
              </Suspense>
            } 
          />
        </Routes>
        <ToastContainer 
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
          theme="light"
        />
      </div>
    </Router>
  );
}

export default App;