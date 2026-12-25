(() => {
  const cfg = window.SITE_CONFIG;
  if (!cfg) return;

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  const getPath = (obj, path) => path.split('.').reduce((acc, k) => acc && acc[k], obj);

  // Couleurs optionnelles
  if (cfg.couleurs?.primaire) document.documentElement.style.setProperty('--color-primary', cfg.couleurs.primaire);
  if (cfg.couleurs?.accent) {
    document.documentElement.style.setProperty('--color-accent', cfg.couleurs.accent);
    document.documentElement.style.setProperty('--color-accent-dark', cfg.couleurs.accent);
  }

  // Hydration textes simples
  document.querySelectorAll('[data-bind]').forEach((el) => {
    const val = getPath(cfg, el.getAttribute('data-bind'));
    if (val !== undefined && val !== null && val !== '') el.textContent = val;
  });

  // Liens tel:
  document.querySelectorAll('[data-tel-link]').forEach((a) => {
    a.setAttribute('href', `tel:${cfg.contact.telephoneLien}`);
  });

  // Logo / Initiales
  const mark = document.getElementById('brand-mark');
  if (mark) {
    if (cfg.identite.logoUrl) {
      mark.innerHTML = `<img src="${esc(cfg.identite.logoUrl)}" alt="${esc(cfg.identite.nom)}">`;
    } else {
      mark.textContent = cfg.identite.initiales || cfg.identite.nom.slice(0, 2).toUpperCase();
    }
  }

  // Meta dynamiques (secours si non pré-rempli par CLI)
  document.title = `${cfg.identite.nom} — ${cfg.identite.metier} à ${cfg.contact.ville} (${cfg.contact.codePostal})`;
  const heroImg = document.getElementById('hero-image');
  if (heroImg && cfg.hero.image) {
    heroImg.src = cfg.hero.image;
    heroImg.alt = cfg.hero.imageAlt || cfg.identite.nom;
  }

  // Métriques Hero
  const metrics = document.getElementById('hero-metrics');
  if (metrics && Array.isArray(cfg.hero.chiffresCles)) {
    metrics.innerHTML = cfg.hero.chiffresCles.map((m) =>
      `<div><dt>${esc(m.valeur)}</dt><dd>${esc(m.label)}</dd></div>`
    ).join('');
  }

  // Score Google
  const heroRating = document.getElementById('hero-rating');
  const heroCount = document.getElementById('hero-review-count');
  const revScore = document.getElementById('reviews-score');
  const revCount = document.getElementById('reviews-count');
  if (heroRating) heroRating.textContent = cfg.avisGoogle.note;
  if (heroCount) heroCount.textContent = `${cfg.avisGoogle.nombre} avis vérifiés`;
  if (revScore) revScore.textContent = cfg.avisGoogle.note;
  if (revCount) revCount.textContent = `${cfg.avisGoogle.nombre} avis vérifiés sur Google`;

  const revLink = document.getElementById('reviews-google-link');
  const mapsLink = document.getElementById('footer-maps-link');
  if (revLink) revLink.href = cfg.contact.lienAvisGoogle || '#';
  if (mapsLink) mapsLink.href = cfg.contact.lienGoogleMaps || '#';

  // Certifications
  const certList = document.getElementById('cert-list');
  if (certList && Array.isArray(cfg.identite.certifications)) {
    certList.innerHTML = cfg.identite.certifications.map((c) =>
      `<span class="cert-item">${esc(c)}</span>`
    ).join('');
  }

  // Services
  const servicesList = document.getElementById('services-list');
  if (servicesList && Array.isArray(cfg.services.liste)) {
    servicesList.innerHTML = cfg.services.liste.map((s, idx) => `
      <li class="service-row">
        <span class="service-num">${String(idx + 1).padStart(2, '0')}</span>
        <div>
          <div class="service-head">
            <h3>${esc(s.titre)}</h3>
            <span class="service-tag">${esc(s.tag || '')}</span>
          </div>
          <p>${esc(s.description)}</p>
          ${Array.isArray(s.details) && s.details.length ? `<ul class="service-details">${s.details.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
        </div>
      </li>
    `).join('');
  }

  // Engagements
  const engList = document.getElementById('engagements-list');
  if (engList && Array.isArray(cfg.engagements)) {
    engList.innerHTML = cfg.engagements.map((e, i) => `
      <article class="method-card">
        <span class="method-index">Étape 0${i + 1}</span>
        <h3>${esc(e.titre)}</h3>
        <p>${esc(e.texte)}</p>
      </article>
    `).join('');
  }

  // Galerie + Lightbox
  const gallery = document.getElementById('gallery-grid');
  const lightbox = document.getElementById('lightbox-dialog');
  if (gallery && Array.isArray(cfg.realisations.items)) {
    gallery.innerHTML = cfg.realisations.items.map((item, idx) => `
      <figure class="gallery-item">
        <button type="button" class="gallery-item-btn" data-gallery-idx="${idx}" aria-label="Agrandir : ${esc(item.titre)}">
          <div class="gallery-photo">
            <img src="${esc(item.image)}" alt="${esc(item.alt || (item.titre + ' — ' + item.lieu))}" loading="lazy">
          </div>
          <figcaption class="gallery-caption">
            <span class="gallery-meta">${esc(item.categorie)} · ${esc(item.lieu)}</span>
            <h3>${esc(item.titre)}</h3>
            <p>${esc(item.description)}</p>
          </figcaption>
        </button>
      </figure>
    `).join('');

    gallery.querySelectorAll('[data-gallery-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = cfg.realisations.items[Number(btn.dataset.galleryIdx)];
        if (!item || !lightbox) return;
        document.getElementById('lightbox-img').src = item.image;
        document.getElementById('lightbox-img').alt = item.alt || item.titre;
        document.getElementById('lightbox-meta').textContent = `${item.categorie} · ${item.lieu}`;
        document.getElementById('lightbox-title').textContent = item.titre;
        document.getElementById('lightbox-desc').textContent = item.description;
        lightbox.showModal();
      });
    });
  }

  // Avis Google
  const reviewsGrid = document.getElementById('reviews-grid');
  if (reviewsGrid && Array.isArray(cfg.avisGoogle.liste)) {
    reviewsGrid.innerHTML = cfg.avisGoogle.liste.map((a) => `
      <article class="review-card">
        <div>
          <span class="stars" aria-label="${esc(a.note)} sur 5">${'★'.repeat(Math.round(a.note || 5))}</span>
          <blockquote>« ${esc(a.texte)} »</blockquote>
        </div>
        <div class="review-author">
          <strong>${esc(a.auteur)}</strong>
          <span>${esc(a.ville)} · ${esc(a.date)}</span>
        </div>
      </article>
    `).join('');
  }

  // Coordonnées & communes
  const addr = document.getElementById('contact-address');
  if (addr) addr.textContent = `${cfg.contact.adresse}, ${cfg.contact.codePostal} ${cfg.contact.ville}`;
  const mail = document.getElementById('contact-email');
  if (mail) { mail.href = `mailto:${cfg.contact.email}`; mail.textContent = cfg.contact.email; }
  const zones = document.getElementById('zone-list');
  if (zones && Array.isArray(cfg.contact.villesIntervention)) {
    zones.innerHTML = cfg.contact.villesIntervention.map((v) => `<li>${esc(v)}</li>`).join('');
  }

  // Options formulaire
  const select = document.getElementById('f-service');
  if (select && Array.isArray(cfg.formulaire.optionsService)) {
    select.innerHTML = cfg.formulaire.optionsService.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join('');
  }
  const submitBtn = document.getElementById('form-submit');
  if (submitBtn && cfg.formulaire.boutonTexte) submitBtn.textContent = cfg.formulaire.boutonTexte;

  // Année
  const year = document.getElementById('current-year');
  if (year) year.textContent = String(new Date().getFullYear());

  // Menu mobile
  const navToggle = document.getElementById('nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const open = mobileMenu.hidden;
      mobileMenu.hidden = !open;
      navToggle.setAttribute('aria-expanded', String(open));
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.hidden = true;
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Dialogs fermeture
  document.querySelectorAll('.modal-dialog').forEach((dlg) => {
    dlg.querySelectorAll('[data-close-dialog]').forEach((b) => b.addEventListener('click', () => dlg.close()));
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  });

  // Mentions légales
  const openLegal = document.getElementById('open-legal');
  const legalDlg = document.getElementById('legal-dialog');
  const legalBody = document.getElementById('legal-body');
  if (openLegal && legalDlg && legalBody) {
    openLegal.addEventListener('click', () => {
      legalBody.innerHTML = `
        <h3>Éditeur du site</h3>
        <p><strong>${esc(cfg.identite.nom)}</strong> (${esc(cfg.identite.formeJuridique)})<br>
        Dirigeant : ${esc(cfg.identite.dirigeant)}<br>
        SIREN : ${esc(cfg.identite.siren)}<br>
        Adresse : ${esc(cfg.contact.adresse)}, ${esc(cfg.contact.codePostal)} ${esc(cfg.contact.ville)}<br>
        Téléphone : ${esc(cfg.contact.telephoneAffiche)} · E-mail : ${esc(cfg.contact.email)}</p>
        ${cfg.creditsPhotos ? `<h3>Crédits photographiques</h3><p>${esc(cfg.creditsPhotos)}</p>` : ''}
        <h3>Hébergement</h3>
        <p>Cloudflare Pages — Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, États-Unis.</p>
        <h3>Données personnelles</h3>
        <p>Les informations envoyées via le formulaire servent uniquement à répondre à votre demande de devis et ne sont ni vendues ni cédées à des tiers. Vous pouvez demander leur suppression à tout moment par e-mail.</p>
      `;
      legalDlg.showModal();
    });
  }

  // Formulaire démo / production
  const form = document.getElementById('devis-form');
  const errBox = document.getElementById('form-error');
  const okBox = document.getElementById('form-success');
  if (form && errBox && okBox) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      errBox.hidden = true;
      const nom = form.nom.value.trim();
      const tel = form.telephone.value.trim();
      const ville = form.ville.value.trim();
      const message = form.message.value.trim();
      const service = form.service.value;

      if (!nom || !tel || !ville || !message) {
        errBox.textContent = 'Merci de renseigner votre nom, téléphone, commune et un mot sur votre projet.';
        errBox.hidden = false;
        return;
      }

      if (cfg.formulaire.endpoint) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Envoi en cours…';
        try {
          const res = await fetch(cfg.formulaire.endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ nom, telephone: tel, ville, service, message, entreprise: cfg.identite.nom })
          });
          if (!res.ok) throw new Error('Erreur réseau');
        } catch {
          errBox.innerHTML = `L'envoi n'a pas abouti. Appelez-nous directement au <a href="tel:${esc(cfg.contact.telephoneLien)}">${esc(cfg.contact.telephoneAffiche)}</a>.`;
          errBox.hidden = false;
          submitBtn.disabled = false;
          submitBtn.textContent = cfg.formulaire.boutonTexte;
          return;
        }
      }

      form.hidden = true;
      okBox.innerHTML = `
        <h3>Merci ${esc(nom)}, votre demande est bien enregistrée.</h3>
        <p>${cfg.formulaire.endpoint ? 'Nous vous recontactons sous 24 h ouvrées.' : 'Mode démonstration : sur le site final, ce message partira directement dans la boîte mail de l\'artisan.'}</p>
        <a class="btn btn-primary" href="tel:${esc(cfg.contact.telephoneLien)}">Appeler le ${esc(cfg.contact.telephoneAffiche)}</a>
      `;
      okBox.hidden = false;
    });
  }
})();
