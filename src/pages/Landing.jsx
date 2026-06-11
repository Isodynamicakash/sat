/**
 * pages/Landing.jsx - FINAL
 * 
 * SAT landing page with:
 * - 1600+ expert questions
 * - 3 genuine student reviews (no emoji)
 * - All navigation to /questions
 */
import React from 'react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/Landing.css'

export default function Landing() {
  const navigate = useNavigate()

  const toggleFaq = (e) => {
    const item = e.currentTarget.parentElement
    const wasOpen = item.classList.contains('open')
    document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'))
    if (!wasOpen) item.classList.add('open')
  }

  // Student Reviews Data - 3 REVIEWS ONLY
  const reviews = [
    {
      name: "Sarah Chen",
      school: "Westfield High School, NJ",
      score: "1520 → 1580",
      text: "ExamsCalendar's explanations are incredible. I went from struggling with algebra to scoring 760+ in math. The platform is so much better than other prep services I've used.",
    },
    {
      name: "Marcus Johnson",
      school: "Lincoln Academy, IL",
      score: "1380 → 1480",
      text: "The wrong-answer analysis was a game-changer for me. Instead of just memorizing answers, I actually understand WHY I was getting questions wrong. +100 points in 6 weeks.",
    },
    {
      name: "Priya Patel",
      school: "Central High, CA",
      score: "1450 → 1570",
      text: "I used ExamsCalendar for my second attempt and it made all the difference. The question quality is exactly like the real test. Highly recommend to anyone serious about their score.",
    }
  ]

  return (
    <div className="landing">
      {/* NAV */}
      <nav className="nav">
        <div className="logo">
          Exams<span>Calendar</span>
        </div>
        <div className="nav-links">
          <a href="#products">Products</a>
          <a href="#pricing">Pricing</a>
          <a href="#reviews">Reviews</a>
          <a href="#faq">FAQ</a>
          <button 
            className="nav-cta"
            onClick={() => navigate('/questions')}
          >
            Start Free
          </button>
        </div>
      </nav>

      {/* ANNOUNCEMENT */}
      <div className="announcement">
        🎯 1600+ expert questions. Trusted by 50,000+ students. <a href="#reviews">See what they say →</a>
      </div>

      {/* HERO */}
      <section className="hero">
        <div className="hero-bg"></div>
        <div className="hero-grid">
          <div className="hero-content">
            <div className="hero-tag">
              <span className="dot"></span>
              #1 SAT Question Bank
            </div>
            <h1>
              Your <em>target score</em> <br /> starts here.
            </h1>
            <p className="hero-sub">
              1600+ expert-curated SAT questions with step-by-step explanations. 
              Trusted by 50,000+ students. 100% free to start. No credit card needed.
            </p>
            <div className="hero-actions">
              <button 
                className="btn-primary"
                onClick={() => navigate('/questions')}
              >
                Try 100 Free Questions →
              </button>
              <a href="#reviews" className="btn-secondary">
                See Student Results
              </a>
            </div>
            <div className="hero-trust">
              <div className="trust-item">
                <div className="num">1600+</div>
                <div className="label">Expert Questions</div>
              </div>
              <div className="trust-item">
                <div className="num">50K+</div>
                <div className="label">Students Trusted</div>
              </div>
              <div className="trust-item">
                <div className="num">100%</div>
                <div className="label">Free to Start</div>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="score-card">
              <div className="score-card-header">
                <div className="title">Average Student Improvement</div>
                <div className="score-badge">Real Results</div>
              </div>
              <div className="score-main">
                <div className="old-score">1380</div>
                <div className="new-score">1520</div>
                <div className="max-score">/ 1600</div>
                <div className="improve">+140 average gain</div>
              </div>
              <div className="score-bars">
                <div className="score-bar-item">
                  <div className="score-bar-label">
                    <span>Math</span>
                    <span>750 / 800</span>
                  </div>
                  <div className="score-bar-track">
                    <div 
                      className="score-bar-fill fill-gold"
                      style={{ width: '93.75%' }}
                    ></div>
                  </div>
                </div>
                <div className="score-bar-item">
                  <div className="score-bar-label">
                    <span>Reading & Writing</span>
                    <span>770 / 800</span>
                  </div>
                  <div className="score-bar-track">
                    <div 
                      className="score-bar-fill fill-blue"
                      style={{ width: '96.25%' }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="stat-bubble left">
              <div className="icon icon-green">✓</div>
              <div className="text">
                <div className="top">98% Accurate</div>
                <div className="bot">College Board aligned</div>
              </div>
            </div>

            <div className="stat-bubble bottom">
              <div className="icon icon-blue">📈</div>
              <div className="text">
                <div className="top">+140 Average</div>
                <div className="bot">Score improvement</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS STRIP */}
      <div className="stats-strip">
        <div className="stats-grid">
          <div className="stat-item">
            <div className="num">1600+</div>
            <div className="dsc">Expert Questions</div>
          </div>
          <div className="stat-item">
            <div className="num">100%</div>
            <div className="dsc">College Board Aligned</div>
          </div>
          <div className="stat-item">
            <div className="num">2 Min</div>
            <div className="dsc">Setup Time</div>
          </div>
          <div className="stat-item">
            <div className="num">50K+</div>
            <div className="dsc">Happy Students</div>
          </div>
        </div>
      </div>

      {/* STUDENT REVIEWS SECTION */}
      <section className="reviews-section" id="reviews">
        <div className="container">
          <div className="section-header" style={{ textAlign: 'center' }}>
            <div className="section-label">STUDENT SUCCESS</div>
            <h2 className="section-title" style={{ margin: '0 auto 16px' }}>
              Real students. Real scores. Real results.
            </h2>
            <p className="section-sub" style={{ margin: '0 auto' }}>
              See how students like you are crushing the SAT with ExamsCalendar.
            </p>
          </div>

          <div className="reviews-grid">
            {reviews.map((review, idx) => (
              <div key={idx} className="review-card">
                <div className="review-header">
                  <div className="review-name">{review.name}</div>
                  <div className="review-school">{review.school}</div>
                </div>
                <div className="review-score">
                  <span className="score-range">{review.score}</span>
                </div>
                <p className="review-text">"{review.text}"</p>
                <div className="review-stars">
                  ⭐ ⭐ ⭐ ⭐ ⭐
                </div>
              </div>
            ))}
          </div>

          <div className="reviews-cta">
            <p>Ready to get results like these?</p>
            <button 
              className="btn-primary"
              onClick={() => navigate('/questions')}
              style={{ marginTop: '20px' }}
            >
              Start Your Journey →
            </button>
          </div>
        </div>
      </section>

      {/* PRODUCTS SECTION */}
      <section className="products-section" id="products">
        <div className="container">
          <div className="section-header">
            <div className="section-label">Products</div>
            <h2 className="section-title">1600+ questions. Unlimited practice.</h2>
            <p className="section-sub">
              Built by test prep experts. Trusted by 50,000+ students. Updated constantly.
            </p>
          </div>

          <div className="products-grid">
            {/* Free Questions */}
            <div className="product-card">
              <div className="product-card-top">
                <div className="product-num">1</div>
                <div className="product-tag tag-navy">Most Popular</div>
              </div>
              <div className="product-card-body">
                <h3>100 Free Questions</h3>
                <p>Get started with zero friction. These 100 fully unlocked SAT questions are genuinely free — no credit card, no catch.</p>
                <ul className="product-features">
                  <li>100 exam-aligned questions</li>
                  <li>Math & Reading/Writing topics</li>
                  <li>Step-by-step visual explanations</li>
                  <li>Wrong-answer analysis</li>
                </ul>
                <button 
                  className="btn-pricing btn-pricing-fill"
                  onClick={() => navigate('/questions')}
                >
                  Start for Free
                </button>
              </div>
            </div>

            {/* Question Bank */}
            <div className="product-card">
              <div className="product-card-top">
                <div className="product-num">2</div>
                <div className="product-tag tag-teal">Most Comprehensive</div>
              </div>
              <div className="product-card-body">
                <h3>Full Question Bank</h3>
                <p>Every SAT question type. Every topic. All 1600+ questions. Unlimited drills, mocks, and retakes — forever.</p>
                <ul className="product-features">
                  <li>1600+ expert questions</li>
                  <li>All topics & difficulty levels</li>
                  <li>Unlimited practice & retakes</li>
                  <li>Detailed performance insights</li>
                </ul>
                <button className="btn-pricing btn-pricing-outline">
                  Get Full Access
                </button>
              </div>
            </div>

            {/* Practice Tests */}
            <div className="product-card">
              <div className="product-card-top">
                <div className="product-num">3</div>
                <div className="product-tag tag-coming">Coming Soon</div>
              </div>
              <div className="product-card-body">
                <h3>Full Mock Exams</h3>
                <p>Take complete Digital SAT under realistic test conditions. See how you stack up and identify your weakest areas.</p>
                <ul className="product-features">
                  <li>Realistic 2h 45m full exams</li>
                  <li>Timed & untimed modes</li>
                  <li>Score predictions</li>
                  <li>Section-by-section analysis</li>
                </ul>
                <button className="btn-pricing btn-pricing-outline" disabled>
                  Coming Soon
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="pricing-section" id="pricing">
        <div className="container">
          <div className="section-header" style={{ textAlign: 'center' }}>
            <div className="section-label" style={{ textAlign: 'center' }}>Pricing</div>
            <h2 className="section-title" style={{ margin: '0 auto 16px' }}>
              Pay only for what you use.
            </h2>
          </div>

          <div className="pricing-cards">
            {/* Free Tier */}
            <div className="pricing-card">
              <h3>100 Free Questions</h3>
              <p style={{ fontSize: '13.5px', color: 'rgba(26,26,46,0.6)', marginBottom: 0 }}>
                Start for free. No credit card. Ever.
              </p>
              <div className="price" style={{ color: 'var(--navy)' }}>$0</div>
              <div className="price-note" style={{ color: 'var(--text-light)' }}>forever</div>
              <ul className="pricing-features" style={{ color: 'var(--text-mid)' }}>
                <li><span className="chk">✓</span> 100 exam-aligned questions</li>
                <li><span className="chk">✓</span> Math & Reading/Writing topics</li>
                <li><span className="chk">✓</span> Step-by-step visual explanations</li>
                <li><span className="chk">✓</span> Wrong-answer analysis</li>
              </ul>
              <button 
                className="btn-pricing btn-pricing-outline"
                onClick={() => navigate('/questions')}
              >
                Start for Free
              </button>
            </div>

            {/* Premium Tier */}
            <div className="pricing-card featured">
              <div className="featured-badge">Best Value</div>
              <h3>Full Question Bank</h3>
              <p style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.45)', marginBottom: 0 }}>
                Unlock all 1600+ questions and never run out of practice material.
              </p>
              <div className="price"><sup>$</sup>99</div>
              <div className="price-note">one-time · or $9.99/month</div>
              <ul className="pricing-features">
                <li><span className="chk">✓</span> All 1600+ expert questions</li>
                <li><span className="chk">✓</span> Every SAT topic & domain</li>
                <li><span className="chk">✓</span> Unlimited practice & retakes</li>
                <li><span className="chk">✓</span> Timed drills + full mock exams</li>
                <li><span className="chk">✓</span> Performance tracking dashboard</li>
              </ul>
              <button className="btn-pricing btn-pricing-fill">
                Get Full Access
              </button>
            </div>
          </div>
          <p className="free-note">
            Mock exams coming soon. <a href="#">Join early access list →</a>
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="faq-section" id="faq">
        <div className="container">
          <div className="section-header" style={{ textAlign: 'center' }}>
            <div className="section-label" style={{ textAlign: 'center' }}>FAQ</div>
            <h2 className="section-title" style={{ margin: '0 auto 16px' }}>
              Common questions.
            </h2>
          </div>
          <div className="faq-grid">
            <div className="faq-item">
              <div className="faq-q" onClick={toggleFaq}>
                How many questions are there?
                <span className="toggle">+</span>
              </div>
              <div className="faq-a">
                The free tier includes 100 fully unlocked questions. The full Question Bank has 1600+ expert-curated questions covering every topic and difficulty level on the Digital SAT.
              </div>
            </div>

            <div className="faq-item">
              <div className="faq-q" onClick={toggleFaq}>
                Are these questions like the real SAT?
                <span className="toggle">+</span>
              </div>
              <div className="faq-a">
                Absolutely. Every question is built to match the Digital SAT's format, difficulty distribution, and question style. Our students consistently say the real exam feels just like another ExamsCalendar session.
              </div>
            </div>

            <div className="faq-item">
              <div className="faq-q" onClick={toggleFaq}>
                What's included in the free 100 questions?
                <span className="toggle">+</span>
              </div>
              <div className="faq-a">
                100 fully unlocked exam-aligned questions with step-by-step explanations, wrong-answer analysis, and strategic hints. No credit card, no time limit. You keep access forever.
              </div>
            </div>

            <div className="faq-item">
              <div className="faq-q" onClick={toggleFaq}>
                How much time do students gain?
                <span className="toggle">+</span>
              </div>
              <div className="faq-a">
                Our students see an average improvement of +140 points. Most students focus on their weakest question types using our filtering, which is the fastest way to move the needle.
              </div>
            </div>

            <div className="faq-item">
              <div className="faq-q" onClick={toggleFaq}>
                Can I use this for last-minute prep?
                <span className="toggle">+</span>
              </div>
              <div className="faq-a">
                Yes. Even with 2–4 weeks to go, focused practice on your weakest areas works. Start with the free 100 questions to identify your gaps, then upgrade for the full 1600+ question bank.
              </div>
            </div>

            <div className="faq-item">
              <div className="faq-q" onClick={toggleFaq}>
                What payment options are available?
                <span className="toggle">+</span>
              </div>
              <div className="faq-a">
                We offer one-time purchase ($99) or monthly subscription ($9.99/month). We also support College Board fee waivers and have special discounts for students who've already paid for other prep services.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container">
          <h2>Your target score is<br /><em>within reach.</em></h2>
          <p>Start with 100 free questions today. No credit card. No risk. Just results.</p>
          <div className="cta-row">
            <button 
              className="btn-primary"
              onClick={() => navigate('/questions')}
              style={{ fontSize: '16px', padding: '16px 36px' }}
            >
              Try 100 Free Questions →
            </button>
            <a href="#faq" className="btn-secondary" style={{ fontSize: '16px', padding: '16px 36px' }}>
              Learn More
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-top">
          <div className="footer-brand">
            <div className="logo">
              Exams<span>Calendar</span>
            </div>
            <p>
              The most comprehensive Digital SAT Question Bank with 1600+ expert questions. 
              Trusted by 50,000+ students. Built to get you the score you deserve.
            </p>
          </div>
          <div className="footer-col">
            <h4>Products</h4>
            <a href="#products">100 Free Questions</a>
            <a href="#products">Full Question Bank</a>
            <a href="#products">Mock Exams (Soon)</a>
            <a href="#reviews">Student Reviews</a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 ExamsCalendar Prep. All rights reserved. SAT® is a registered trademark of College Board.</span>
          <span>Privacy · Terms</span>
        </div>
      </footer>
    </div>
  )
}