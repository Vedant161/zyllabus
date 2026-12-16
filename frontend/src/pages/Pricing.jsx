import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight, Building2, GraduationCap, Sparkles, ShieldCheck } from 'lucide-react';
import CategoryTabs from '../components/ui/CategoryTabs';

const INSTITUTION_PLANS = [
  {
    name: 'Department License',
    price: '$499',
    period: 'per year',
    description: 'Ideal for a single academic department or small program.',
    features: [
      'Up to 500 active students',
      'Subject workspaces & resource hub',
      'AI summaries & practice quizzes (50k tokens/mo)',
      'Department moderation & admin dashboard',
      'Email support',
    ],
    cta: 'Start Trial',
    to: '/support',
    featured: false,
  },
  {
    name: 'Campus License',
    price: '$2,499',
    period: 'per year',
    description: 'Complete academic ecosystem for a single college or university campus.',
    features: [
      'Up to 5,000 active students',
      'Unlimited AI summaries, tables & practice quizzes',
      'Custom university branding & white-labeling',
      'The Zyllabus Common Room & Mentorship',
      'Advanced analytics & audit logs',
    ],
    cta: 'Deploy for Campus',
    to: '/support',
    featured: true,
  },
  {
    name: 'Institution Group',
    price: 'Custom',
    period: 'B2B Licensing',
    description: 'Tailored architecture for multi-campus university networks.',
    features: [
      'Unlimited active students & campuses',
      'Custom SSO integration (SAML / Active Directory)',
      'Dedicated cloud & Gotenberg PDF pipeline',
      'Dedicated customer success manager',
      'Full data sovereignty & SLA guarantees',
    ],
    cta: 'Contact Sales',
    to: '/support',
    featured: false,
  },
];

const STUDENT_PLANS = [
  {
    name: 'Student Free',
    price: '$0',
    period: 'forever',
    description: 'Everything you need to organize your semester and collaborate with peers.',
    features: [
      'Access to verified Notes, PYQs & Lab Manuals',
      'Dedicated Subject Workspaces',
      'Personal two-panel Notes editor with autosave',
      'The Zyllabus Common Room & Events',
      'Monthly download credits earned via contributions',
    ],
    cta: 'Get Started Free',
    to: '/register',
    featured: false,
  },
  {
    name: 'Student Pro',
    price: '$5',
    period: 'per month',
    description: 'Built for intensive exam prep with unlimited downloads and AI study tools.',
    features: [
      'Unlimited resource downloads without credit limits',
      'Unlimited AI Study Tutor chat & practice quizzes',
      'Step-by-step Assignment solutions & Audio Lectures',
      'Priority mentorship matching',
      'Ad-free, distraction-free study workspace',
    ],
    cta: 'Upgrade to Pro',
    to: '/register',
    featured: true,
  },
];

const Pricing = () => {
  const [audience, setAudience] = useState('institutions');
  const plans = audience === 'institutions' ? INSTITUTION_PLANS : STUDENT_PLANS;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--text-primary)' }}>
      {/* Top Header */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          backgroundColor: 'var(--surface)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            padding: '0.85rem 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', textDecoration: 'none' }}>
            <img src="/zyllabus_logo_transparent.png" alt="Zyllabus" style={{ width: 32, height: 32, objectFit: 'contain' }} />
            <div>
              <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-primary)', lineHeight: 1.1 }}>
                Zyllabus
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                Learn Smarter. Go Further.
              </div>
            </div>
          </Link>

          <nav className="zy-hide-sm" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
            <Link to="/" style={{ textDecoration: 'none' }}>Home</Link>
            <Link to="/documentation" style={{ textDecoration: 'none' }}>Documentation</Link>
            <Link to="/support" style={{ textDecoration: 'none' }}>Support</Link>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Link to="/login" className="zy-btn zy-btn-secondary zy-btn-sm">Log In</Link>
            <Link to="/register" className="zy-btn zy-btn-primary zy-btn-sm">
              Get Started <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1140, margin: '0 auto', padding: '4rem 1.5rem 5rem' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', maxWidth: 680, margin: '0 auto 2.25rem' }}>
          <span className="zy-badge zy-badge-blue" style={{ marginBottom: '0.85rem' }}>
            <Sparkles size={13} /> Transparent Pricing
          </span>
          <h1 style={{ fontSize: 'clamp(2rem, 4.5vw, 3rem)', fontWeight: 800, marginBottom: '0.75rem' }}>
            Plans built for students and campuses
          </h1>
          <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Start free as an individual student or deploy Zyllabus across your entire college department or university.
          </p>

          <div style={{ display: 'inline-flex', backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '0.35rem' }}>
            <CategoryTabs
              tabs={[
                { id: 'institutions', label: 'For Institutions', icon: Building2 },
                { id: 'students', label: 'For Students', icon: GraduationCap },
              ]}
              activeTab={audience}
              onChange={setAudience}
            />
          </div>
        </div>

        {/* Pricing Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: audience === 'students' ? 'repeat(auto-fit, minmax(300px, 420px))' : 'repeat(auto-fit, minmax(290px, 1fr))',
            justifyContent: 'center',
            gap: '1.5rem',
            alignItems: 'stretch',
          }}
        >
          {plans.map((plan) => (
            <div
              key={plan.name}
              className="zy-card"
              style={{
                padding: '2rem 1.75rem',
                display: 'flex',
                flexDirection: 'column',
                borderColor: plan.featured ? 'var(--primary)' : 'var(--border)',
                boxShadow: plan.featured ? 'var(--shadow-md)' : 'var(--shadow-xs)',
                position: 'relative',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.25rem' }}>{plan.name}</h2>
                {plan.featured && <span className="zy-badge zy-badge-blue">Most Popular</span>}
              </div>

              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '1.5rem', minHeight: '2.7em' }}>
                {plan.description}
              </p>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.45rem', marginBottom: '1.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>
                  {plan.price}
                </span>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  {plan.period}
                </span>
              </div>

              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem', flex: 1 }}>
                {plan.features.map((feat) => (
                  <li key={feat} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    <CheckCircle2 size={17} color={plan.featured ? 'var(--primary)' : 'var(--success)'} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <Link
                to={plan.to}
                className={`zy-btn ${plan.featured ? 'zy-btn-primary' : 'zy-btn-secondary'}`}
                style={{ width: '100%' }}
              >
                {plan.cta} <ArrowRight size={15} />
              </Link>
            </div>
          ))}
        </div>

        {/* Technical Evaluation Banner */}
        <div
          className="zy-card"
          style={{
            marginTop: '3.5rem',
            padding: '2.25rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1.5rem',
            backgroundColor: 'var(--bg-secondary)',
            borderColor: 'transparent',
          }}
        >
          <div style={{ maxWidth: 640 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.4rem' }}>
              <ShieldCheck size={15} /> CUSTOM DEPLOYMENTS
            </div>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '0.35rem' }}>Need a technical evaluation or campus pilot?</h3>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Talk with our team about LMS integrations, custom institution branding, SAML SSO, and dedicated onboarding.
            </p>
          </div>
          <Link to="/support" className="zy-btn zy-btn-primary">
            Schedule a Demo <ArrowRight size={15} />
          </Link>
        </div>
      </main>
    </div>
  );
};

export default Pricing;
