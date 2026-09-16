import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Building, Zap, Star } from 'lucide-react';
import { motion } from 'framer-motion';

const Pricing = () => {
  const tiers = [
    {
      name: 'Department License',
      price: '$499',
      period: 'per year',
      description: 'Perfect for a single academic department or small institution.',
      icon: <Zap size={32} color="#94a3b8" />,
      features: [
        'Up to 500 active students',
        'Standard Resource Hub',
        'Basic AI Summaries (50k tokens/mo)',
        'Department-level Admin Dashboard',
        'Email Support'
      ],
      buttonText: 'Start Trial',
      buttonVariant: 'btn-secondary',
      popular: false
    },
    {
      name: 'Campus License',
      price: '$2,499',
      period: 'per year',
      description: 'The complete suite for a single college or university campus.',
      icon: <Star size={32} color="#fbbf24" />,
      features: [
        'Up to 5,000 active students',
        'Unlimited AI Summaries & Quizzes',
        'Custom University Branding',
        'Advanced Analytics & Tracking'
      ],
      buttonText: 'Deploy for Campus',
      buttonVariant: 'btn-primary',
      popular: true
    },
    {
      name: 'Institution Group',
      price: 'Custom',
      period: 'B2B Licensing',
      description: 'Tailored architecture for multi-campus university networks.',
      icon: <Building size={32} color="#60a5fa" />,
      features: [
        'Unlimited active students',
        'Custom SSO Integration (SAML/AD)',
        'Dedicated Cloud Architecture',
        'Dedicated Success Manager',
        'Full Data Sovereignty Guarantees'
      ],
      buttonText: 'Contact Sales',
      buttonVariant: 'btn-secondary',
      popular: false
    }
  ];

  return (
    <div style={{ paddingTop: '6rem', paddingBottom: '6rem', minHeight: '100vh', background: 'var(--bg-main)' }}>
      <div className="container" style={{ maxWidth: '1200px' }}>
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: '900', marginBottom: '1rem', background: 'linear-gradient(135deg, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
          >
            Institutional Deployment Plans
          </motion.h1>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            style={{ fontSize: '1.2rem', color: 'var(--text-muted)', maxWidth: '700px', margin: '0 auto' }}
          >
            Empower your faculty and students with next-generation academic resource sharing. Scalable infrastructure built for institutions of all sizes.
          </motion.p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', alignItems: 'center' }}>
          {tiers.map((tier, index) => (
            <motion.div
              key={tier.name}
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: index * 0.1 }}
              style={{
                background: tier.popular ? 'linear-gradient(180deg, rgba(59, 130, 246, 0.1), rgba(15, 23, 42, 0.8))' : 'var(--bg-glass)',
                border: `1px solid ${tier.popular ? 'var(--primary-color)' : 'var(--glass-border)'}`,
                borderRadius: '24px',
                padding: '2.5rem 2rem',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                height: tier.popular ? '105%' : '100%',
                boxShadow: tier.popular ? '0 20px 40px rgba(59, 130, 246, 0.15)' : 'none',
                zIndex: tier.popular ? 10 : 1
              }}
            >
              {tier.popular && (
                <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translate(-50%, -50%)', background: 'var(--primary-color)', color: '#fff', padding: '0.25rem 1rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  Most Popular
                </div>
              )}

              <div style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                  <div style={{ background: 'rgba(255,255,255,0.05)', padding: '0.75rem', borderRadius: '16px' }}>
                    {tier.icon}
                  </div>
                  <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '800' }}>{tier.name}</h3>
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.5', margin: 0, minHeight: '3em' }}>{tier.description}</p>
              </div>

              <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                <span style={{ fontSize: '3rem', fontWeight: '900', lineHeight: 1 }}>{tier.price}</span>
                <span style={{ color: 'var(--text-muted)', fontWeight: '600' }}>{tier.period}</span>
              </div>

              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2.5rem' }}>
                {tier.features.map((feature, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <CheckCircle2 size={18} color={tier.popular ? 'var(--primary-color)' : '#10b981'} />
                    <span style={{ fontSize: '0.9rem', fontWeight: '500', color: '#e2e8f0' }}>{feature}</span>
                  </div>
                ))}
              </div>

              <Link to={tier.name === 'Institution Group' ? '/support' : '/support'} className={`btn ${tier.buttonVariant}`} style={{ width: '100%', padding: '1rem', fontSize: '1rem', borderRadius: '12px', textAlign: 'center' }}>
                {tier.buttonText}
              </Link>
            </motion.div>
          ))}
        </div>

        <div style={{ marginTop: '5rem', textAlign: 'center', padding: '3rem', background: 'rgba(59, 130, 246, 0.05)', borderRadius: '24px', border: '1px dashed rgba(59, 130, 246, 0.2)' }}>
          <h2 style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '1rem' }}>Need a Technical Evaluation?</h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto 2rem', lineHeight: '1.6' }}>
            Book a meeting with our engineering team to discuss custom deployments, LMS integrations (Canvas, Moodle, Blackboard), and security audits.
          </p>
          <Link to="/support" className="btn btn-primary" style={{ padding: '0.8rem 2rem', fontSize: '1rem' }}>
            Schedule a Demo
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Pricing;
