import React, { useState, useEffect } from 'react';
import '../styles/Home.css';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Homepage = () => {
  const [news, setNews] = useState([]);
  const [newsLoading, setNewsLoading] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/news');
        setNews(response.data);
      } catch (error) {
        console.error('Error fetching news:', error);
      } finally {
        setNewsLoading(false);
      }
    };
    fetchNews();
  }, []);

  const timeAgo = (dateStr) => {
    const now = new Date();
    const date = new Date(dateStr);
    const diff = Math.floor((now - date) / 60000);
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    return `${Math.floor(diff / 1440)}d ago`;
  };

  return (
    <div>
      <div className="hero-section">
        <div className="overlay"></div>
        <nav className="navbar">
          <div className="logo">
            <img src="" alt="" />
            BizFlow
          </div>
          <ul className="nav-links">
            <li>
              <a href="#features">Features</a>
            </li>
            <li>
              <a href="#news">News</a>
            </li>
            <li>
              <a href="#about">About</a>
            </li>
          </ul>
          <Link to="./login">
            <button className="btn-signup">Log out</button>
          </Link>
        </nav>

        <div className="hero-content">
          <h1>Streamline Your Business</h1>
          <p>
            Manage your operations and finances effortlessly with BizFlow, the
            ultimate business platform for local entrepreneurs.
          </p>
          <Link to="./dashboard">
            <div className="cta-button">
              Dashboard
            </div>
          </Link>
        </div>
      </div>

      {/* Live Business News */}
      <section id="news" className="news-section">
        <div className="news-header">
          <div className="news-header-left">
            <span className="news-live-dot"></span>
            <h2>Live Business Headlines</h2>
          </div>
          <span className="news-powered">Powered by Google News</span>
        </div>

        {newsLoading ? (
          <div className="news-loading">
            <div className="news-skeleton"></div>
            <div className="news-skeleton"></div>
            <div className="news-skeleton"></div>
            <div className="news-skeleton"></div>
          </div>
        ) : news.length > 0 ? (
          <>
            {/* Scrolling Ticker */}
            <div className="news-ticker-wrapper">
              <div className="news-ticker">
                {news.map((item, idx) => (
                  <a
                    key={idx}
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="news-ticker-item"
                  >
                    <span className="news-ticker-source">{item.source}</span>
                    {item.title}
                  </a>
                ))}
              </div>
            </div>

            {/* News Cards Grid */}
            <div className="news-grid">
              {news.slice(0, 8).map((item, idx) => (
                <a
                  key={idx}
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="news-card"
                  style={{ animationDelay: `${idx * 0.06}s` }}
                >
                  <div className="news-card-header">
                    <span className="news-card-source">{item.source}</span>
                    <span className="news-card-time">{timeAgo(item.pubDate)}</span>
                  </div>
                  <h3 className="news-card-title">{item.title}</h3>
                  <div className="news-card-footer">
                    <span className="news-card-read">Read more →</span>
                  </div>
                </a>
              ))}
            </div>
          </>
        ) : (
          <p className="news-empty">Unable to load news at this time.</p>
        )}
      </section>

      <section id="features" className="features-section">
        <h2>Our Key Features</h2>
        <div className="features-container">
          <div className="feature-box">
            <i className="fas fa-chart-line"></i>
            <h3>Expense Tracking</h3>
            <p>
              Monitor your spending and generate insights for better financial
              control.
            </p>
          </div>
          <div className="feature-box">
            <i className="fas fa-boxes"></i>
            <h3>SKU Management</h3>
            <p>Efficiently track your inventory and manage products with ease.</p>
          </div>
          <div className="feature-box">
            <i className="fas fa-bell"></i>
            <h3>Inventory Alerts</h3>
            <p>
              Get real-time alerts when your inventory is low and needs
              restocking.
            </p>
          </div>
          <div className="feature-box">
            <i className="fas fa-wallet"></i>
            <h3>Payment Integration</h3>
            <p>
              Streamline revenue collection with integrated payment gateways.
            </p>
          </div>
        </div>
      </section>

      <section id="about" className="about-section">
        <h2>About BizFlow</h2>
        <p>
          BizFlow is designed to empower local businesses by providing a simple
          yet effective platform to manage their operations and finances.
        </p>
      </section>

      <footer>
        <p>&copy; 2024 BizFlow. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Homepage;
