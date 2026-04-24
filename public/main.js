/* ═══════════════════════════════════════════
   STRESSLESS LEARNER — MAIN JS
   Navbar + Animations + FAQ + Form + Chatbot + WhatsApp
   ═══════════════════════════════════════════ */

// ─── Navbar scroll effect ───
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

// ─── Hamburger menu ───
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
});
navLinks.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
  });
});

// ─── Scroll Animation (AOS-like) ───
const aosElements = document.querySelectorAll('[data-aos]');
const aosObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const delay = parseInt(entry.target.dataset.aosDelay) || 0;
      setTimeout(() => entry.target.classList.add('aos-animate'), delay);
      aosObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
aosElements.forEach(el => aosObserver.observe(el));

// ─── FAQ Accordion ───
function initFaqAccordion() {
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const isOpen = btn.classList.contains('open');
      document.querySelectorAll('.faq-question').forEach(b => {
        b.classList.remove('open');
        b.nextElementSibling.classList.remove('open');
      });
      if (!isOpen) {
        btn.classList.add('open');
        btn.nextElementSibling.classList.add('open');
      }
    });
  });
}
initFaqAccordion();

// ─── Contact Form ───
const contactForm = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');
const submitBtn = document.getElementById('submitBtn');

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    const formData = new FormData(contactForm);
    const data = Object.fromEntries(formData.entries());
    try {
      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await res.json();
      if (result.success) {
        contactForm.style.display = 'none';
        formSuccess.style.display = 'flex';
        const waNumber = document.getElementById('waFloat')?.href.match(/wa\.me\/(\d+)/)?.[1] || '919999999999';
        const waMsg = `Hi! I just submitted an inquiry on your website. Name: ${data.name}, Plan: ${data.plan || 'Not selected'}`;
        setTimeout(() => {
          window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(waMsg)}`, '_blank');
        }, 1500);
      } else {
        alert('Something went wrong. Please try WhatsApp instead.');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Book Free Discovery Call';
      }
    } catch {
      alert('Connection error. Please contact us on WhatsApp.');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Book Free Discovery Call';
    }
  });
}

// ─── Load Dynamic Content ───
async function loadDynamicContent() {
  try {
    const res = await fetch('/api/content');
    if (!res.ok) return;
    const json = await res.json();
    if (!json.success) return;
    const c = json.data;

    // ── Meta ──
    try {
      if (c.meta?.title) document.title = c.meta.title;
    } catch (e) { /* silent */ }

    // ── Logo ──
    try {
      function applyLogo(src, selector) {
        document.querySelectorAll(selector).forEach(el => {
          el.innerHTML = `<img src="${src}" alt="Logo" style="width:100%;height:100%;object-fit:contain;border-radius:inherit;">`;
        });
      }
      function applyFavicon(src) {
        let lnk = document.querySelector('link[rel="icon"], link[rel="shortcut icon"]');
        if (!lnk) { lnk = document.createElement('link'); lnk.rel = 'icon'; document.head.appendChild(lnk); }
        lnk.href = src;
      }
      if (c.meta?.logo_header) applyLogo(c.meta.logo_header, '.nav-brand .brand-icon');
      if (c.meta?.logo_footer) applyLogo(c.meta.logo_footer, '.footer-brand .brand-icon');
      if (c.meta?.favicon)     applyFavicon(c.meta.favicon);
    } catch (e) { /* silent */ }

    // ── WhatsApp links ──
    try {
      const wa = c.meta?.whatsapp;
      if (wa) {
        const waMsg = encodeURIComponent("Hi! I'm interested in the Stressless Learner program for my child.");
        const waUrl = `https://wa.me/${wa}?text=${waMsg}`;
        const waFloat = document.getElementById('waFloat');
        const waFooter = document.getElementById('footerWhatsapp');
        const waContact = document.getElementById('whatsappContactBtn');
        if (waFloat)   waFloat.href   = waUrl;
        if (waFooter)  waFooter.href  = `https://wa.me/${wa}`;
        if (waContact) waContact.href = waUrl;
      }
    } catch (e) { /* silent */ }

    // ── Footer contact details ──
    try {
      if (c.meta?.email) {
        const el = document.getElementById('footerEmail');
        if (el) el.textContent = c.meta.email;
      }
      if (c.meta?.phone) {
        const el = document.getElementById('footerPhone');
        if (el) el.textContent = c.meta.phone;
      }
    } catch (e) { /* silent */ }

    // ── Contact WhatsApp button text ──
    try {
      if (c.contact?.whatsapp_text) {
        const btn = document.getElementById('whatsappContactBtn');
        if (btn) {
          // Update only the text node, preserving SVG/icon children
          const nodes = Array.from(btn.childNodes);
          const textNode = nodes.find(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
          if (textNode) {
            textNode.textContent = ' ' + c.contact.whatsapp_text;
          }
        }
      }
    } catch (e) { /* silent */ }

    // ── Hero ──
    try {
      if (c.hero) {
        const h = c.hero;

        // Badge — keep existing <span class="pulse"> inside, update text node
        if (h.badge) {
          const badge = document.querySelector('.hero-badge');
          if (badge) {
            const textNodes = Array.from(badge.childNodes).filter(n => n.nodeType === Node.TEXT_NODE);
            if (textNodes.length) {
              textNodes[textNodes.length - 1].textContent = ' ' + h.badge;
            } else {
              badge.insertBefore(document.createTextNode(' ' + h.badge), badge.querySelector('.pulse')?.nextSibling || null);
            }
          }
        }

        // Hero heading — has format:
        // <h1 class="hero-heading">
        //   heading_1 <br>
        //   <span class="text-gradient">heading_2</span><br>
        //   heading_3
        // </h1>
        const heading = document.querySelector('.hero-heading');
        if (heading) {
          // Walk child nodes: text nodes and spans
          const childArr = Array.from(heading.childNodes);
          // Identify the text-gradient span (heading_2)
          const gradSpan = heading.querySelector('.text-gradient');

          // Collect text-only child nodes (not <br>, not the span)
          const textNodes = childArr.filter(n =>
            n.nodeType === Node.TEXT_NODE && n.textContent.replace(/\s/g, '') !== ''
          );

          if (h.heading_1 && textNodes[0]) textNodes[0].textContent = h.heading_1 + ' ';
          if (h.heading_2 && gradSpan)     gradSpan.textContent      = h.heading_2;
          if (h.heading_3 && textNodes[1]) textNodes[1].textContent  = ' ' + h.heading_3;
        }

        // Hero subtext
        if (h.subtext) {
          const sub = document.querySelector('.hero-subtext');
          if (sub) sub.innerHTML = h.subtext;
        }

        // CTA primary button (first .btn-primary inside .hero-ctas)
        if (h.cta_primary) {
          const ctaBtn = document.querySelector('.hero-ctas .btn-primary');
          if (ctaBtn) {
            // Preserve inner SVG/icons — update text node only
            const svg = ctaBtn.querySelector('svg');
            const textNode = Array.from(ctaBtn.childNodes).find(
              n => n.nodeType === Node.TEXT_NODE && n.textContent.trim()
            );
            if (textNode) {
              textNode.textContent = h.cta_primary + ' ';
            } else if (!svg) {
              ctaBtn.textContent = h.cta_primary;
            }
          }
        }

        // Hero stats
        if (Array.isArray(h.stats)) {
          const nums  = document.querySelectorAll('.stat-number');
          const lbls  = document.querySelectorAll('.stat-label');
          h.stats.forEach((stat, i) => {
            if (stat.number && nums[i]) nums[i].textContent = stat.number;
            if (stat.label  && lbls[i]) lbls[i].textContent = stat.label;
          });
        }
      }
    } catch (e) { /* silent */ }

    // ── Problems ──
    try {
      if (c.problems) {
        const p = c.problems;
        const section = document.querySelector('.problems-section');
        if (section) {
          if (p.heading) {
            const h = section.querySelector('.section-heading');
            if (h) {
              const gradSpan = h.querySelector('.text-gradient-orange, .text-gradient');
              if (gradSpan) {
                // Update text nodes around the span, preserving the span
                const nodes = Array.from(h.childNodes).filter(
                  n => n.nodeType === Node.TEXT_NODE && n.textContent.trim()
                );
                if (nodes.length) nodes[0].textContent = p.heading;
                else h.firstChild?.before ? h.insertBefore(document.createTextNode(p.heading), gradSpan) : null;
              } else {
                h.textContent = p.heading;
              }
            }
          }
          if (p.subheading) {
            const sub = section.querySelector('.section-sub');
            if (sub) sub.textContent = p.subheading;
          }
          if (Array.isArray(p.items)) {
            const cards = section.querySelectorAll('.problem-card p');
            p.items.forEach((item, i) => {
              if (cards[i]) cards[i].textContent = item;
            });
          }
        }
      }
    } catch (e) { /* silent */ }

    // ── About ──
    try {
      if (c.about) {
        const a = c.about;
        const section = document.querySelector('.about-section');
        if (section) {
          if (a.heading) {
            const h = section.querySelector('.section-heading');
            if (h) {
              const gradSpan = h.querySelector('.text-gradient');
              if (gradSpan) {
                const textBefore = Array.from(h.childNodes).find(
                  n => n.nodeType === Node.TEXT_NODE && n.nodeValue.trim()
                );
                if (textBefore) textBefore.textContent = a.heading + ' ';
              } else {
                h.textContent = a.heading;
              }
            }
          }
          if (a.description) {
            const lead = section.querySelector('.about-lead');
            if (lead) {
              const strong = lead.querySelector('strong');
              if (strong) strong.textContent = a.description;
              else lead.textContent = a.description;
            }
            const body = section.querySelector('.about-body');
            if (body) body.textContent = a.description;
          }
          if (Array.isArray(a.beliefs)) {
            const quotes = section.querySelectorAll('.belief-quote span, .belief-quote');
            a.beliefs.forEach((belief, i) => {
              if (quotes[i]) {
                const inner = quotes[i].querySelector('span') || quotes[i];
                if (inner !== quotes[i]) inner.textContent = belief;
                else quotes[i].textContent = belief;
              }
            });
          }
        }
      }
    } catch (e) { /* silent */ }

    // ── How It Works ──
    try {
      if (c.howItWorks) {
        const hiw = c.howItWorks;
        const section = document.querySelector('.hiw-section');
        if (section) {
          if (hiw.heading) {
            const h = section.querySelector('.section-heading');
            if (h) h.textContent = hiw.heading;
          }
          if (hiw.subheading) {
            const sub = section.querySelector('.section-sub');
            if (sub) sub.textContent = hiw.subheading;
          }
          if (Array.isArray(hiw.steps)) {
            const steps = section.querySelectorAll('.hiw-step');
            hiw.steps.forEach((step, i) => {
              const el = steps[i];
              if (!el) return;
              const title    = el.querySelector('.step-title');
              const subtitle = el.querySelector('.step-subtitle');
              const desc     = el.querySelector('.step-description');
              const noteEl   = el.querySelector('.step-note');
              if (title    && step.title)       title.textContent    = step.title;
              if (subtitle && step.subtitle)    subtitle.textContent = step.subtitle;
              if (desc     && step.description) desc.textContent     = step.description;
              if (noteEl   && step.note) {
                const svg = noteEl.querySelector('svg');
                const tn  = Array.from(noteEl.childNodes).find(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
                if (tn) tn.textContent = ' ' + step.note;
                else if (!svg) noteEl.textContent = step.note;
              }
            });
          }
        }
      }
    } catch (e) { /* silent */ }

    // ── Life Skills ──
    try {
      if (c.skills) {
        const sk = c.skills;
        const section = document.querySelector('.skills-section');
        if (section) {
          if (sk.heading) {
            const h = section.querySelector('.section-heading');
            if (h) {
              const gradSpan = h.querySelector('.text-gradient');
              if (gradSpan) {
                const tn = Array.from(h.childNodes).find(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
                if (tn) tn.textContent = sk.heading + ' ';
              } else { h.textContent = sk.heading; }
            }
          }
          if (sk.subheading) {
            const sub = section.querySelector('.section-sub');
            if (sub) sub.textContent = sk.subheading;
          }
          if (Array.isArray(sk.items)) {
            const cards = section.querySelectorAll('.skill-card');
            sk.items.forEach((item, i) => {
              const card = cards[i];
              if (!card) return;
              const title = card.querySelector('.skill-title');
              const persp = card.querySelectorAll('.perspective-item p');
              if (title && item.title)           title.textContent = item.title;
              if (persp[0] && item.parent_meaning) persp[0].textContent = '"' + item.parent_meaning + '"';
              if (persp[1] && item.child_outcome)  persp[1].textContent = item.child_outcome;
            });
          }
        }
      }
    } catch (e) { /* silent */ }

    // ── 21/90 Principle ──
    try {
      if (c.principle) {
        const p = c.principle;
        const section = document.querySelector('.principle-section');
        if (section) {
          if (p.heading) {
            const h = section.querySelector('.section-heading');
            if (h) {
              const gradSpan = h.querySelector('.text-gradient');
              if (gradSpan) {
                const tn = Array.from(h.childNodes).find(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
                if (tn) tn.textContent = tn.textContent.replace(/\S.*/, p.heading);
              } else { h.textContent = p.heading; }
            }
          }
          if (p.subheading) {
            const sub = section.querySelector('.section-sub');
            if (sub) sub.textContent = p.subheading;
          }
          if (Array.isArray(p.milestones)) {
            const items = section.querySelectorAll('.timeline-item');
            p.milestones.forEach((ms, i) => {
              const el = items[i];
              if (!el) return;
              const daysEl = el.querySelector('.timeline-days');
              const textEl = el.querySelector('.timeline-content p');
              if (daysEl && ms.days) daysEl.textContent = ms.days;
              if (textEl && ms.text) textEl.textContent = ms.text;
            });
          }
          if (p.positioning) {
            const quote = section.querySelector('.principle-quote p');
            if (quote) {
              const strong = quote.querySelector('strong');
              quote.textContent = '"' + p.positioning + '"';
              if (strong) { quote.appendChild(document.createElement('br')); }
            }
          }
        }
      }
    } catch (e) { /* silent */ }

    // ── Pricing ──
    try {
      if (c.pricing) {
        const p = c.pricing;
        const section = document.querySelector('.pricing-section');
        if (section) {
          if (p.heading) {
            const h = section.querySelector('.section-heading');
            if (h) h.textContent = p.heading;
          }
          if (p.subheading) {
            const sub = section.querySelector('.section-sub');
            if (sub) sub.textContent = p.subheading;
          }
          if (p.guarantee) {
            const banner = section.querySelector('.guarantee-banner');
            if (banner) {
              const h3 = banner.querySelector('h3');
              if (h3) h3.textContent = p.guarantee;
            }
          }
          if (Array.isArray(p.plans)) {
            const cards = section.querySelectorAll('.pricing-card');
            p.plans.forEach((plan, i) => {
              const card = cards[i];
              if (!card) return;
              const nameEl  = card.querySelector('.plan-name');
              const priceEl = card.querySelector('.plan-price');
              const totalEl = card.querySelector('.plan-total');
              const chipEl  = card.querySelector('.plan-savings-chip');
              const featEl  = card.querySelector('.plan-features');
              if (nameEl  && plan.name)  nameEl.textContent  = plan.name;
              if (priceEl && plan.price) priceEl.textContent = plan.price;
              if (totalEl && plan.total) totalEl.textContent = plan.total;
              if (chipEl) {
                if (plan.savings) { chipEl.textContent = plan.savings; chipEl.style.display = ''; }
                else chipEl.style.display = 'none';
              }
              if (featEl && Array.isArray(plan.features)) {
                featEl.innerHTML = plan.features.map(f =>
                  `<li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>${f}</li>`
                ).join('');
              }
            });
          }
        }
      }
    } catch (e) { /* silent */ }

    // ── FAQ ──
    try {
      if (c.faq) {
        const f = c.faq;
        const section = document.querySelector('.faq-section');
        if (section) {
          if (f.heading) {
            const h = section.querySelector('.section-heading');
            if (h) {
              const gradSpan = h.querySelector('.text-gradient');
              if (gradSpan) {
                const textNode = Array.from(h.childNodes).find(
                  n => n.nodeType === Node.TEXT_NODE && n.nodeValue.trim()
                );
                if (textNode) textNode.textContent = f.heading + ' ';
              } else {
                h.textContent = f.heading;
              }
            }
          }
          if (Array.isArray(f.items) && f.items.length) {
            const faqList = section.querySelector('.faq-list');
            if (faqList) {
              const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
              faqList.innerHTML = f.items.map(item => `<div class="faq-item">
                <button class="faq-question">${esc(item.q)}
                  <svg class="faq-chevron" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
                </button>
                <div class="faq-answer"><p>${esc(item.a)}</p></div>
              </div>`).join('');
              initFaqAccordion();
            }
          }
        }
      }
    } catch (e) { /* silent */ }

    // ── Contact Section ──
    try {
      if (c.contact) {
        const ct = c.contact;
        const section = document.querySelector('.contact-section');
        if (section) {
          if (ct.heading) {
            const h = section.querySelector('.section-heading');
            if (h) {
              const gradSpan = h.querySelector('.text-gradient');
              if (gradSpan) {
                const textNode = Array.from(h.childNodes).find(
                  n => n.nodeType === Node.TEXT_NODE && n.nodeValue.trim()
                );
                if (textNode) textNode.textContent = ct.heading + ' ';
              } else {
                h.textContent = ct.heading;
              }
            }
          }
          if (ct.form_heading) {
            const card = section.querySelector('.contact-form-card h3');
            if (card) card.textContent = ct.form_heading;
          }
        }
      }
    } catch (e) { /* silent */ }

    // ── Footer ──
    try {
      if (c.footer) {
        const ft = c.footer;
        if (ft.tagline) {
          const tagEl = document.querySelector('.footer-brand p');
          if (tagEl) tagEl.textContent = ft.tagline;
        }
        if (ft.copyright) {
          const copyEl = document.querySelector('.footer-bottom p:first-child');
          if (copyEl) copyEl.textContent = ft.copyright;
        }
      }
    } catch (e) { /* silent */ }

  } catch (e) { /* silent fail — static content remains */ }
}

loadDynamicContent();

// ═══════════════════════════════════════════
//   CHATBOT
// ═══════════════════════════════════════════
const CHATBOT_RESPONSES = [
  {
    keywords: ['hi','hello','hey','namaste','hii','hlo','start','help'],
    text: 'Hello! Welcome to Stressless Learner. I\'m here to help you learn about our Life Skills program for children. What would you like to know?',
    replies: ['What is LSaaS?','Pricing Plans','Age Group','Enroll Now','How It Works']
  },
  {
    keywords: ['what','lsaas','program','stressless','learner','about','is this'],
    text: 'Stressless Learner is India\'s First Life Skills as a Service (LSaaS) program for children aged 6–12.\n\nWe deliver weekly real-life missions that build planning, responsibility, and confidence — 100% screen-free, at home!',
    replies: ['How It Works','Pricing Plans','Enroll Now']
  },
  {
    keywords: ['age','old','year','years','children','child','kid','for','suitable'],
    text: 'The program is designed for children aged 6 to 12 years. This is the most powerful window for building lasting habits and life skills that stay with them forever!',
    replies: ['Pricing Plans','How It Works','Enroll Now']
  },
  {
    keywords: ['price','cost','pricing','fee','charge','plan','monthly','quarterly','annual','how much','rupee','₹','inr'],
    text: 'Our plans:\n\n• Monthly: ₹1,099/month\n• Quarterly: ₹999/month (Save ₹300)\n• Half Year: ₹899/month (Save ₹1,200) — Most Popular\n• Annual: ₹799/month (Save ₹3,600) — Best Value\n\nAll plans include a 14-Day Money-Back Guarantee!',
    replies: ['Enroll Now','Enroll Now','WhatsApp Us']
  },
  {
    keywords: ['guarantee','refund','money back','14 day','14-day'],
    text: 'Yes! We offer a 14-Day Satisfaction Guarantee.\n\nIf you don\'t see visible effort and behaviour change in your child within 14 days, we refund fully — no questions asked!',
    replies: ['Enroll Now','Pricing Plans','WhatsApp Us']
  },
  {
    keywords: ['how','work','works','activity','mission','puzzle','role','task','reflection','structure'],
    text: 'Each weekly mission has 4 powerful steps:\n\n1. PUZZLE — A real-life situation\n2. ROLE — Child becomes Planner/Leader\n3. TASK — Done independently (no spoon-feeding)\n4. REFLECTION — What worked? What to improve?\n\nParents are Neutral Observers — not teachers!',
    replies: ['Pricing Plans','Enroll Now','Enroll Now']
  },
  {
    keywords: ['skill','skills','learn','develop','benefit','what does','teach'],
    text: 'Your child develops 6 core life skills:\n\n1. Goal Setting & Planning\n2. Positive Mindset\n3. Collaboration\n4. Learning Techniques\n5. Time Management\n6. Self-Assessment',
    replies: ['How It Works','Pricing Plans','Enroll Now']
  },
  {
    keywords: ['different','school','tuition','coaching','compare','why choose','unique','better'],
    text: 'Unlike schools & tuition that focus on marks, we focus on BEHAVIOUR.\n\nOur LSaaS model is:\n• Continuous (not a one-time course)\n• Child-driven, not adult-pushed\n• Habit-focused, not grade-focused\n• Treats life skills like a daily utility!',
    replies: ['Pricing Plans','Enroll Now','Enroll Now']
  },
  {
    keywords: ['contact','phone','call','email','reach','speak','talk'],
    text: 'You can reach us via WhatsApp for the fastest response! Click below or fill the contact form on our website.',
    replies: ['WhatsApp Us','Contact Form']
  },
  {
    keywords: ['screen','online','offline','digital','app','device'],
    text: 'Our program is 100% screen-free for children! Mission materials are shared digitally with parents, but all child activities are done offline through real-life tasks at home.',
    replies: ['How It Works','Pricing Plans','Enroll Now']
  },
  {
    keywords: ['parent','role','what parent','parent do','parent\'s'],
    text: 'Parents are Neutral Observers! You don\'t teach, correct, or improve the task.\n\nYou simply notice effort and ask for the reflection. This is what builds child ownership and prevents dependency!',
    replies: ['How It Works','Pricing Plans','Enroll Now']
  },
  {
    keywords: ['school','institution','bulk','class','teacher','principal'],
    text: 'We offer special pricing for schools and institutions:\n\n• Up to 100 students: ₹2,000–₹3,500/student/year\n• 100+ students (bulk): ₹1,500–₹2,000/student/year\n\nContact us for a custom proposal!',
    replies: ['WhatsApp Us','Contact Form']
  },
  {
    keywords: ['enroll','join','register','start','signup','sign up','how to join'],
    text: 'Starting is easy! You can:\n\n1. Fill the form on this page\n2. Chat with us on WhatsApp\n\nWe\'ll schedule a free discovery call and get your child started within 24 hours!',
    replies: ['WhatsApp Us','Contact Form']
  }
];

const FALLBACK = {
  text: 'I\'m not sure I understood that. Would you like to speak with us directly on WhatsApp? Our team will answer all your questions!',
  replies: ['WhatsApp Us','Pricing Plans','How It Works','Enroll Now']
};

const WELCOME = {
  text: 'Hi! I\'m the Stressless Learner Assistant. How can I help you today?',
  replies: ['What is LSaaS?','Pricing Plans','Age Group','Enroll Now','Contact Us']
};

// ─── Chatbot State ───
let chatOpen = false;
const chatbotToggle = document.getElementById('chatbotToggle');
const chatbotPanel = document.getElementById('chatbotPanel');
const chatbotBadge = document.getElementById('chatbotBadge');
const chatbotCloseBtn = document.getElementById('chatbotCloseBtn');
const chatMessages = document.getElementById('chatMessages');
const quickReplies = document.getElementById('quickReplies');
const chatInput = document.getElementById('chatInput');
const chatSend = document.getElementById('chatSend');
let chatStarted = false;
let waNumber = '919999999999';

function openChat() {
  chatOpen = true;
  chatbotPanel.classList.add('open');
  chatbotToggle.querySelector('.chat-icon-open').style.display = 'none';
  chatbotToggle.querySelector('.chat-icon-close').style.display = '';
  chatbotBadge.style.display = 'none';
  if (!chatStarted) {
    chatStarted = true;
    appendBotMsg(WELCOME.text, WELCOME.replies, true);
  }
  setTimeout(() => chatInput.focus(), 350);
}

function closeChat() {
  chatOpen = false;
  chatbotPanel.classList.remove('open');
  chatbotToggle.querySelector('.chat-icon-open').style.display = '';
  chatbotToggle.querySelector('.chat-icon-close').style.display = 'none';
}

chatbotToggle.addEventListener('click', () => { chatOpen ? closeChat() : openChat(); });
chatbotCloseBtn.addEventListener('click', closeChat);

function scrollToBottom() {
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function appendBotMsg(text, replies, withTyping = true) {
  if (withTyping) {
    const typing = document.createElement('div');
    typing.className = 'msg-bot msg-typing';
    typing.innerHTML = '<span></span><span></span><span></span>';
    chatMessages.appendChild(typing);
    scrollToBottom();
    setTimeout(() => {
      typing.remove();
      renderBotMsg(text, replies);
    }, 800);
  } else {
    renderBotMsg(text, replies);
  }
}

function renderBotMsg(text, replies) {
  const div = document.createElement('div');
  div.className = 'msg-bot';
  div.style.whiteSpace = 'pre-line';
  div.textContent = text;
  chatMessages.appendChild(div);
  scrollToBottom();
  renderQuickReplies(replies);
}

function appendUserMsg(text) {
  const div = document.createElement('div');
  div.className = 'msg-user';
  div.textContent = text;
  chatMessages.appendChild(div);
  clearQuickReplies();
  scrollToBottom();
}

function renderQuickReplies(replies) {
  quickReplies.innerHTML = '';
  if (!replies || replies.length === 0) return;
  replies.forEach(r => {
    const btn = document.createElement('button');
    btn.className = 'qr-btn';
    btn.textContent = r;
    btn.addEventListener('click', () => handleUserInput(r));
    quickReplies.appendChild(btn);
  });
}

function clearQuickReplies() {
  quickReplies.innerHTML = '';
}

function handleUserInput(msg) {
  appendUserMsg(msg);
  if (msg === 'WhatsApp Us') {
    setTimeout(() => {
      appendBotMsg('Redirecting you to WhatsApp now! Our team will respond quickly.', [], false);
      setTimeout(() => window.open(`https://wa.me/${waNumber}?text=Hi! I have a question about the Stressless Learner program.`, '_blank'), 600);
    }, 300);
    return;
  }
  if (msg === 'Contact Form') {
    appendBotMsg('Sure! You can fill the contact form at the bottom of this page — we\'ll get back to you within 24 hours.', ['WhatsApp Us','Pricing Plans'], false);
    document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
    return;
  }
  if (msg === 'Enroll Now') {
    appendBotMsg('Ready to enroll? Fill the form below or chat with us on WhatsApp — we\'ll get your child started within 24 hours!', ['WhatsApp Us','Contact Form'], false);
    document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
    return;
  }
  const lower = msg.toLowerCase();
  const match = CHATBOT_RESPONSES.find(r => r.keywords.some(k => lower.includes(k)));
  if (match) {
    appendBotMsg(match.text, match.replies);
  } else {
    appendBotMsg(FALLBACK.text, FALLBACK.replies);
  }
}

chatSend.addEventListener('click', () => {
  const val = chatInput.value.trim();
  if (!val) return;
  chatInput.value = '';
  handleUserInput(val);
});

chatInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    chatSend.click();
  }
});

// Auto-open chatbot after 10 seconds
setTimeout(() => {
  if (!chatOpen) {
    chatbotBadge.style.display = 'flex';
  }
}, 10000);

// Load WA number into chatbot
fetch('/api/content').then(r => r.json()).then(d => {
  if (d.success && d.data.meta?.whatsapp) {
    waNumber = d.data.meta.whatsapp;
  }
}).catch(() => {});

// ─── Mock Phone Step Animation ───
(function () {
  const STEPS_DELAY = [900, 2100, 3500, 4900]; // ms when each step completes
  const LOOP_PAUSE  = 2200;                     // pause at 100% before reset
  let loopTimer;

  function getEls() {
    return {
      steps:    Array.from(document.querySelectorAll('.mock-step')),
      fill:     document.querySelector('.mock-progress-fill'),
      pctLabel: document.querySelector('.mock-progress-label span:last-child')
    };
  }

  function setProgress(el, pct, animate) {
    if (!el) return;
    el.style.transition = animate ? 'width .7s cubic-bezier(.4,0,.2,1)' : 'none';
    el.style.width = pct + '%';
  }

  function resetMock() {
    const { steps, fill, pctLabel } = getEls();
    if (!steps.length) return;
    steps.forEach((s, i) => {
      s.className = 'mock-step' + (i === 0 ? ' active' : ' pending');
      const icon = s.querySelector('.step-icon');
      if (icon) icon.className = 'step-icon ' + (i === 0 ? 'ring-active' : 'ring');
    });
    setProgress(fill, 0, false);
    if (pctLabel) pctLabel.textContent = '0%';
  }

  function completeStep(idx) {
    const { steps, fill, pctLabel } = getEls();
    const step = steps[idx];
    if (!step) return;

    // Mark current done — re-clone icon to retrigger animation
    step.className = 'mock-step done';
    const icon = step.querySelector('.step-icon');
    if (icon) {
      const fresh = icon.cloneNode(false);
      fresh.className = 'step-icon check';
      icon.replaceWith(fresh);
    }

    // Activate next
    const next = steps[idx + 1];
    if (next) {
      next.className = 'mock-step active';
      const ni = next.querySelector('.step-icon');
      if (ni) ni.className = 'step-icon ring-active';
    }

    // Progress
    const pct = Math.round(((idx + 1) / steps.length) * 100);
    setProgress(fill, pct, true);
    if (pctLabel) pctLabel.textContent = pct + '%';
  }

  function runLoop() {
    clearTimeout(loopTimer);
    resetMock();
    STEPS_DELAY.forEach((delay, i) => {
      setTimeout(() => completeStep(i), delay);
    });
    const total = STEPS_DELAY[STEPS_DELAY.length - 1] + 700 + LOOP_PAUSE;
    loopTimer = setTimeout(runLoop, total);
  }

  // Start once hero is in view
  const heroEl = document.querySelector('.mock-phone');
  if (heroEl) {
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) { runLoop(); obs.disconnect(); }
    }, { threshold: 0.3 });
    obs.observe(heroEl);
  }
})();

// Track page visit (once per session)
if (!sessionStorage.getItem('_sl_visited')) {
  sessionStorage.setItem('_sl_visited', '1');
  fetch('/api/analytics/visit', { method: 'POST' }).catch(() => {});
}

// Footer accordion on mobile
document.querySelectorAll('.footer-links h4').forEach(h4 => {
  h4.addEventListener('click', () => {
    if (window.innerWidth > 768) return;
    h4.parentElement.classList.toggle('open');
  });
});

// ═══ PAYMENT POPUP ═══
(function() {
  const overlay = document.getElementById('payOverlay');
  const step0   = document.getElementById('payStep0');
  const step1   = document.getElementById('payStep1');
  const step2   = document.getElementById('payStep2');
  const step3   = document.getElementById('payStep3');
  let selectedPlan = null;

  function showStep(el) {
    [step0, step1, step2, step3].forEach(s => s.style.display = 'none');
    el.style.display = '';
  }

  function openPay() {
    selectedPlan = null;
    document.querySelectorAll('.plan-select-card').forEach(c => c.classList.remove('selected'));
    document.getElementById('planNextBtn').disabled = true;
    showStep(step0);
    overlay.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }

  function closePay() {
    overlay.style.display = 'none';
    document.body.style.overflow = '';
  }

  // Attach to ALL enroll buttons except hero scroll button
  document.querySelectorAll('a[href="#contact"].btn, .btn-enroll-primary, .btn-enroll-outline, .btn-nav-cta').forEach(btn => {
    if (btn.classList.contains('hero-enroll-btn')) return;
    btn.addEventListener('click', e => { e.preventDefault(); openPay(); });
  });

  // Plan card selection
  document.querySelectorAll('.plan-select-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.plan-select-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      selectedPlan = { name: card.dataset.plan, price: card.dataset.price };
      document.getElementById('planNextBtn').disabled = false;
    });
  });

  // Plan → QR
  document.getElementById('planNextBtn').addEventListener('click', () => {
    if (!selectedPlan) return;
    document.getElementById('selectedPlanLabel').textContent = selectedPlan.name + ' — ' + selectedPlan.price;
    document.getElementById('selectedPlanAmount').textContent = selectedPlan.price;
    showStep(step1);
  });

  // Close buttons
  document.getElementById('payClose0').addEventListener('click', closePay);
  document.getElementById('payClose1').addEventListener('click', closePay);
  document.getElementById('payClose2').addEventListener('click', closePay);
  document.getElementById('payDoneBtn').addEventListener('click', closePay);

  // Close on overlay click
  overlay.addEventListener('click', e => { if (e.target === overlay) closePay(); });

  // QR → Transaction ID
  document.getElementById('payNextBtn').addEventListener('click', () => { showStep(step2); });

  // Transaction back → QR
  document.getElementById('payBackBtn').addEventListener('click', () => { showStep(step1); });

  // Verify payment
  document.getElementById('payVerifyBtn').addEventListener('click', () => {
    const txn = document.getElementById('txnInput').value.trim();
    if (!txn || txn.length < 8) {
      document.getElementById('txnInput').style.borderColor = '#e53935';
      document.getElementById('txnInput').placeholder = 'Please enter a valid Transaction ID';
      return;
    }
    document.getElementById('txnDisplay').textContent = txn;
    showStep(step3);
  });
})();
