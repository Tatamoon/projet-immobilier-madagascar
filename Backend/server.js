const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const schedule = require('node-schedule');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const dbConfig = {
  host: 'localhost', user: 'root', password: '',
  database: 'immobilier_madagascar',
  waitForConnections: true, connectionLimit: 10, queueLimit: 0
};

const pool = mysql.createPool(dbConfig);
pool.getConnection()
  .then(c => { console.log('✅ Connexion MySQL réussie !'); c.release(); })
  .catch(e => console.error('❌ Erreur MySQL:', e.message));

app.get('/', (req, res) => res.json({ message: '🏠 API Immobilier Madagascar', version: '4.0.0' }));

// ==================== ANNONCES ====================
app.get('/api/annonces', async (req, res) => {
  try {
    const { statut, type_bien, ville } = req.query;
    let query = `
      SELECT a.*, an.nom AS annonceur_nom, an.email AS annonceur_email,
        an.telephone AS annonceur_telephone, an.type_annonceur, f.nom AS forfait_nom,
        (SELECT p.url_photo FROM photo p WHERE p.id_annonce = a.id_annonce AND p.est_principale = TRUE LIMIT 1) AS photo_principale,
        COUNT(DISTINCT p2.id_photo) AS nb_photos
      FROM annonce a
      LEFT JOIN annonceur an ON a.id_annonceur = an.id_annonceur
      LEFT JOIN forfaits f ON a.id_forfait = f.id_forfait
      LEFT JOIN photo p2 ON a.id_annonce = p2.id_annonce
      WHERE a.active = TRUE AND a.validee = TRUE`;
    const params = [];
    if (statut) { query += ' AND a.statut = ?'; params.push(statut); }
    if (type_bien) { query += ' AND a.type_bien = ?'; params.push(type_bien); }
    if (ville) { query += ' AND a.ville LIKE ?'; params.push(`%${ville}%`); }
    query += ' GROUP BY a.id_annonce ORDER BY a.en_avant DESC, a.date_publication DESC';
    const [annonces] = await pool.query(query, params);
    res.json({ success: true, count: annonces.length, data: annonces });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/annonces/:id', async (req, res) => {
  try {
    const [annonces] = await pool.query(`
      SELECT a.*, an.nom AS annonceur_nom, an.email AS annonceur_email,
        an.telephone AS annonceur_telephone, an.type_annonceur, f.nom AS forfait_nom
      FROM annonce a
      LEFT JOIN annonceur an ON a.id_annonceur = an.id_annonceur
      LEFT JOIN forfaits f ON a.id_forfait = f.id_forfait
      WHERE a.id_annonce = ? AND a.active = TRUE`, [req.params.id]);
    if (annonces.length === 0) return res.status(404).json({ success: false, message: 'Annonce non trouvée' });
    const annonce = annonces[0];
    const [photos] = await pool.query('SELECT * FROM photo WHERE id_annonce = ? ORDER BY ordre', [req.params.id]);
    const [contacts] = await pool.query('SELECT COUNT(*) AS nb_contacts FROM contacter WHERE id_annonce = ?', [req.params.id]);
    res.json({ success: true, data: { ...annonce, photos, nb_contacts: contacts[0].nb_contacts } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/annonces/recherche', async (req, res) => {
  try {
    const { statut, type_bien, region, ville, quartier, prix_min, prix_max,
            surface_min, surface_max, nombre_pieces_min, parking, piscine, meuble } = req.body;
    let query = `
      SELECT a.*, an.nom AS annonceur_nom, an.type_annonceur, f.nom AS forfait_nom,
        (SELECT p.url_photo FROM photo p WHERE p.id_annonce = a.id_annonce AND p.est_principale = TRUE LIMIT 1) AS photo_principale
      FROM annonce a
      LEFT JOIN annonceur an ON a.id_annonceur = an.id_annonceur
      LEFT JOIN forfaits f ON a.id_forfait = f.id_forfait
      WHERE a.active = TRUE AND a.validee = TRUE`;
    const params = [];
    if (statut && statut !== 'tous') { query += ' AND a.statut = ?'; params.push(statut); }
    if (type_bien && type_bien !== 'tous') { query += ' AND a.type_bien = ?'; params.push(type_bien); }
    if (region) { query += ' AND a.region LIKE ?'; params.push(`%${region}%`); }
    if (ville) { query += ' AND a.ville LIKE ?'; params.push(`%${ville}%`); }
    if (quartier) { query += ' AND a.quartier LIKE ?'; params.push(`%${quartier}%`); }
    if (prix_min) { query += ' AND a.prix >= ?'; params.push(prix_min); }
    if (prix_max) { query += ' AND a.prix <= ?'; params.push(prix_max); }
    if (surface_min) { query += ' AND a.surface >= ?'; params.push(surface_min); }
    if (surface_max) { query += ' AND a.surface <= ?'; params.push(surface_max); }
    if (nombre_pieces_min) { query += ' AND a.nombre_pieces >= ?'; params.push(nombre_pieces_min); }
    if (parking === true) query += ' AND a.parking = TRUE';
    if (piscine === true) query += ' AND a.piscine = TRUE';
    if (meuble === true) query += ' AND a.meuble = TRUE';
    query += ' ORDER BY a.en_avant DESC, a.date_publication DESC';
    const [resultats] = await pool.query(query, params);
    res.json({ success: true, count: resultats.length, data: resultats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/annonces', async (req, res) => {
  try {
    const { titre, description, statut, type_bien, localisation, region, ville,
            quartier, prix, surface, nombre_pieces, parking, piscine, etage,
            meuble, id_annonceur, photos, id_forfait } = req.body;
    if (!titre || !description || !statut || !type_bien || !prix || !id_annonceur)
      return res.status(400).json({ success: false, message: 'Champs obligatoires manquants' });
    let forfait = null, forfait_id_final = 1;
    if (id_forfait) {
      const [f] = await pool.query('SELECT * FROM forfaits WHERE id_forfait = ?', [id_forfait]);
      forfait = f.length > 0 ? f[0] : (await pool.query('SELECT * FROM forfaits WHERE id_forfait = 1'))[0][0];
      forfait_id_final = forfait.id_forfait;
    } else {
      const [subs] = await pool.query(`
        SELECT f.* FROM paiements p JOIN forfaits f ON p.id_forfait = f.id_forfait
        WHERE p.id_annonceur = ? AND p.statut = 'paye'
        AND DATE_ADD(DATE(p.date_paiement), INTERVAL f.duree_jours DAY) > NOW()
        ORDER BY p.date_paiement DESC LIMIT 1`, [id_annonceur]);
      if (subs.length === 0) {
        forfait = (await pool.query('SELECT * FROM forfaits WHERE id_forfait = 1'))[0][0];
        forfait_id_final = 1;
      } else { forfait = subs[0]; forfait_id_final = forfait.id_forfait; }
    }
    if (!id_forfait || id_forfait === 1) {
      const [cnt] = await pool.query(`
        SELECT COUNT(*) as total FROM annonce WHERE id_annonceur = ?
        AND MONTH(date_publication) = MONTH(NOW()) AND YEAR(date_publication) = YEAR(NOW())
        AND active = 1 AND (id_forfait = 1 OR id_forfait IS NULL)`, [id_annonceur]);
      if (cnt[0].total >= forfait.quota_annonces)
        return res.status(403).json({ success: false, message: '❌ Quota atteint !', code: 'QUOTA_REACHED' });
    }
    const [result] = await pool.query(`
      INSERT INTO annonce (titre, description, statut, type_bien, localisation, region, ville,
        quartier, prix, surface, nombre_pieces, parking, piscine, etage, meuble, id_annonceur,
        id_forfait, validee, active) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,FALSE,TRUE)`,
      [titre, description, statut, type_bien, localisation, region, ville, quartier,
       prix, surface, nombre_pieces||0, parking||false, piscine||false, etage||null,
       meuble||false, id_annonceur, forfait_id_final]);
    const annonceId = result.insertId;
    if (photos && photos.length > 0) {
      const pv = photos.map((p, i) => [p.url, i+1, i===0, annonceId]);
      await pool.query('INSERT INTO photo (url_photo, ordre, est_principale, id_annonce) VALUES ?', [pv]);
    }
    res.status(201).json({ success: true, message: 'Annonce créée (en attente de validation)',
      data: { id_annonce: annonceId, forfait_utilise: forfait.nom, forfait_id: forfait_id_final } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/annonces/:id', async (req, res) => {
  try {
    const { titre, description, prix, surface, parking, piscine, meuble } = req.body;
    const [r] = await pool.query(
      'UPDATE annonce SET titre=?,description=?,prix=?,surface=?,parking=?,piscine=?,meuble=? WHERE id_annonce=?',
      [titre, description, prix, surface, parking, piscine, meuble, req.params.id]);
    if (r.affectedRows === 0) return res.status(404).json({ success: false, message: 'Annonce non trouvée' });
    res.json({ success: true, message: 'Annonce mise à jour' });
  } catch (error) { res.status(500).json({ success: false, error: error.message }); }
});

app.delete('/api/annonces/:id', async (req, res) => {
  try {
    const [r] = await pool.query('UPDATE annonce SET active = FALSE WHERE id_annonce = ?', [req.params.id]);
    if (r.affectedRows === 0) return res.status(404).json({ success: false, message: 'Annonce non trouvée' });
    res.json({ success: true, message: 'Annonce supprimée' });
  } catch (error) { res.status(500).json({ success: false, error: error.message }); }
});

// ==================== AUTHENTIFICATION ====================
app.post('/api/auth/annonceur/login', async (req, res) => {
  try {
    const { identifiant, mot_de_passe } = req.body;
    if (!identifiant || !mot_de_passe)
      return res.status(400).json({ success: false, message: 'Email/Téléphone et mot de passe requis' });
    const [annonceurs] = await pool.query(
      'SELECT * FROM annonceur WHERE (email=? OR telephone=?) AND mot_de_passe=? AND actif=TRUE',
      [identifiant, identifiant, mot_de_passe]);
    if (annonceurs.length === 0)
      return res.status(401).json({ success: false, message: 'Identifiants incorrects' });
    const annonceur = annonceurs[0];
    delete annonceur.mot_de_passe;
    res.json({ success: true, message: 'Connexion réussie',
      data: { utilisateur: annonceur, role: 'annonceur', token: 'token-annonceur-' + annonceur.id_annonceur } });
  } catch (error) { res.status(500).json({ success: false, error: error.message }); }
});

app.post('/api/auth/annonceur/register', async (req, res) => {
  try {
    const { nom, email, telephone, type_annonceur, mot_de_passe } = req.body;
    if (!nom || !email || !telephone || !type_annonceur || !mot_de_passe)
      return res.status(400).json({ success: false, message: 'Tous les champs sont obligatoires' });
    const [existing] = await pool.query('SELECT id_annonceur FROM annonceur WHERE email=?', [email]);
    if (existing.length > 0) return res.status(400).json({ success: false, message: 'Email déjà utilisé' });
    const [result] = await pool.query(
      'INSERT INTO annonceur (nom,email,telephone,type_annonceur,mot_de_passe) VALUES (?,?,?,?,?)',
      [nom, email, telephone, type_annonceur, mot_de_passe]);
    res.status(201).json({ success: true, message: 'Inscription réussie',
      data: { utilisateur: { id_annonceur: result.insertId, nom, email, telephone, type_annonceur },
              role: 'annonceur', token: 'token-annonceur-' + result.insertId } });
  } catch (error) { res.status(500).json({ success: false, error: error.message }); }
});

app.post('/api/auth/acquereur/register', async (req, res) => {
  try {
    const { nom, email, telephone } = req.body;
    if (!nom || !email || !telephone)
      return res.status(400).json({ success: false, message: 'Tous les champs sont obligatoires' });
    const [existing] = await pool.query('SELECT id_acquereur FROM acquereur WHERE email=?', [email]);
    if (existing.length > 0) return res.status(400).json({ success: false, message: 'Email déjà utilisé' });
    const [result] = await pool.query(
      'INSERT INTO acquereur (nom,email,telephone) VALUES (?,?,?)', [nom, email, telephone]);
    res.status(201).json({ success: true, message: 'Inscription réussie',
      data: { utilisateur: { id_acquereur: result.insertId, nom, email, telephone }, role: 'acquereur' } });
  } catch (error) { res.status(500).json({ success: false, error: error.message }); }
});

// ==================== CONTACT & MESSAGERIE ====================

// ✅ Envoyer un message — ouvert à tous les visiteurs sans compte
app.post('/api/contact', async (req, res) => {
  try {
    const { nom, email, telephone, message, id_annonce } = req.body;

    if (!nom || !email || !message || !id_annonce)
      return res.status(400).json({ success: false, message: 'Nom, email, message et annonce sont obligatoires' });

    // Vérifier si l'acquéreur existe déjà
    let id_acquereur;
    const [existing] = await pool.query(
      'SELECT id_acquereur FROM acquereur WHERE email = ?', [email]
    );

    if (existing.length > 0) {
      // Acquéreur déjà existant → récupérer son ID
      id_acquereur = existing[0].id_acquereur;
    } else {
      // Nouvel acquéreur → INSERT automatique
      const [result] = await pool.query(
        'INSERT INTO acquereur (nom, email, telephone) VALUES (?, ?, ?)',
        [nom, email, telephone || null]
      );
      id_acquereur = result.insertId;
    }

    // Insérer le message dans contacter
    const [msg] = await pool.query(
      'INSERT INTO contacter (message, id_acquereur, id_annonce, expediteur) VALUES (?, ?, ?, "acquereur")',
      [message, id_acquereur, id_annonce]
    );

    res.status(201).json({
      success: true,
      message: 'Message envoyé avec succès',
      data: { id_contacter: msg.insertId }
    });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Répondre à un message (annonceur → acquéreur)
app.post('/api/contact/:id/repondre', async (req, res) => {
  try {
    const { message, id_annonceur } = req.body;
    const id_parent = req.params.id;
    if (!message || !id_annonceur)
      return res.status(400).json({ success: false, message: 'Champs obligatoires manquants' });
    const [parents] = await pool.query('SELECT * FROM contacter WHERE id_contacter=?', [id_parent]);
    if (parents.length === 0) return res.status(404).json({ success: false, message: 'Message non trouvé' });
    const parent = parents[0];
    const id_racine = parent.id_parent || parent.id_contacter;
    const [result] = await pool.query(
      'INSERT INTO contacter (message, id_acquereur, id_annonce, id_parent, expediteur) VALUES (?,?,?,?,"annonceur")',
      [message, parent.id_acquereur, parent.id_annonce, id_racine]);
    await pool.query('UPDATE contacter SET lu=TRUE WHERE id_contacter=?', [id_parent]);
    res.status(201).json({ success: true, message: 'Réponse envoyée', data: { id_contacter: result.insertId } });
  } catch (error) { res.status(500).json({ success: false, error: error.message }); }
});

// Récupérer les messages d'un annonceur avec leur fil de discussion
app.get('/api/annonceur/:id/messages', async (req, res) => {
  try {
    const [messages] = await pool.query(`
      SELECT c.*, acq.nom AS acquereur_nom, acq.email AS acquereur_email,
             acq.telephone AS acquereur_telephone, a.titre AS annonce_titre
      FROM contacter c
      JOIN acquereur acq ON c.id_acquereur = acq.id_acquereur
      LEFT JOIN annonce a ON c.id_annonce = a.id_annonce
      WHERE (a.id_annonceur = ? OR (a.id_annonce IS NULL AND c.id_parent IS NULL))
        AND c.id_parent IS NULL
      ORDER BY c.date_contact DESC
    `, [req.params.id]);
    for (let msg of messages) {
      const [reponses] = await pool.query(`
        SELECT c.*, acq.nom AS acquereur_nom, acq.email AS acquereur_email,
               acq.telephone AS acquereur_telephone
        FROM contacter c
        LEFT JOIN acquereur acq ON c.id_acquereur = acq.id_acquereur
        WHERE c.id_parent = ?
        ORDER BY c.date_contact ASC
      `, [msg.id_contacter]);
      msg.reponses = reponses;
    }
    res.json({ success: true, count: messages.length, data: messages });
  } catch (error) { res.status(500).json({ success: false, error: error.message }); }
});

// Marquer un message comme lu
app.put('/api/contact/:id/lu', async (req, res) => {
  try {
    await pool.query('UPDATE contacter SET lu=TRUE WHERE id_contacter=?', [req.params.id]);
    res.json({ success: true, message: 'Message marqué comme lu' });
  } catch (error) { res.status(500).json({ success: false, error: error.message }); }
});

// ==================== BLOG ====================
app.get('/api/blog', async (req, res) => {
  try {
    const [articles] = await pool.query(
      'SELECT * FROM blog WHERE active = TRUE ORDER BY date_publication DESC'
    );
    res.json({ success: true, count: articles.length, data: articles });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/blog/:id', async (req, res) => {
  try {
    const [articles] = await pool.query(
      'SELECT * FROM blog WHERE id_blog = ? AND active = TRUE', [req.params.id]
    );
    if (articles.length === 0)
      return res.status(404).json({ success: false, message: 'Article non trouvé' });
    res.json({ success: true, data: articles[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== STATISTIQUES ADMIN ====================
app.get('/api/admin/stats', async (req, res) => {
  try {
    const [a] = await pool.query('SELECT COUNT(*) as total FROM annonce WHERE active=TRUE');
    const [an] = await pool.query('SELECT COUNT(*) as total FROM annonceur WHERE actif=TRUE');
    const [aq] = await pool.query('SELECT COUNT(*) as total FROM acquereur WHERE actif=TRUE');
    const [v] = await pool.query('SELECT COUNT(*) as total FROM annonce WHERE statut="à vendre" AND active=TRUE');
    const [l] = await pool.query('SELECT COUNT(*) as total FROM annonce WHERE statut="à louer" AND active=TRUE');
    const [t] = await pool.query('SELECT type_bien, COUNT(*) as count FROM annonce WHERE active=TRUE GROUP BY type_bien');
    const types = {}; t.forEach(r => { types[r.type_bien] = r.count; });
    res.json({ success: true, data: { totalAnnonces: a[0].total, totalAnnonceurs: an[0].total,
      totalAcquereurs: aq[0].total, annoncesVente: v[0].total, annoncesLocation: l[0].total, typesRepartition: types } });
  } catch (error) { res.status(500).json({ success: false, error: error.message }); }
});

// ==================== FORFAITS ET PAIEMENTS ====================
app.get('/api/forfaits', async (req, res) => {
  try {
    const [forfaits] = await pool.query('SELECT * FROM forfaits ORDER BY prix');
    res.json({ success: true, data: forfaits });
  } catch (error) { res.status(500).json({ success: false, error: error.message }); }
});

app.post('/api/paiements/simuler', async (req, res) => {
  try {
    const { id_annonceur, id_forfait, id_annonce, montant } = req.body;
    const reference = `SIM-${Date.now()}`;
    const [forfaits] = await pool.query('SELECT * FROM forfaits WHERE id_forfait=?', [id_forfait]);
    if (forfaits.length === 0) return res.status(404).json({ success: false, message: 'Forfait non trouvé' });
    await pool.query(
      "INSERT INTO paiements (id_annonceur,id_forfait,id_annonce,montant,reference,statut,date_paiement) VALUES (?,?,?,?,?,'en_attente',NOW())",
      [id_annonceur, id_forfait, id_annonce, montant, reference]);
    res.json({ success: true, message: '⏳ Paiement en attente de validation admin',
      data: { reference, montant, forfait_nom: forfaits[0].nom, statut: 'en_attente' } });
  } catch (error) { res.status(500).json({ success: false, error: error.message }); }
});

app.get('/api/admin/paiements/en-attente', async (req, res) => {
  try {
    const [paiements] = await pool.query(`
      SELECT p.*, f.nom as forfait_nom, f.duree_jours, a.titre as annonce_titre,
             ann.nom as annonceur_nom, ann.email as annonceur_email
      FROM paiements p JOIN forfaits f ON p.id_forfait=f.id_forfait
      JOIN annonce a ON p.id_annonce=a.id_annonce
      JOIN annonceur ann ON p.id_annonceur=ann.id_annonceur
      WHERE p.statut='en_attente' ORDER BY p.date_paiement ASC`);
    res.json({ success: true, count: paiements.length, data: paiements });
  } catch (error) { res.status(500).json({ success: false, error: error.message }); }
});

app.get('/api/admin/paiements', async (req, res) => {
  try {
    const [paiements] = await pool.query(`
      SELECT p.*, f.nom as forfait_nom, a.titre as annonce_titre, ann.nom as annonceur_nom
      FROM paiements p JOIN forfaits f ON p.id_forfait=f.id_forfait
      LEFT JOIN annonce a ON p.id_annonce=a.id_annonce
      JOIN annonceur ann ON p.id_annonceur=ann.id_annonceur
      ORDER BY p.date_paiement DESC`);
    res.json({ success: true, count: paiements.length, data: paiements });
  } catch (error) { res.status(500).json({ success: false, error: error.message }); }
});

app.post('/api/admin/paiements/:id_paiement/valider', async (req, res) => {
  try {
    const [paiements] = await pool.query('SELECT * FROM paiements WHERE id_paiement=?', [req.params.id_paiement]);
    if (paiements.length === 0) return res.status(404).json({ success: false, message: 'Paiement non trouvé' });
    const p = paiements[0];
    const [forfaits] = await pool.query('SELECT * FROM forfaits WHERE id_forfait=?', [p.id_forfait]);
    const f = forfaits[0];
    const dateFin = new Date(Date.now() + f.duree_jours * 86400000).toISOString().split('T')[0];
    await pool.query('UPDATE paiements SET statut="paye" WHERE id_paiement=?', [req.params.id_paiement]);
    await pool.query('UPDATE annonce SET id_forfait=?,date_expiration=?,en_avant=? WHERE id_annonce=?',
      [p.id_forfait, dateFin, p.id_forfait === 3, p.id_annonce]);
    res.json({ success: true, message: '✅ Paiement validé !', data: { forfait: f.nom, date_expiration: dateFin } });
  } catch (error) { res.status(500).json({ success: false, error: error.message }); }
});

app.post('/api/admin/paiements/:id_paiement/rejeter', async (req, res) => {
  try {
    await pool.query('UPDATE paiements SET statut="rejete" WHERE id_paiement=?', [req.params.id_paiement]);
    res.json({ success: true, message: '❌ Paiement rejeté' });
  } catch (error) { res.status(500).json({ success: false, error: error.message }); }
});

app.get('/api/annonceur/:id/paiements', async (req, res) => {
  try {
    const [paiements] = await pool.query(`
      SELECT p.*, f.nom as forfait_nom, a.titre as annonce_titre
      FROM paiements p JOIN forfaits f ON p.id_forfait=f.id_forfait
      LEFT JOIN annonce a ON p.id_annonce=a.id_annonce
      WHERE p.id_annonceur=? ORDER BY p.date_paiement DESC`, [req.params.id]);
    res.json({ success: true, count: paiements.length, data: paiements });
  } catch (error) { res.status(500).json({ success: false, error: error.message }); }
});

// ==================== ADMIN ANNONCES ====================
app.get('/api/admin/annonces', async (req, res) => {
  try {
    const [annonces] = await pool.query(`
      SELECT a.*, ann.nom as annonceur_nom, ann.email as annonceur_email,
        ann.type_annonceur, ann.telephone, f.nom as forfait_nom,
        (SELECT p.url_photo FROM photo p WHERE p.id_annonce=a.id_annonce AND p.est_principale=TRUE LIMIT 1) AS photo_principale
      FROM annonce a JOIN annonceur ann ON a.id_annonceur=ann.id_annonceur
      LEFT JOIN forfaits f ON a.id_forfait=f.id_forfait
      WHERE a.active=TRUE ORDER BY a.date_publication DESC`);
    res.json({ success: true, count: annonces.length, data: annonces });
  } catch (error) { res.status(500).json({ success: false, error: error.message }); }
});

app.post('/api/admin/annonces/:id/valider', async (req, res) => {
  try {
    await pool.query('UPDATE annonce SET validee=TRUE WHERE id_annonce=?', [req.params.id]);
    res.json({ success: true, message: '✅ Annonce validée' });
  } catch (error) { res.status(500).json({ success: false, error: error.message }); }
});

app.post('/api/admin/annonces/:id/rejeter', async (req, res) => {
  try {
    await pool.query('UPDATE annonce SET validee=FALSE, active=FALSE WHERE id_annonce=?', [req.params.id]);
    res.json({ success: true, message: '❌ Annonce rejetée' });
  } catch (error) { res.status(500).json({ success: false, error: error.message }); }
});

app.delete('/api/admin/annonces/:id/supprimer', async (req, res) => {
  try {
    await pool.query('DELETE FROM photo WHERE id_annonce=?', [req.params.id]);
    await pool.query('DELETE FROM annonce WHERE id_annonce=?', [req.params.id]);
    res.json({ success: true, message: '🗑️ Annonce supprimée définitivement' });
  } catch (error) { res.status(500).json({ success: false, error: error.message }); }
});

// ==================== CRONJOB ====================
schedule.scheduleJob('0 0 * * *', async () => {
  try {
    const [expired] = await pool.query(`
      SELECT id_annonce FROM annonce
      WHERE date_expiration IS NOT NULL AND date_expiration < NOW() AND en_avant=1`);
    if (expired.length > 0) {
      await pool.query('UPDATE annonce SET en_avant=0 WHERE date_expiration IS NOT NULL AND date_expiration < NOW() AND en_avant=1');
      console.log(`✅ [CRONJOB] ${expired.length} annonce(s) dégradée(s)`);
    }
  } catch (error) { console.error('❌ [CRONJOB]', error.message); }
});

// ==================== ERREURS ====================
app.use((req, res) => res.status(404).json({ success: false, message: 'Route non trouvée' }));
app.use((err, req, res, next) => res.status(500).json({ success: false, error: err.message }));

// ==================== DÉMARRAGE ====================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 Serveur démarré sur http://localhost:${PORT}`);
  console.log('📊 Version: 4.0.0 — Messagerie fil de discussion\n');
});