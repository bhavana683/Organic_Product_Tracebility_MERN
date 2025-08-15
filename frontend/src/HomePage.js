/*import React, { useState } from 'react';
import { 
  FaLeaf, 
  FaSearch, 
  FaImage, 
  FaBarcode, 
  FaChartPie, 
  FaUser, 
  FaArrowRight, 
  FaGoogle,
  FaTimes,
  FaEnvelope,
  FaLock
} from 'react-icons/fa';
import { useGoogleLogin } from '@react-oauth/google';
import './HomePage.css';
import { useNavigate } from "react-router-dom";

const HomePage = () => {
  const navigate=useNavigate(); 
  const [showLogin, setShowLogin] = useState(false);
  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  });
  const [activeTab, setActiveTab] = useState('google');
  const [activeFeature, setActiveFeature] = useState(0);

  const features = [
    {
      icon: <FaSearch className="feature-icon" />,
      title: "Text Search",
      description: "Search for organic products using product names or descriptions"
    },
    {
      icon: <FaImage className="feature-icon" />,
      title: "Image Search",
      description: "Upload product images to verify authenticity using visual recognition"
    },
    {
      icon: <FaBarcode className="feature-icon" />,
      title: "Barcode Scan",
      description: "Scan product barcodes for instant organic certification checks"
    },
    {
      icon: <FaChartPie className="feature-icon" />,
      title: "Verification Reports",
      description: "Get detailed organic verification reports with confidence percentages"
    }
  ];

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEmailLogin = (e) => {
    e.preventDefault();
    console.log("Email login attempt with:", loginData);
    // Add your authentication logic here
  };

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: tokenResponse => {
      console.log("Google login successful:", tokenResponse);
      navigate("/search")

      // Here you would typically send the token to your backend for verification
      // and then handle the user session
      // Example: authenticateWithBackend(tokenResponse.access_token);
    },
    onError: errorResponse => {
      console.error("Google login error:", errorResponse);
      // Handle errors appropriately
    }
  });

  return (
    <div className="home-container">
     
      <header className="hero-section">
        <div className="hero-content">
          <div className="logo-container">
            <FaLeaf className="logo-icon" />
            <span className="logo-text">OrganicVerify</span>
          </div>
          <h1>Verify Organic Products with Confidence</h1>
          <p className="hero-subtitle">
            Our advanced certification system helps you identify authentic organic products 
            using multiple verification methods
          </p>
          <div className="cta-buttons">
            <button 
              className="primary-btn"
              onClick={() => window.location.href = '/search'}
            >
              Start Verifying <FaArrowRight />
            </button>
            <button 
              className="secondary-btn"
              onClick={() => setShowLogin(true)}
            >
              <FaUser /> Login
            </button>
          </div>
        </div>
        <div className="hero-image">
          <div className="image-placeholder">
            <div className="product-card demo-card-1">
              <div className="organic-badge">Organic</div>
            </div>
            <div className="product-card demo-card-2">
              <div className="not-organic-badge">Not Organic</div>
            </div>
          </div>
        </div>
      </header>

      
      {showLogin && (
        <div className="login-modal">
          <div className="modal-content">
            <button className="close-btn" onClick={() => setShowLogin(false)}>
              <FaTimes />
            </button>
            
            <div className="login-header">
              <h2>Welcome Back</h2>
              <p>Choose your preferred login method</p>
            </div>

            <div className="login-tabs">
              <button 
                className={`tab-btn ${activeTab === 'google' ? 'active' : ''}`}
                onClick={() => setActiveTab('google')}
              >
                <FaGoogle /> Google
              </button>
              <button 
                className={`tab-btn ${activeTab === 'email' ? 'active' : ''}`}
                onClick={() => setActiveTab('email')}
              >
                <FaEnvelope /> Email
              </button>
            </div>

            {activeTab === 'google' ? (
              <div className="google-login-content">
                <button 
                  className="google-login-btn"
                  onClick={handleGoogleLogin}
                >
                  <FaGoogle /> Continue with Google
                </button>
                <div className="divider">
                  <span>or</span>
                </div>
                <button 
                  className="switch-login-btn"
                  onClick={() => setActiveTab('email')}
                >
                  Use email instead
                </button>
              </div>
            ) : (
              <form className="email-login-form" onSubmit={handleEmailLogin}>
                <div className="input-group">
                  <FaEnvelope className="input-icon" />
                  <input
                    type="email"
                    name="email"
                    placeholder="Email address"
                    value={loginData.email}
                    onChange={handleLoginChange}
                    required
                  />
                </div>
                <div className="input-group">
                  <FaLock className="input-icon" />
                  <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={loginData.password}
                    onChange={handleLoginChange}
                    required
                  />
                </div>
                <button type="submit" className="login-btn">
                  Login
                </button>
                <div className="form-footer">
                  <a href="/forgot-password">Forgot password?</a>
                  <a href="/register">Create account</a>
                </div>
                <div className="divider">
                  <span>or</span>
                </div>
                <button 
                  className="google-login-btn secondary"
                  onClick={() => {
                    setActiveTab('google');
                    handleGoogleLogin();
                  }}
                >
                  <FaGoogle /> Continue with Google
                </button>
              </form>
            )}
          </div>
        </div>
      )}

    
      //{/* Features Section 
      <section className="features-section">
        
      </section>

      
      <section className="demo-section">
        
      </section>

      
      <section className="testimonials-section">
        
      </section>

      
      <section className="final-cta">
        
      </section>

      
      <footer className="main-footer">
       
      </footer>
    </div>
  );
};

export default HomePage;*/
import React, { useState } from 'react';
import { 
  FaLeaf, 
  FaSearch, 
  FaImage, 
  FaBarcode, 
  FaChartPie, 
  FaUser, 
  FaArrowRight, 
  FaGoogle,
  FaTimes
} from 'react-icons/fa';
import { useGoogleLogin } from '@react-oauth/google';
import './HomePage.css';
import { useNavigate } from "react-router-dom";

const HomePage = () => {
  const navigate = useNavigate(); 
  const [showLogin, setShowLogin] = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);

  const features = [
    {
      icon: <FaSearch className="feature-icon" />,
      title: "Text Search",
      description: "Search for organic products using product names or descriptions"
    },
    {
      icon: <FaImage className="feature-icon" />,
      title: "Image Search",
      description: "Upload product images to verify authenticity using visual recognition"
    },
    {
      icon: <FaBarcode className="feature-icon" />,
      title: "Barcode Scan",
      description: "Scan product barcodes for instant organic certification checks"
    },
    {
      icon: <FaChartPie className="feature-icon" />,
      title: "Verification Reports",
      description: "Get detailed organic verification reports with confidence percentages"
    }
  ];

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: tokenResponse => {
      console.log("Google login successful:", tokenResponse);
      navigate("/search");
      // Here you would typically send the token to your backend for verification
      // and then handle the user session
      // Example: authenticateWithBackend(tokenResponse.access_token);
    },
    onError: errorResponse => {
      console.error("Google login error:", errorResponse);
      // Handle errors appropriately
    }
  });

  return (
    <div className="home-container">
      {/* Hero Section */}
      <header className="hero-section">
        <div className="hero-content">
          <div className="logo-container">
            <FaLeaf className="logo-icon" />
            <span className="logo-text">OrganicVerify</span>
          </div>
          <h1>Verify Organic Products with Confidence</h1>
          <p className="hero-subtitle">
            Our advanced certification system helps you identify authentic organic products 
            using multiple verification methods
          </p>
          <div className="cta-buttons">
            <button 
              className="primary-btn"
              onClick={() => window.location.href = '/search'}
            >
              Start Verifying <FaArrowRight />
            </button>
            <button 
              className="secondary-btn"
              onClick={() => setShowLogin(true)}
            >
              <FaUser /> Login
            </button>
          </div>
        </div>
        <div className="hero-image">
          <div className="image-placeholder">
            <div className="product-card demo-card-1">
              <div className="organic-badge">Organic</div>
            </div>
            <div className="product-card demo-card-2">
              <div className="not-organic-badge">Not Organic</div>
            </div>
          </div>
        </div>
      </header>

      {/* Login Modal - Simplified to only Google Login */}
      {showLogin && (
        <div className="login-modal">
          <div className="modal-content">
            <button className="close-btn" onClick={() => setShowLogin(false)}>
              <FaTimes />
            </button>
            
            <div className="login-header">
              <h2>Welcome Back</h2>
              <p>Login with your Google account</p>
            </div>

            <div className="google-login-content">
              <button 
                className="google-login-btn"
                onClick={handleGoogleLogin}
              >
                <FaGoogle /> Continue with Google
              </button>
              <p className="login-disclaimer">
                By continuing, you agree to our Terms of Service and Privacy Policy
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Features Section */}
      <section className="features-section">
        <h2 className="section-title">Verification Features</h2>
        <div className="features-grid">
          {features.map((feature, index) => (
            <div 
              key={index}
              className={`feature-card ${activeFeature === index ? 'active' : ''}`}
              onMouseEnter={() => setActiveFeature(index)}
            >
              <div className="feature-icon-container">
                {feature.icon}
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Demo Section */}
      <section className="demo-section">
        <h2 className="section-title">How It Works</h2>
        <div className="demo-steps">
          <div className="demo-step">
            <div className="step-number">1</div>
            <h3>Upload or Search</h3>
            <p>Upload a product image or search by text to begin verification</p>
          </div>
          <div className="demo-step">
            <div className="step-number">2</div>
            <h3>AI Analysis</h3>
            <p>Our system analyzes the product against organic certification databases</p>
          </div>
          <div className="demo-step">
            <div className="step-number">3</div>
            <h3>Get Results</h3>
            <p>Receive a detailed report on the product's organic authenticity</p>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="testimonials-section">
        <h2 className="section-title">Trusted By Consumers</h2>
        <div className="testimonials-grid">
          <div className="testimonial-card">
            <div className="testimonial-content">
              "OrganicVerify helped me identify fake organic products I was about to purchase. Saved me money and ensured I got truly organic items!"
            </div>
            <div className="testimonial-author">
              <div className="author-avatar"></div>
              <div className="author-info">
                <h4>Sarah K.</h4>
                <p>Health Conscious Shopper</p>
              </div>
            </div>
          </div>
          <div className="testimonial-card">
            <div className="testimonial-content">
              "As a nutritionist, I recommend this app to all my clients. The barcode scanning feature makes verification so easy!"
            </div>
            <div className="testimonial-author">
              <div className="author-avatar"></div>
              <div className="author-info">
                <h4>Dr. Michael T.</h4>
                <p>Certified Nutritionist</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="final-cta">
        <h2>Ready to Shop with Confidence?</h2>
        <button 
          className="primary-btn large"
          onClick={handleGoogleLogin}
        >
          <FaGoogle /> Sign Up with Google
        </button>
      </section>

      {/* Footer */}
      <footer className="main-footer">
        <div className="footer-content">
          <div className="footer-logo">
            <FaLeaf className="logo-icon" />
            <span className="logo-text">OrganicVerify</span>
          </div>
          <div className="footer-links">
            <a href="/about">About Us</a>
            <a href="/privacy">Privacy Policy</a>
            <a href="/terms">Terms of Service</a>
            <a href="/contact">Contact</a>
          </div>
          <div className="footer-copyright">
            © {new Date().getFullYear()} OrganicVerify. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
