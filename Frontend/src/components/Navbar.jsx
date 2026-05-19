import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaHome,
  FaSearch,
  FaPlus,
  FaUser,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaShieldAlt,
  FaChevronDown,
  FaNewspaper,
  FaExclamationTriangle,
} from 'react-icons/fa';
import { authAPI } from '../services/api';
import { toast } from 'react-toastify';

/* ══════════════════════════════════════
   Modal confirmation déconnexion
══════════════════════════════════════ */
const ModalDeconnexion = ({ open, onConfirm, onCancel }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
      <div
        className="w-full max-w-sm rounded-2xl bg-white shadow-2xl"
        style={{ animation: 'modalPop 0.18s cubic-bezier(0.4,0,0.2,1) both' }}
      >
        <div className="flex flex-col items-center p-6 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
            <FaSignOutAlt className="text-2xl text-red-500" />
          </div>
          <h3 className="mb-2 text-base font-semibold text-neutral-900">Se déconnecter ?</h3>
          <p className="mb-6 text-sm text-neutral-500">
            Vous serez redirigé vers la page d'accueil.
          </p>
          <div className="flex w-full gap-3">
            <button
              onClick={onCancel}
              className="flex-1 rounded-xl border border-neutral-200 bg-white py-2.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50"
            >
              Annuler
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              Se déconnecter
            </button>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes modalPop {
          from { opacity: 0; transform: scale(0.93); }
          to   { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
};

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);
  const [confirmDeconnexion, setConfirmDeconnexion] = useState(false);
  const adminRef = useRef(null);
  const navigate = useNavigate();
  const user = authAPI.getCurrentUser();
  const role = authAPI.getRole();
  const isAuthenticated = authAPI.isAuthenticated();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (adminRef.current && !adminRef.current.contains(event.target)) {
        setAdminMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    authAPI.logout();
    toast.success('Déconnexion réussie');
    navigate('/');
    setMobileMenuOpen(false);
    setConfirmDeconnexion(false);
  };

  return (
    <>
      {/* ── Modal confirmation déconnexion ── */}
      <ModalDeconnexion
        open={confirmDeconnexion}
        onConfirm={handleLogout}
        onCancel={() => setConfirmDeconnexion(false)}
      />

      <nav className="sticky top-0 z-50 border-b border-neutral-200 bg-white/90 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link
              to="/"
              className="flex items-center transition hover:opacity-80"
            >
              <img
                src="/logoimmo.png"
                alt="Immobilier Madagascar"
                className="h-20 w-auto object-contain -my-2"
                title="Immobilier Madagascar"
              />
            </Link>

            {/* Menu Desktop */}
            <div className="hidden items-center space-x-6 md:flex">
              <Link
                to="/"
                className="flex items-center space-x-2 text-sm font-medium text-neutral-700 transition hover:text-neutral-900"
              >
                <FaHome className="text-xs" />
                <span>Accueil</span>
              </Link>

              <Link
                to="/annonces"
                className="flex items-center space-x-2 text-sm font-medium text-neutral-700 transition hover:text-neutral-900"
              >
                <FaSearch className="text-xs" />
                <span>Annonces</span>
              </Link>

              <Link
                to="/blog"
                className="flex items-center space-x-2 text-sm font-medium text-neutral-700 transition hover:text-neutral-900"
              >
                <FaNewspaper className="text-xs" />
                <span>Blog</span>
              </Link>

              {isAuthenticated && role === 'annonceur' && (
                <>
                  <Link
                    to="/choisir-forfait-avant-publication"
                    className="inline-flex items-center space-x-2 rounded-lg bg-[#A7EBF2] px-4 py-2 text-sm font-semibold text-neutral-900 shadow-sm transition hover:bg-[#8fd6dd]"
                  >
                    <FaPlus className="text-xs" />
                    <span>Publier</span>
                  </Link>
                  <Link
                    to="/dashboard"
                    className="flex items-center space-x-2 text-sm font-medium text-neutral-700 transition hover:text-neutral-900"
                  >
                    <FaUser className="text-xs" />
                    <span>Tableau de bord</span>
                  </Link>
                </>
              )}

              {isAuthenticated ? (
                <div className="flex items-center space-x-4">
                  {/* Menu Admin */}
                  {user?.type_annonceur === 'admin' && (
                    <div className="relative" ref={adminRef}>
                      <button
                        onClick={() => setAdminMenuOpen(!adminMenuOpen)}
                        className="inline-flex items-center space-x-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-red-700"
                      >
                        <FaShieldAlt className="text-xs" />
                        <span>Admin</span>
                        <FaChevronDown
                          className={`text-[10px] transition-transform ${adminMenuOpen ? 'rotate-180' : ''}`}
                        />
                      </button>

                      {adminMenuOpen && (
                        <div className="absolute right-0 mt-2 w-52 rounded-xl border border-neutral-200 bg-white shadow-lg">
                          <Link
                            to="/admin/annonces"
                            onClick={() => setAdminMenuOpen(false)}
                            className="flex items-center space-x-2 rounded-t-xl px-4 py-3 text-sm text-neutral-700 transition hover:bg-red-50 hover:text-red-600"
                          >
                            <FaHome className="text-red-500" />
                            <span className="font-medium">Annonces</span>
                          </Link>
                          <div className="border-t border-neutral-200" />
                          <Link
                            to="/admin/paiements"
                            onClick={() => setAdminMenuOpen(false)}
                            className="flex items-center space-x-2 rounded-b-xl px-4 py-3 text-sm text-neutral-700 transition hover:bg-red-50 hover:text-red-600"
                          >
                            <FaShieldAlt className="text-red-500" />
                            <span className="font-medium">Paiements</span>
                          </Link>
                        </div>
                      )}
                    </div>
                  )}

                  <span className="text-xs text-neutral-600">
                    Bonjour,{' '}
                    <span className="font-semibold text-neutral-900">{user?.nom}</span>
                  </span>

                  {/* Bouton déconnexion → ouvre le modal */}
                  <button
                    onClick={() => setConfirmDeconnexion(true)}
                    className="flex items-center space-x-2 text-xs font-medium text-neutral-500 transition hover:text-red-500"
                  >
                    <FaSignOutAlt className="text-xs" />
                    <span>Déconnexion</span>
                  </button>
                </div>
              ) : (
                <Link
                  to="/connexion"
                  className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-sm font-semibold text-neutral-800 shadow-sm transition hover:bg-neutral-100"
                >
                  Connexion
                </Link>
              )}
            </div>

            {/* Bouton Menu Mobile */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-2xl text-neutral-800 md:hidden focus:outline-none"
            >
              {mobileMenuOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>
        </div>

        {/* Menu Mobile */}
        {mobileMenuOpen && (
          <div className="border-t border-neutral-200 bg-neutral-50 md:hidden">
            <div className="space-y-3 px-4 py-4 text-sm text-neutral-800">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center space-x-2 rounded-lg px-3 py-2 transition hover:bg-neutral-100"
              >
                <FaHome />
                <span>Accueil</span>
              </Link>

              <Link
                to="/annonces"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center space-x-2 rounded-lg px-3 py-2 transition hover:bg-neutral-100"
              >
                <FaSearch />
                <span>Annonces</span>
              </Link>

              <Link
                to="/blog"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center space-x-2 rounded-lg px-3 py-2 transition hover:bg-neutral-100"
              >
                <FaNewspaper />
                <span>Blog</span>
              </Link>

              {isAuthenticated && role === 'annonceur' && (
                <>
                  <Link
                    to="/publier"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center space-x-2 rounded-lg bg-[#A7EBF2] px-3 py-2 font-semibold text-neutral-900 transition hover:bg-[#8fd6dd]"
                  >
                    <FaPlus />
                    <span>Publier une annonce</span>
                  </Link>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center space-x-2 rounded-lg px-3 py-2 transition hover:bg-neutral-100"
                  >
                    <FaUser />
                    <span>Tableau de bord</span>
                  </Link>
                </>
              )}

              {isAuthenticated && user?.type_annonceur === 'admin' && (
                <div className="space-y-2 border-t border-neutral-200 pt-2">
                  <div className="px-3 text-[11px] font-bold uppercase tracking-wider text-red-500">
                    Panel Admin
                  </div>
                  <Link
                    to="/admin/annonces"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center space-x-2 rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
                  >
                    <FaHome />
                    <span>Gestion Annonces</span>
                  </Link>
                  <Link
                    to="/admin/paiements"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center space-x-2 rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
                  >
                    <FaShieldAlt />
                    <span>Gestion Paiements</span>
                  </Link>
                </div>
              )}

              {isAuthenticated ? (
                <>
                  <div className="mt-2 border-t border-neutral-200 px-3 py-2 text-xs text-neutral-600">
                    Connecté en tant que{' '}
                    <span className="font-semibold text-neutral-900">{user?.nom}</span>
                  </div>
                  {/* Mobile : bouton déconnexion → ouvre le modal */}
                  <button
                    onClick={() => { setMobileMenuOpen(false); setConfirmDeconnexion(true); }}
                    className="flex w-full items-center space-x-2 rounded-lg px-3 py-2 text-sm text-red-600 transition hover:bg-red-50"
                  >
                    <FaSignOutAlt />
                    <span>Déconnexion</span>
                  </button>
                </>
              ) : (
                <Link
                  to="/connexion"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg bg-white px-3 py-2 text-center text-sm font-semibold text-neutral-900 shadow-sm transition hover:bg-neutral-100"
                >
                  Connexion / Inscription
                </Link>
              )}
            </div>
          </div>
        )}
      </nav>
    </>
  );
};

export default Navbar;