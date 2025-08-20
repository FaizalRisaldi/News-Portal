import { useEffect, useState, useRef } from 'react';
import './App.css';

function App() {
  // State untuk berita utama AI
  const [aiHeadlines, setAiHeadlines] = useState({
    latest: [],
    applications: [],
    techNews: [],
    futureEthics: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const searchTimeout = useRef(null);

  async function fetchAIArticles(keyword) {
    try {
      const gnewsKey = 'c753f14cfaeb0e560a9d4c0f4a7eb964';
      const mediastackKey = '44b9506c08941e3548ddb6abc3850257';
      const newsdataKey = 'pub_9f367a796f554451b1739fb0d0d0199f';

      const gnewsUrl = `https://gnews.io/api/v4/search?q=${encodeURIComponent(keyword)}&lang=en&max=5&token=${gnewsKey}`;
      const mediastackUrl = `https://api.mediastack.com/v1/news?access_key=${mediastackKey}&keywords=${encodeURIComponent(keyword)}&languages=en&limit=5`;
      const newsdataUrl = `https://newsdata.io/api/1/news?apikey=${newsdataKey}&q=${encodeURIComponent(keyword)}&language=en`;

      const [gnewsRes, mediastackRes, newsdataRes] = await Promise.all([
        fetch(gnewsUrl),
        fetch(mediastackUrl),
        fetch(newsdataUrl),
      ]);

      const [gnewsData, mediastackData, newsdataData] = await Promise.all([
        gnewsRes.json(),
        mediastackRes.json(),
        newsdataRes.json(),
      ]);

      const gnewsArticles = (gnewsData.articles || []).map(a => ({
        title: a.title,
        description: a.description,
        url: a.url,
        image: a.image,
        publishedAt: a.publishedAt,
        source: a.source.name || 'GNews',
      }));
      const mediastackArticles = (mediastackData.data || []).map(a => ({
        title: a.title,
        description: a.description,
        url: a.url,
        image: a.image,
        publishedAt: a.published_at,
        source: a.source || 'Mediastack',
      }));
      const newsdataArticles = (newsdataData.results || []).map(a => ({
        title: a.title,
        description: a.description,
        url: a.link,
        image: a.image_url,
        publishedAt: a.pubDate,
        source: a.source_id || 'NewsData.io',
      }));

      return [...gnewsArticles, ...mediastackArticles, ...newsdataArticles]
        .filter(a => a.title && a.url)
        .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
    } catch (err) {
      console.error('Fetch error:', err);
      return [];
    }
  }

  // useEffect untuk fetch semua kategori
  useEffect(() => {
    async function fetchAllCategories() {
      setLoading(true);
      setError(null);
      try {
        const latest = await fetchAIArticles('AI news');
        const applications = await fetchAIArticles('AI applications');
        const techNews = await fetchAIArticles('AI technology news');
        const futureEthics = await fetchAIArticles('AI future ethics');

        setAiHeadlines({
          latest: latest.slice(0, 6),
          applications: applications.slice(0, 6),
          techNews: techNews.slice(0, 6),
          futureEthics: futureEthics.slice(0, 6),
        });
      } catch {
        setError('Gagal mengambil berita AI.');
      } finally {
        setLoading(false);
      }
    }

    fetchAllCategories();
  }, []);

  const handleSearch = (e) => {
    const query = e.target.value;
    setSearchQuery(query);

    if (searchTimeout.current) clearTimeout(searchTimeout.current);

    searchTimeout.current = setTimeout(() => {
    if (query.trim() === "") {
      setSearchResults([]);
      return;
    }

    // Gabung semua kategori jadi 1 array
    const allArticles = [
      ...aiHeadlines.latest,
      ...aiHeadlines.applications,
      ...aiHeadlines.techNews,
      ...aiHeadlines.futureEthics,
    ];

    // Filter berdasarkan judul/desc
    const filtered = allArticles.filter(article =>
      (article.title?.toLowerCase().includes(query.toLowerCase()) ||
       article.description?.toLowerCase().includes(query.toLowerCase()))
    );

    setSearchResults(filtered);
    }, 500); // tunggu 500ms setelah user berhenti ngetik
  };

  return (
    <div className="App">
      <header className="header">
        <div className="container header-inner">
          <h1 className="logo">NewsPortal</h1>
          <div className="search-box">
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={handleSearch}
            />
          </div>
          <input type="checkbox" id="menu-toggle" className="menu-toggle" />
          <label htmlFor="menu-toggle" className="menu-icon">☰</label>
          <nav className="nav-links">
            <a href="#home">Home</a>
            <a href="#ai-applications">AI Applications</a>
            <a href="#ai-tech-news">AI Tech News</a>
            <a href="#ai-future-ethics">AI Future & Ethics</a>
          </nav>
        </div>
      </header>

      {searchQuery && (
        <section id="search-results" className="container" style={{padding: "2rem 0"}}>
          <h2>Search Results for "{searchQuery}"</h2>
          {searchResults.length > 0 ? (
            <div className="news-grid">
              {searchResults.map((article, idx) => (
                <a 
                  key={article.url + idx}
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="news-card"
                >
                  <img src={article.image || "https://placehold.co/300x180"} alt={article.title} />
                  <p className="news-date">
                    {article.publishedAt ? new Date(article.publishedAt).toLocaleDateString("id-ID", {
                      day: "2-digit", month: "long", year: "numeric"
                    }) : ""}
                  </p>
                  <h3>{article.title}</h3>
                </a>
              ))}
            </div>
          ) : (
            <p>Tidak ada hasil ditemukan.</p>
          )}
        </section>
      )}

      {!searchQuery && (
        <>
          {/* Featured Post: AI News */}
          <section id="home" className="featured-section container">
            {loading ? (
              <div style={{ width: '100%', textAlign: 'center', padding: '2rem' }}>Loading AI news...</div>
            ) : error ? (
              <div style={{ color: 'red', textAlign: 'center', padding: '2rem' }}>{error}</div>
            ) : aiHeadlines.latest.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem' }}>No AI news found.</div>
            ) : (
              <>
                <div className="featured-main">
                  <a 
                    href={aiHeadlines.latest[0].url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    style={{ textDecoration: "none", color: "inherit" }}
                  >
                    <img
                      src={aiHeadlines.latest[0].image || 'https://placehold.co/600x350'}
                      alt={aiHeadlines.latest[0].title}
                    />
                    <div className="featured-overlay">
                      <span className="featured-label">AI Featured</span>
                      <h2>{aiHeadlines.latest[0].title}</h2>
                      <p>{aiHeadlines.latest[0].description || ''}</p>
                      <span style={{ color: '#fff', textDecoration: 'underline' }}>
                        Read full news
                      </span>
                    </div>
                  </a>
                </div>

                <div className="featured-sidebar">
                  {aiHeadlines.latest.slice(1, 5).map((item, idx) => (
                    <a
                      key={item.url + idx}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sidebar-post"
                      style={{ textDecoration: "none", color: "inherit" }}
                    >
                      <img src={item.image || 'https://placehold.co/150'} alt={item.title} />
                      <div className="sidebar-text">
                        <p className="sidebar-date">
                          {item.publishedAt
                            ? new Date(item.publishedAt).toLocaleDateString("id-ID", {
                                day: "2-digit",
                                month: "long",
                                year: "numeric",
                              })
                            : ""}
                        </p>
                        <h4>{item.title}</h4>
                      </div>
                    </a>
                  ))}
                </div>
              </>
            )}
          </section>
        </>
      )}
      <section id="ai-applications" className="weekly-news container">
        <h2>AI Applications</h2>

        {loading && <p>Loading...</p>}
        {error && <p>{error}</p>}

        <div className="news-grid">
          {aiHeadlines.applications.slice(0, 6).map((article, index) => (
            <a
              key={index}
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="news-card"
            >
              <img
                src={article.image || "https://placehold.co/300x180"}
                alt={article.title}
              />
              <p className="news-date">
                {article.publishedAt
                  ? new Date(article.publishedAt).toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })
                  : ""}
              </p>
              <h3>{article.title}</h3>
            </a>
          ))}
        </div>
      </section>

      {/* Tech News Section: AI News */}
      <section id="ai-tech-news" className="tech-news container">
        <h2>AI Tech News</h2>
        <div className="tech-news-grid">
          {aiHeadlines.techNews.length > 0 ? (
            <>
              {/* Featured News */}
              <a
                href={aiHeadlines.techNews[0].url}
                target="_blank"
                rel="noopener noreferrer"
                className="tech-featured-card"
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <img
                  src={aiHeadlines.techNews[0].image || "https://placehold.co/360x200"}
                  alt={aiHeadlines.techNews[0].title}
                />
                <div className="tech-featured-overlay">
                  <h3>{aiHeadlines.techNews[0].title}</h3>
                  <p>{aiHeadlines.techNews[0].description || ""}</p>
                  <span
                    style={{ color: "#fff", textDecoration: "underline" }}
                  >
                    Read more
                  </span>
                </div>
              </a>

              {/* Sidebar News (ambil 2 saja) */}
              <div className="tech-sidebar-cards">
                {aiHeadlines.techNews.slice(1, 3).map((item, idx) => (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    key={item.url + idx}
                    className="tech-small-card"
                    style={{ textDecoration: 'none', color: 'inherit' }}
                  >
                    <img
                      src={item.image || 'https://placehold.co/80x80'}
                      alt={item.title}
                    />
                    <div className="tech-small-content">
                      <p className="tech-date">
                        {item.publishedAt
                          ? new Date(item.publishedAt).toLocaleDateString("id-ID", {
                              day: "2-digit",
                              month: "long",
                              year: "numeric",
                            })
                          : ""}
                      </p>
                      <h4>{item.title}</h4>
                    </div>
                  </a>
                ))}
              </div>
            </>
          ) : (
            <div style={{ width: '100%', textAlign: 'center', padding: '2rem' }}>
              No AI tech news found.
            </div>
          )}
        </div>
      </section>

      {/* Sports News Section */}
      <section id="ai-future-ethics" className="future-ethics-news container">
        <h2>AI Future & Ethics</h2>
        <div className="future-ethics-news-grid">
          {aiHeadlines.futureEthics.length > 0 ? (
            aiHeadlines.futureEthics.slice(0, 6).map((article, idx) => (
              <a
                key={article.url + idx}
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="future-ethics-card"
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <img
                  src={article.image || "https://placehold.co/160x120"}
                  alt={article.title}
                />
                <div className="future-ethics-card-content">
                  <p className="future-ethics-date">
                    {article.publishedAt
                      ? new Date(article.publishedAt).toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "long",
                          year: "numeric",
                        })
                      : ""}
                  </p>
                  <h4>{article.title}</h4>
                </div>
              </a>
            ))
          ) : (
            <div style={{ width: "100%", textAlign: "center", padding: "2rem" }}>
              No AI Future & Ethics news found.
            </div>
          )}
        </div>
      </section>

      <footer className="footer">
        <div className="footer-container">
          <div className="footer-main">
            <div className="footer-brand">
              <h3 className="footer-logo">NewsPortal</h3>
              <p className="footer-tagline">Stay informed, stay ahead</p>
            </div>
            
            <div className="footer-content">
              <div className="footer-section">
                <h4>Categories</h4>
                <div className="footer-links">
                  <a href="#">Business</a>
                  <a href="#">Technology</a>
                  <a href="#">Sports</a>
                  <a href="#">Politics</a>
                </div>
              </div>

              <div className="footer-section">
                <h4>Company</h4>
                <div className="footer-links">
                  <a href="#">About Us</a>
                  <a href="#">Contact</a>
                  <a href="#">Privacy Policy</a>
                  <a href="#">Terms of Service</a>
                </div>
              </div>

              <div className="footer-section">
                <h4>Newsletter</h4>
                <p className="newsletter-text">Get the latest news delivered to your inbox</p>
                <div className="newsletter">
                  <input type="email" placeholder="Enter your email" />
                  <button>Subscribe</button>
                </div>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <div className="footer-bottom-content">
              <p>&copy; 2024 NewsPortal. All rights reserved.</p>
              <div className="footer-social">
                <a href="#" aria-label="Twitter">𝕏</a>
                <a href="#" aria-label="Facebook">f</a>
                <a href="#" aria-label="LinkedIn">in</a>
                <a href="#" aria-label="Instagram">📷</a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;