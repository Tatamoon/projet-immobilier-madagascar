import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  FaPlus, FaEdit, FaTrash, FaEye, FaEnvelope, FaHome,
  FaChartLine, FaReply, FaPaperPlane, FaUsers, FaCheckCircle,
  FaClock, FaMoneyBillWave, FaBuilding, FaExclamationTriangle,
  FaSignOutAlt, FaTimesCircle
} from 'react-icons/fa';
import { annoncesAPI, contactAPI, authAPI, handleAPIError } from '../services/api';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, ArcElement,
  PointElement, LineElement, Title, Tooltip, Legend
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale, LinearScale, BarElement, ArcElement,
  PointElement, LineElement, Title, Tooltip, Legend
);

/* ══════════════════════════════════════
   Modal de confirmation générique
══════════════════════════════════════ */
const ModalConfirmation = ({
  open,
  titre,
  message,
  labelOui = 'Confirmer',
  couleurOui = 'bg-red-600 hover:bg-red-700',
  icone,
  iconeBg = 'bg-red-50',
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
      <div
        className="w-full max-w-sm rounded-2xl bg-white shadow-2xl"
        style={{ animation: 'modalPop 0.18s cubic-bezier(0.4,0,0.2,1) both' }}
      >
        <div className="flex flex-col items-center p-6 text-center">
          <div className={`mb-4 flex h-14 w-14 items-center justify-center rounded-full ${iconeBg}`}>
            {icone}
          </div>
          <h3 className="mb-2 text-base font-semibold text-neutral-900">{titre}</h3>
          <p className="mb-6 text-sm text-neutral-500">{message}</p>
          <div className="flex w-full gap-3">
            <button
              onClick={onCancel}
              className="flex-1 rounded-xl border border-neutral-200 bg-white py-2.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50"
            >
              Annuler
            </button>
            <button
              onClick={onConfirm}
              className={`flex-1 rounded-xl py-2.5 text-sm font-semibold text-white transition ${couleurOui}`}
            >
              {labelOui}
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

const Dashboard = () => {
  const navigate = useNavigate();
  const currentUser = authAPI.getCurrentUser();
  const isAdmin = currentUser?.type_annonceur === 'admin';

  const [annonces, setAnnonces] = useState([]);
  const [messages, setMessages] = useState([]);
  const [paiements, setPaiements] = useState([]);
  const [adminStats, setAdminStats] = useState(null);
  const [annoncesEnAttente, setAnnoncesEnAttente] = useState([]);
  const [paiementsEnAttente, setPaiementsEnAttente] = useState([]);
  const [toutesAnnonces, setToutesAnnonces] = useState([]);

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('annonces');
  const [conversationOuverte, setConversationOuverte] = useState(null);
  const [reponse, setReponse] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const bottomRef = useRef(null);

  /* ── Modals ── */
  const [confirmSuppr,   setConfirmSuppr]   = useState({ open: false, id: null });
  const [confirmValider, setConfirmValider] = useState({ open: false, id: null, type: null }); // type: 'annonce' | 'paiement'
  const [confirmRejeter, setConfirmRejeter] = useState({ open: false, id: null, type: null });

  useEffect(() => {
    if (!currentUser || !currentUser.id_annonceur) {
      toast.error("Vous devez être connecté en tant qu'annonceur");
      navigate('/connexion');
      return;
    }
    loadData();
  }, []);

  useEffect(() => {
    if (bottomRef.current) bottomRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [conversationOuverte]);

  const loadData = async () => {
    try {
      setLoading(true);
      if (isAdmin) {
        await Promise.all([loadAdminStats(), loadAnnoncesEnAttente(), loadPaiementsEnAttente(), loadToutesAnnonces()]);
      } else {
        await Promise.all([loadMesAnnonces(), loadMessages(), loadPaiements()]);
      }
    } catch (error) {
      toast.error(handleAPIError(error));
    } finally {
      setLoading(false);
    }
  };

  const loadAdminStats = async () => {
    try {
      const r = await axios.get('http://localhost:5000/api/admin/stats');
      if (r.data.success) setAdminStats(r.data.data);
    } catch (e) { console.error(e); }
  };

  const loadToutesAnnonces = async () => {
    try {
      const r = await axios.get('http://localhost:5000/api/admin/annonces');
      if (r.data.success) setToutesAnnonces(r.data.data);
    } catch (e) { console.error(e); }
  };

  const loadAnnoncesEnAttente = async () => {
    try {
      const r = await axios.get('http://localhost:5000/api/admin/annonces');
      if (r.data.success) setAnnoncesEnAttente(r.data.data.filter(a => !a.validee));
    } catch (e) { console.error(e); }
  };

  const loadPaiementsEnAttente = async () => {
    try {
      const r = await axios.get('http://localhost:5000/api/admin/paiements/en-attente');
      if (r.data.success) setPaiementsEnAttente(r.data.data);
    } catch (e) { console.error(e); }
  };

  /* ── Actions admin avec confirmation ── */
  const confirmerValider = async () => {
    try {
      if (confirmValider.type === 'annonce') {
        await axios.post(`http://localhost:5000/api/admin/annonces/${confirmValider.id}/valider`);
        toast.success('Annonce validée !');
        loadAnnoncesEnAttente(); loadAdminStats(); loadToutesAnnonces();
      } else {
        await axios.post(`http://localhost:5000/api/admin/paiements/${confirmValider.id}/valider`);
        toast.success('Paiement validé !');
        loadPaiementsEnAttente(); loadAdminStats();
      }
    } catch (e) {
      toast.error('Erreur lors de la validation');
    } finally {
      setConfirmValider({ open: false, id: null, type: null });
    }
  };

  const confirmerRejeter = async () => {
    try {
      if (confirmRejeter.type === 'annonce') {
        await axios.post(`http://localhost:5000/api/admin/annonces/${confirmRejeter.id}/rejeter`);
        toast.success('Annonce rejetée');
        loadAnnoncesEnAttente(); loadAdminStats(); loadToutesAnnonces();
      } else {
        await axios.post(`http://localhost:5000/api/admin/paiements/${confirmRejeter.id}/rejeter`);
        toast.success('Paiement rejeté');
        loadPaiementsEnAttente();
      }
    } catch (e) {
      toast.error('Erreur lors du rejet');
    } finally {
      setConfirmRejeter({ open: false, id: null, type: null });
    }
  };

  const loadMesAnnonces = async () => {
    try {
      const r = await annoncesAPI.getAll();
      if (r.success) setAnnonces(r.data.filter(a => a.id_annonceur === currentUser.id_annonceur));
    } catch (e) { console.error(e); }
  };

  const loadMessages = async () => {
    try {
      const r = await contactAPI.getMessages(currentUser.id_annonceur);
      if (r.success) setMessages(r.data);
    } catch (e) { console.error(e); }
  };

  const loadPaiements = async () => {
    try {
      const r = await axios.get(`http://localhost:5000/api/annonceur/${currentUser.id_annonceur}/paiements`);
      if (r.data.success) setPaiements(r.data.data);
    } catch (e) { console.error(e); }
  };

  /* ── Suppression annonceur ── */
  const handleDeleteAnnonce = (id) => setConfirmSuppr({ open: true, id });

  const confirmerSuppression = async () => {
    try {
      const r = await annoncesAPI.delete(confirmSuppr.id);
      if (r.success) { toast.success('Annonce supprimée'); loadMesAnnonces(); }
    } catch (e) {
      toast.error(handleAPIError(e));
    } finally {
      setConfirmSuppr({ open: false, id: null });
    }
  };

  const ouvrirConversation = async (message) => {
    if (!message.lu) await axios.put(`http://localhost:5000/api/contact/${message.id_contacter}/lu`);
    setConversationOuverte(message);
    setReponse('');
  };

  const envoyerReponse = async () => {
    if (!reponse.trim()) return;
    setEnvoi(true);
    try {
      await axios.post(`http://localhost:5000/api/contact/${conversationOuverte.id_contacter}/repondre`, {
        message: reponse, id_annonceur: currentUser.id_annonceur
      });
      toast.success('Réponse envoyée !');
      setReponse('');
      const updated = await axios.get(`http://localhost:5000/api/annonceur/${currentUser.id_annonceur}/messages`);
      if (updated.data.success) {
        setMessages(updated.data.data);
        const conv = updated.data.data.find(m => m.id_contacter === conversationOuverte.id_contacter);
        if (conv) setConversationOuverte(conv);
      }
    } catch (e) {
      toast.error("Erreur lors de l'envoi");
    } finally { setEnvoi(false); }
  };

  const formatPrix = (prix) => {
    if (prix >= 1000000) return `${(prix / 1000000).toFixed(1)} M Ar`;
    if (prix >= 1000) return `${(prix / 1000).toFixed(0)} K Ar`;
    return `${prix} Ar`;
  };
  const formatDate = (d) => new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const formatHeure = (d) => new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

  const stats = {
    totalAnnonces: annonces.length,
    annoncesActives: annonces.filter(a => a.active && a.validee).length,
    annoncesEnAttente: annonces.filter(a => !a.validee).length,
    totalMessages: messages.length,
    messagesNonLus: messages.filter(m => !m.lu).length,
  };

  const getChartTypeBien = () => {
    if (!adminStats?.typesRepartition) return null;
    const labels = Object.keys(adminStats.typesRepartition).map(t => t.charAt(0).toUpperCase() + t.slice(1));
    const data = Object.values(adminStats.typesRepartition);
    return {
      labels,
      datasets: [{
        label: "Nombre d'annonces",
        data,
        backgroundColor: ['#01757A', '#0066FF', '#6366F1', '#F59E0B', '#10B981', '#EF4444'],
        borderRadius: 8,
        borderWidth: 0,
      }]
    };
  };

  const getChartStatut = () => {
    if (!adminStats) return null;
    return {
      labels: ['À vendre', 'À louer'],
      datasets: [{
        data: [adminStats.annoncesVente, adminStats.annoncesLocation],
        backgroundColor: ['#01757A', '#0066FF'],
        borderWidth: 0,
        hoverOffset: 8,
      }]
    };
  };

  const getChartAnnoncesParMois = () => {
    if (!toutesAnnonces.length) return null;
    const mois = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
    const counts = Array(12).fill(0);
    toutesAnnonces.forEach(a => {
      const m = new Date(a.date_publication).getMonth();
      counts[m]++;
    });
    return {
      labels: mois,
      datasets: [{
        label: 'Annonces publiées',
        data: counts,
        borderColor: '#01757A',
        backgroundColor: 'rgba(1, 117, 122, 0.1)',
        borderWidth: 2,
        pointBackgroundColor: '#01757A',
        pointRadius: 4,
        tension: 0.4,
        fill: true,
      }]
    };
  };

  const chartOptions = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
  };

  const doughnutOptions = {
    responsive: true,
    plugins: { legend: { position: 'bottom' } },
    cutout: '65%',
  };

  const lineOptions = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50">
        <div className="h-16 w-16 animate-spin rounded-full border-2 border-t-transparent" style={{ borderColor: '#01757A' }} />
      </div>
    );
  }

  const ModalConversation = () => {
    if (!conversationOuverte) return null;
    const tousMessages = [
      { ...conversationOuverte, expediteur: conversationOuverte.expediteur || 'acquereur' },
      ...(conversationOuverte.reponses || [])
    ];
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
        <div className="flex w-full max-w-2xl flex-col rounded-2xl bg-white shadow-2xl" style={{ maxHeight: '85vh' }}>
          <div className="flex items-center justify-between rounded-t-2xl p-4 text-white" style={{ background: '#01757A' }}>
            <div>
              <p className="font-semibold">{conversationOuverte.acquereur_nom}</p>
              <p className="text-xs opacity-80">Concernant : {conversationOuverte.annonce_titre || 'Annonce supprimée'}</p>
            </div>
            <button onClick={() => setConversationOuverte(null)} className="rounded-full p-2 hover:bg-white/20 text-xl font-bold">✕</button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ background: '#F5F5F5' }}>
            {tousMessages.map((msg, i) => {
              const estAnnonceur = msg.expediteur === 'annonceur';
              return (
                <div key={i} className={`flex ${estAnnonceur ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xs rounded-2xl px-4 py-2 shadow-sm ${estAnnonceur ? 'text-white rounded-br-sm' : 'bg-white text-neutral-800 rounded-bl-sm'}`}
                    style={estAnnonceur ? { background: '#01757A' } : {}}>
                    <p className="text-sm">{msg.message}</p>
                    <p className={`mt-1 text-right text-xs ${estAnnonceur ? 'opacity-70' : 'text-neutral-400'}`}>
                      {formatDate(msg.date_contact)} {formatHeure(msg.date_contact)}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>
          <div className="border-t border-neutral-100 px-4 py-2 text-xs text-neutral-500 flex gap-4">
            <span>📞 {conversationOuverte.acquereur_telephone}</span>
            <span>✉️ {conversationOuverte.acquereur_email}</span>
          </div>
          <div className="flex gap-2 rounded-b-2xl border-t border-neutral-200 p-3">
            <input type="text" value={reponse} onChange={e => setReponse(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && envoyerReponse()}
              placeholder="Écrire une réponse..."
              autoFocus
              className="flex-1 rounded-full border border-neutral-300 px-4 py-2 text-sm outline-none focus:border-teal-500" />
            <button onClick={envoyerReponse} disabled={envoi || !reponse.trim()}
              className="flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium text-white transition disabled:opacity-50"
              style={{ background: '#01757A' }}>
              <FaPaperPlane className="text-xs" />
              {envoi ? '...' : 'Envoyer'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ==================== DASHBOARD ADMIN ====================
  if (isAdmin) {
    return (
      <div className="min-h-screen bg-neutral-50 py-8">

        {/* ── Modals admin ── */}
        <ModalConfirmation
          open={confirmValider.open}
          titre={confirmValider.type === 'annonce' ? 'Valider cette annonce ?' : 'Valider ce paiement ?'}
          message={confirmValider.type === 'annonce'
            ? "L'annonce sera publiée et visible par tous les utilisateurs."
            : "Le paiement sera marqué comme validé et l'annonce sera activée."}
          labelOui="Valider"
          couleurOui="bg-emerald-600 hover:bg-emerald-700"
          icone={<FaCheckCircle className="text-2xl text-emerald-500" />}
          iconeBg="bg-emerald-50"
          onConfirm={confirmerValider}
          onCancel={() => setConfirmValider({ open: false, id: null, type: null })}
        />

        <ModalConfirmation
          open={confirmRejeter.open}
          titre={confirmRejeter.type === 'annonce' ? 'Rejeter cette annonce ?' : 'Rejeter ce paiement ?'}
          message={confirmRejeter.type === 'annonce'
            ? "L'annonce sera rejetée et l'annonceur devra la soumettre à nouveau."
            : "Le paiement sera rejeté et l'annonce ne sera pas activée."}
          labelOui="Rejeter"
          couleurOui="bg-red-600 hover:bg-red-700"
          icone={<FaTimesCircle className="text-2xl text-red-500" />}
          iconeBg="bg-red-50"
          onConfirm={confirmerRejeter}
          onCancel={() => setConfirmRejeter({ open: false, id: null, type: null })}
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          <div className="mb-8">
            <h1 className="mb-1 text-3xl font-semibold text-neutral-900">Panel Administration</h1>
            <p className="text-sm text-neutral-500">Bienvenue, <span className="font-semibold text-neutral-700">{currentUser.nom}</span> — Vue globale de la plateforme</p>
          </div>

          {adminStats && (
            <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
              {[
                { label: 'Total annonces', value: adminStats.totalAnnonces, icon: <FaHome />, color: '#01757A', bg: '#E6F4F5' },
                { label: 'Annonceurs', value: adminStats.totalAnnonceurs, icon: <FaBuilding />, color: '#0066FF', bg: '#EEF4FF' },
                { label: 'Acquéreurs', value: adminStats.totalAcquereurs, icon: <FaUsers />, color: '#6366F1', bg: '#EEF2FF' },
                { label: 'À vendre', value: adminStats.annoncesVente, icon: <FaCheckCircle />, color: '#10B981', bg: '#ECFDF5' },
                { label: 'À louer', value: adminStats.annoncesLocation, icon: <FaChartLine />, color: '#F59E0B', bg: '#FFFBEB' },
                { label: 'En attente', value: annoncesEnAttente.length, icon: <FaClock />, color: '#EF4444', bg: '#FEF2F2' },
              ].map((s, i) => (
                <div key={i} className="rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: s.bg }}>
                    <span style={{ color: s.color }}>{s.icon}</span>
                  </div>
                  <p className="text-2xl font-semibold text-neutral-900">{s.value}</p>
                  <p className="text-xs text-neutral-500">{s.label}</p>
                </div>
              ))}
            </div>
          )}

          {/* Graphiques */}
          <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-neutral-100 bg-white p-6 shadow-sm lg:col-span-2">
              <h2 className="mb-1 text-base font-semibold text-neutral-900">Annonces par type de bien</h2>
              <p className="mb-4 text-xs text-neutral-500">Répartition des annonces selon le type de bien</p>
              {getChartTypeBien() && <Bar data={getChartTypeBien()} options={chartOptions} height={100} />}
            </div>

            <div className="rounded-2xl border border-neutral-100 bg-white p-6 shadow-sm">
              <h2 className="mb-1 text-base font-semibold text-neutral-900">Vente vs Location</h2>
              <p className="mb-4 text-xs text-neutral-500">Répartition par statut d'annonce</p>
              {getChartStatut() && <Doughnut data={getChartStatut()} options={doughnutOptions} />}
            </div>

            <div className="rounded-2xl border border-neutral-100 bg-white p-6 shadow-sm lg:col-span-3">
              <h2 className="mb-1 text-base font-semibold text-neutral-900">Évolution des publications</h2>
              <p className="mb-4 text-xs text-neutral-500">Nombre d'annonces publiées par mois</p>
              {getChartAnnoncesParMois() && <Line data={getChartAnnoncesParMois()} options={lineOptions} height={60} />}
            </div>
          </div>

          {/* Onglets */}
          <div className="rounded-2xl border border-neutral-100 bg-white shadow-sm">
            <div className="border-b border-neutral-200">
              <div className="flex space-x-8 overflow-x-auto px-6">
                {[
                  { key: 'annonces', label: `Annonces en attente (${annoncesEnAttente.length})` },
                  { key: 'paiements', label: `Paiements en attente (${paiementsEnAttente.length})` },
                ].map(tab => (
                  <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                    className={`whitespace-nowrap border-b-2 py-4 px-2 text-sm font-medium transition ${activeTab === tab.key ? 'border-neutral-900 text-neutral-900' : 'border-transparent text-neutral-500 hover:text-neutral-700'}`}>
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-6">
              {activeTab === 'annonces' && (
                annoncesEnAttente.length === 0 ? (
                  <div className="py-12 text-center">
                    <FaCheckCircle className="mx-auto mb-4 text-5xl text-emerald-500" />
                    <p className="text-sm text-neutral-600">Aucune annonce en attente de validation</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-neutral-50">
                        <tr>{['Annonce', 'Annonceur', 'Type', 'Prix', 'Date', 'Actions'].map(h => (
                          <th key={h} className={`px-4 py-3 font-semibold text-neutral-700 ${h === 'Actions' ? 'text-right' : 'text-left'}`}>{h}</th>
                        ))}</tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-200">
                        {annoncesEnAttente.map(annonce => (
                          <tr key={annonce.id_annonce} className="hover:bg-neutral-50">
                            <td className="px-4 py-4"><div className="font-medium text-neutral-900">{annonce.titre}</div><div className="text-xs text-neutral-500">{annonce.ville}</div></td>
                            <td className="px-4 py-4 text-neutral-700">{annonce.annonceur_nom}</td>
                            <td className="px-4 py-4 text-xs capitalize text-neutral-700">{annonce.type_bien}</td>
                            <td className="px-4 py-4 font-semibold text-neutral-900">{formatPrix(annonce.prix)}</td>
                            <td className="px-4 py-4 text-xs text-neutral-600">{formatDate(annonce.date_publication)}</td>
                            <td className="px-4 py-4">
                              <div className="flex items-center justify-end gap-2">
                                <Link to={`/annonces/${annonce.id_annonce}`} className="rounded-full p-2 hover:bg-neutral-100" style={{ color: '#01757A' }}><FaEye /></Link>
                                <button
                                  onClick={() => setConfirmValider({ open: true, id: annonce.id_annonce, type: 'annonce' })}
                                  className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
                                >
                                   Valider
                                </button>
                                <button
                                  onClick={() => setConfirmRejeter({ open: true, id: annonce.id_annonce, type: 'annonce' })}
                                  className="rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                                >
                                   Rejeter
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              )}

              {activeTab === 'paiements' && (
                paiementsEnAttente.length === 0 ? (
                  <div className="py-12 text-center">
                    <FaMoneyBillWave className="mx-auto mb-4 text-5xl text-emerald-500" />
                    <p className="text-sm text-neutral-600">Aucun paiement en attente de validation</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto text-sm">
                    <table className="w-full">
                      <thead className="bg-neutral-50">
                        <tr>{['Date', 'Annonceur', 'Annonce', 'Forfait', 'Montant', 'Référence', 'Actions'].map(h => (
                          <th key={h} className={`px-4 py-3 font-semibold text-neutral-700 ${h === 'Actions' ? 'text-right' : 'text-left'}`}>{h}</th>
                        ))}</tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-200">
                        {paiementsEnAttente.map(p => (
                          <tr key={p.id_paiement} className="hover:bg-neutral-50">
                            <td className="px-4 py-4 text-xs text-neutral-600">{formatDate(p.date_paiement)}</td>
                            <td className="px-4 py-4 text-neutral-900">{p.annonceur_nom}</td>
                            <td className="px-4 py-4 text-neutral-700">{p.annonce_titre || '—'}</td>
                            <td className="px-4 py-4 text-neutral-700">{p.forfait_nom}</td>
                            <td className="px-4 py-4 font-semibold text-neutral-900">{formatPrix(p.montant)}</td>
                            <td className="px-4 py-4 font-mono text-xs text-neutral-600">{p.reference}</td>
                            <td className="px-4 py-4">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => setConfirmValider({ open: true, id: p.id_paiement, type: 'paiement' })}
                                  className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
                                >
                                   Valider
                                </button>
                                <button
                                  onClick={() => setConfirmRejeter({ open: true, id: p.id_paiement, type: 'paiement' })}
                                  className="rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                                >
                                   Rejeter
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== DASHBOARD ANNONCEUR ====================
  return (
    <div className="min-h-screen bg-neutral-50 py-8">
      <ModalConversation />

      {/* ── Modal confirmation suppression ── */}
      <ModalConfirmation
        open={confirmSuppr.open}
        titre="Supprimer cette annonce ?"
        message="Cette action est irréversible. L'annonce sera définitivement supprimée."
        labelOui="Supprimer"
        couleurOui="bg-red-600 hover:bg-red-700"
        icone={<FaExclamationTriangle className="text-2xl text-red-500" />}
        iconeBg="bg-red-50"
        onConfirm={confirmerSuppression}
        onCancel={() => setConfirmSuppr({ open: false, id: null })}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-semibold text-neutral-900">Tableau de bord</h1>
          <p className="text-sm text-neutral-600">Bienvenue, <span className="font-semibold">{currentUser.nom}</span></p>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-4">
          {[
            { label: 'Total annonces', value: stats.totalAnnonces, icon: <FaHome />, color: '#01757A', bg: '#E6F4F5' },
            { label: 'Actives', value: stats.annoncesActives, icon: <FaChartLine />, color: '#10B981', bg: '#ECFDF5' },
            { label: 'En attente', value: stats.annoncesEnAttente, icon: <FaClock />, color: '#F59E0B', bg: '#FFFBEB' },
            { label: 'Messages', value: stats.totalMessages, icon: <FaEnvelope />, color: '#6366F1', bg: '#EEF2FF', sub: stats.messagesNonLus > 0 ? `(${stats.messagesNonLus} non lus)` : null }
          ].map((s, i) => (
            <div key={i} className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: s.bg }}>
                <span style={{ color: s.color }}>{s.icon}</span>
              </div>
              <p className="text-2xl font-semibold text-neutral-900">{s.value}</p>
              <p className="text-xs text-neutral-500">{s.label}</p>
              {s.sub && <span className="text-xs text-amber-500 font-medium">{s.sub}</span>}
            </div>
          ))}
        </div>

        <div className="mb-6">
          <Link to="/publier" className="btn-primary inline-flex items-center gap-2"><FaPlus /><span>Publier une nouvelle annonce</span></Link>
        </div>

        <div className="rounded-2xl border border-neutral-100 bg-white shadow-sm mb-6">
          <div className="border-b border-neutral-200">
            <div className="flex space-x-8 overflow-x-auto px-6">
              {[
                { key: 'annonces', label: `Mes annonces (${annonces.length})` },
                { key: 'messages', label: `Messages (${messages.length})`, badge: stats.messagesNonLus },
                { key: 'paiements', label: `Mes paiements (${paiements.length})` },
              ].map(tab => (
                <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                  className={`whitespace-nowrap border-b-2 py-4 px-2 text-sm font-medium transition ${activeTab === tab.key ? 'border-neutral-900 text-neutral-900' : 'border-transparent text-neutral-500 hover:text-neutral-700'}`}>
                  {tab.label}
                  {tab.badge > 0 && <span className="ml-2 rounded-full bg-neutral-900 px-2 py-0.5 text-xs font-semibold text-white">{tab.badge}</span>}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'annonces' && (
              annonces.length === 0 ? (
                <div className="py-12 text-center">
                  <FaHome className="mx-auto mb-4 text-5xl" style={{ color: '#01757A' }} />
                  <p className="mb-4 text-sm text-neutral-600">Vous n'avez pas encore d'annonces</p>
                  <Link to="/publier" className="btn-primary inline-flex items-center gap-2"><FaPlus /><span>Publier votre première annonce</span></Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-neutral-50">
                      <tr>{['Titre', 'Type', 'Prix', 'Statut', 'Date', 'Actions'].map(h => <th key={h} className={`px-4 py-3 font-semibold text-neutral-700 ${h === 'Actions' ? 'text-right' : 'text-left'}`}>{h}</th>)}</tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {annonces.map(annonce => (
                        <tr key={annonce.id_annonce} className="hover:bg-neutral-50">
                          <td className="px-4 py-4"><div className="font-medium text-neutral-900">{annonce.titre}</div><div className="text-xs text-neutral-500">{annonce.ville}</div></td>
                          <td className="px-4 py-4 text-xs capitalize text-neutral-700">{annonce.type_bien}</td>
                          <td className="px-4 py-4 font-semibold text-neutral-900">{formatPrix(annonce.prix)}</td>
                          <td className="px-4 py-4">
                            {annonce.validee
                              ? <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">Active</span>
                              : <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">En attente</span>}
                          </td>
                          <td className="px-4 py-4 text-xs text-neutral-600">{formatDate(annonce.date_publication)}</td>
                          <td className="px-4 py-4">
                            <div className="flex items-center justify-end gap-2">
                              <Link to={`/annonces/${annonce.id_annonce}`} className="rounded-full p-2 hover:bg-neutral-100" style={{ color: '#01757A' }}><FaEye /></Link>
                              <Link to={`/modifier/${annonce.id_annonce}`} className="rounded-full p-2 hover:bg-neutral-100" style={{ color: '#01757A' }}><FaEdit /></Link>
                              <button onClick={() => handleDeleteAnnonce(annonce.id_annonce)} className="rounded-full p-2 text-red-600 hover:bg-red-50"><FaTrash /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            )}

            {activeTab === 'messages' && (
              messages.length === 0 ? (
                <div className="py-12 text-center">
                  <FaEnvelope className="mx-auto mb-4 text-5xl" style={{ color: '#01757A' }} />
                  <p className="text-sm text-neutral-600">Aucun message reçu</p>
                </div>
              ) : (
                <div className="space-y-3 text-sm">
                  {messages.map(message => {
                    const nbReponses = message.reponses?.length || 0;
                    const dernier = nbReponses > 0 ? message.reponses[nbReponses - 1] : message;
                    return (
                      <div key={message.id_contacter} onClick={() => ouvrirConversation(message)}
                        className={`cursor-pointer rounded-xl border p-4 transition hover:shadow-md ${message.lu ? 'bg-white border-neutral-200' : 'bg-teal-50 border-teal-200'}`}>
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white font-semibold text-sm" style={{ background: '#01757A' }}>
                              {message.acquereur_nom?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-neutral-900">{message.acquereur_nom}</p>
                              <p className="text-xs text-neutral-500">{message.annonce_titre || ' Annonce supprimée'}</p>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1 shrink-0 ml-2">
                            <span className="text-xs text-neutral-400">{formatDate(dernier.date_contact)}</span>
                            {!message.lu && <span className="rounded-full px-2 py-0.5 text-xs font-semibold text-white" style={{ background: '#01757A' }}>Nouveau</span>}
                          </div>
                        </div>
                        <p className="mt-2 truncate text-xs text-neutral-500">
                          {dernier.expediteur === 'annonceur' ? ' Vous : ' : ''}{dernier.message}
                        </p>
                        {nbReponses > 0 && (
                          <p className="mt-1 flex items-center gap-1 text-xs text-neutral-400">
                            <FaReply className="text-teal-500" />
                            {nbReponses} réponse{nbReponses > 1 ? 's' : ''} dans la conversation
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )
            )}

            {activeTab === 'paiements' && (
              paiements.length === 0 ? (
                <div className="py-12 text-center">
                  <FaChartLine className="mx-auto mb-4 text-5xl" style={{ color: '#01757A' }} />
                  <p className="mb-4 text-sm text-neutral-600">Aucun paiement enregistré</p>
                  <Link to="/publier" className="btn-primary inline-flex items-center gap-2"><FaPlus /><span>Publier une annonce</span></Link>
                </div>
              ) : (
                <div className="overflow-x-auto text-sm">
                  <table className="w-full">
                    <thead className="bg-neutral-50">
                      <tr>{['Date', 'Annonce', 'Forfait', 'Montant', 'Référence', 'Statut'].map(h => <th key={h} className="px-4 py-3 text-left font-semibold text-neutral-700">{h}</th>)}</tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {paiements.map(p => (
                        <tr key={p.id_paiement} className="hover:bg-neutral-50">
                          <td className="px-4 py-4 text-xs text-neutral-600">{formatDate(p.date_paiement)}</td>
                          <td className="px-4 py-4 text-neutral-900">{p.annonce_titre || '—'}</td>
                          <td className="px-4 py-4 text-neutral-700">{p.forfait_nom}</td>
                          <td className="px-4 py-4 font-semibold text-neutral-900">{formatPrix(p.montant)}</td>
                          <td className="px-4 py-4 font-mono text-xs text-neutral-600">{p.reference}</td>
                          <td className="px-4 py-4">
                            <span className={`rounded-full px-2.5 py-1 text-xs font-medium text-white ${p.statut === 'paye' ? 'bg-emerald-600' : p.statut === 'en_attente' ? 'bg-amber-500' : 'bg-red-500'}`}>
                              {p.statut}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;