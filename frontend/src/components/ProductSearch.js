
/*
import React, { useState, useEffect } from 'react';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import api from '../services/api';
import './ProductSearch.css';
import { FaSearch, FaBarcode, FaImage, FaLeaf, FaChartPie, FaTimes } from 'react-icons/fa';

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend);

const ProductSearch = () => {
  const [searchType, setSearchType] = useState('text');
  const [query, setQuery] = useState('');
  const [barcode, setBarcode] = useState('');
  const [image, setImage] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [verificationResult, setVerificationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [recentSearches, setRecentSearches] = useState([]);

  // Supported image types
  const SUPPORTED_IMAGE_TYPES = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/gif'
  ];

  // Load recent searches from localStorage
  useEffect(() => {
    const savedSearches = localStorage.getItem('recentOrganicSearches');
    if (savedSearches) {
      setRecentSearches(JSON.parse(savedSearches));
    }
  }, []);

  // Save recent searches to localStorage
  useEffect(() => {
    if (recentSearches.length > 0) {
      localStorage.setItem('recentOrganicSearches', JSON.stringify(recentSearches));
    }
  }, [recentSearches]);

  // Handle image selection with validation
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setImage(null);
      return;
    }

    // Validate file type
    if (!SUPPORTED_IMAGE_TYPES.includes(file.type)) {
      setError('Unsupported file format. Please use JPG, PNG, GIF, or WEBP.');
      setImage(null);
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setError('File too large. Max size is 5MB.');
      setImage(null);
      return;
    }

    setError('');
    setImage(file);
  };

  const handleSearch = async () => {
    if ((searchType === 'text' && !query) || (searchType === 'image' && !image)) {
      setError(searchType === 'text' ? 'Please enter a product name' : 'Please select an image');
      return;
    }

    setLoading(true);
    setError('');
    setSearchResults([]);
    setSelectedProduct(null);
    setVerificationResult(null);
    
    try {
      let response;
      
      if (searchType === 'text') {
        response = await api.searchProducts(query, barcode);
        if (query && !recentSearches.includes(query)) {
          setRecentSearches(prev => [query, ...prev.slice(0, 4)]);
        }
      } else {
        // Image search now returns same structure as text search
        response = await api.searchByImage(image);
        
        // Use extracted text for recent searches if available
        const extractedText = response.searchQuery;
        if (extractedText && !recentSearches.includes(extractedText)) {
          setRecentSearches(prev => [extractedText, ...prev.slice(0, 4)]);
        }
      }
      
      if (response && response.length > 0) {
        setSearchResults(response);
        if (response.length === 1) {
          handleSelectProduct(response[0]);
        }
      } else {
        setError('No products found. Try a different search term or image.');
      }
    } catch (err) {
      setError(err.message || 'Search failed. Please try again.');
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectProduct = (product) => {
    setSelectedProduct(product);
    setVerificationResult(null);
  };

  const handleVerify = async () => {
    if (!selectedProduct) return;
    
    setLoading(true);
    setError('');
    
    try {
      const verification = await api.verifyProduct(
        image, 
        selectedProduct.barcode
      );
      setVerificationResult(verification);
    } catch (err) {
      setError('Verification failed. Please try again.');
      console.error('Verification error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClearSearch = () => {
    setQuery('');
    setBarcode('');
    setImage(null);
    setSearchResults([]);
    setSelectedProduct(null);
    setVerificationResult(null);
    setError('');
  };

  const handleRecentSearch = (searchTerm) => {
    setQuery(searchTerm);
    setSearchType('text');
  };

  const chartData = {
    labels: ['Organic', 'Non-Organic'],
    datasets: [{
      data: [
        verificationResult?.organicPercentage || 0, 
        100 - (verificationResult?.organicPercentage || 0)
      ],
      backgroundColor: ['#4CAF50', '#F44336'],
      hoverBackgroundColor: ['#66BB6A', '#EF5350'],
      borderWidth: 0
    }]
  };

  const renderSearchResults = () => {
    if (searchResults.length === 0) return null;
    
    return (
      <div className="search-results">
        <h3>Search Results ({searchResults.length})</h3>
        <div className="results-grid">
          {searchResults.map((product, index) => (
            <div 
              key={index} 
              className={`result-card ${selectedProduct === product ? 'selected' : ''}`}
              onClick={() => handleSelectProduct(product)}
            >
              <div className="result-header">
                {product.source === 'jaivik-bharat' && (
                  <span className="cert-badge">Govt Certified</span>
                )}
                <h4>{product.name}</h4>
              </div>
              
              {product.brand && <p><strong>Brand:</strong> {product.brand}</p>}
              
              {product.organicPercentage > 0 && (
                <div className="organic-meter">
                  <div 
                    className="meter-fill" 
                    style={{ width: `${product.organicPercentage}%` }}
                  >
                    {product.organicPercentage}%
                  </div>
                </div>
              )}
              
              {product.imageUrl && (
                <img 
                  src={product.imageUrl} 
                  alt={product.name} 
                  className="product-thumbnail"
                />
              )}
              
              <button 
                className="select-btn"
                onClick={() => handleSelectProduct(product)}
              >
                {selectedProduct === product ? 'Selected' : 'Select'}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderVerificationResult = () => {
    if (!verificationResult || !selectedProduct) return null;
    
    return (
      <div className="verification-result">
        <div className="verification-header">
          <h3>
            <FaLeaf className="organic-icon" /> 
            Verification Report
          </h3>
          <div className={`status-badge ${verificationResult.isOrganic ? 'organic' : 'not-organic'}`}>
            {verificationResult.isOrganic ? 'ORGANIC' : 'NOT ORGANIC'}
          </div>
        </div>
        
        <div className="product-details">
          <h4>{selectedProduct.name}</h4>
          {selectedProduct.brand && <p><strong>Brand:</strong> {selectedProduct.brand}</p>}
          {selectedProduct.origin && <p><strong>Origin:</strong> {selectedProduct.origin}</p>}
          
          <div className="verification-metrics">
            <div className="metric">
              <div className="metric-value">{verificationResult.organicPercentage}%</div>
              <div className="metric-label">Organic</div>
            </div>
            
            <div className="metric">
              <div className="metric-value">
                {verificationResult.logoVerified ? '✓' : '✗'}
              </div>
              <div className="metric-label">Logo Verified</div>
            </div>
          </div>
        </div>
        
        <div className="chart-container">
          <Pie data={chartData} />
          <div className="chart-legend">
            <div className="legend-item">
              <div className="color-box organic"></div>
              <span>Organic</span>
            </div>
            <div className="legend-item">
              <div className="color-box non-organic"></div>
              <span>Non-Organic</span>
            </div>
          </div>
        </div>
        
        {verificationResult.sources && verificationResult.sources.length > 0 && (
          <div className="sources">
            <strong>Verification Sources:</strong>
            <ul>
              {verificationResult.sources.map((source, idx) => (
                <li key={idx}>{source}</li>
              ))}
            </ul>
          </div>
        )}
        
        {verificationResult.imageUrl && (
          <div className="verified-image">
            <h4>Verified Image</h4>
            <img 
              src={verificationResult.imageUrl} 
              alt="Verified" 
              className="verified-thumbnail"
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="organic-app">
      <header className="app-header">
        <h1><FaLeaf className="header-icon" /> Organic Product Traceability</h1>
        <p>Verify the authenticity of organic products</p>
      </header>
      
      <div className="search-container">
        <div className="search-type-selector">
          <button 
            className={`type-btn ${searchType === 'text' ? 'active' : ''}`}
            onClick={() => setSearchType('text')}
          >
            <FaSearch /> Text Search
          </button>
          <button 
            className={`type-btn ${searchType === 'image' ? 'active' : ''}`}
            onClick={() => setSearchType('image')}
          >
            <FaImage /> Image Search
          </button>
        </div>
        
        <div className="search-controls">
          {searchType === 'text' ? (
            <>
              <div className="input-group">
                <input
                  type="text"
                  placeholder="Search by product name..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  disabled={loading}
                />
                <button 
                  className="clear-btn"
                  onClick={() => setQuery('')}
                >
                  <FaTimes />
                </button>
              </div>
              
              <div className="input-group">
                <input
                  type="text"
                  placeholder="Or enter barcode..."
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  disabled={loading}
                />
                <span className="input-icon">
                  <FaBarcode />
                </span>
              </div>
            </>
          ) : (
            <div className="image-upload">
              <label className="upload-label">
                {image ? 'Change Image' : 'Select Product Image/Logo'}
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.gif"
                  onChange={handleImageChange}
                  disabled={loading}
                  hidden
                />
              </label>
              
              {image && (
                <div className="image-preview">
                  <img 
                    src={URL.createObjectURL(image)} 
                    alt="Preview" 
                  />
                  <button 
                    className="clear-btn"
                    onClick={() => setImage(null)}
                  >
                    <FaTimes />
                  </button>
                </div>
              )}
              
              <div className="format-info">
                Supported formats: JPG, PNG, WEBP, GIF (max 5MB)
              </div>
            </div>
          )}
          
          <div className="search-actions">
            <button 
              className="search-btn"
              onClick={handleSearch} 
              disabled={loading || (searchType === 'text' && !query) || (searchType === 'image' && !image)}
            >
              {loading ? 'Searching...' : 'Search Products'}
            </button>
            
            <button 
              className="clear-btn"
              onClick={handleClearSearch}
            >
              Clear Search
            </button>
          </div>
        </div>
        
        {recentSearches.length > 0 && (
          <div className="recent-searches">
            <h4>Recent Searches:</h4>
            <div className="tags">
              {recentSearches.map((term, idx) => (
                <span 
                  key={idx} 
                  className="search-tag"
                  onClick={() => handleRecentSearch(term)}
                >
                  {term}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
      
      {error && <div className="error-message">{error}</div>}
      
      {renderSearchResults()}
      
      {selectedProduct && !verificationResult && (
        <div className="verification-prompt">
          <div className="selected-product">
            <h4>Selected Product: {selectedProduct.name}</h4>
            <button 
              className="verify-btn"
              onClick={handleVerify}
              disabled={loading}
            >
              <FaChartPie /> Verify Organic Status
            </button>
          </div>
        </div>
      )}
      
      {renderVerificationResult()}
      
      <footer className="app-footer">
        <p>Organic verification powered by multiple certification sources</p>
        <div className="cert-logos">
          <span>USDA Organic</span>
          <span>India Organic</span>
          <span>Jaivik Bharat</span>
          <span>Open Food Facts</span>
        </div>
      </footer>
    </div>
  );
};

export default ProductSearch;
*/


/*
import React, { useState, useEffect, useRef } from 'react';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { BrowserMultiFormatReader } from '@zxing/library';
import api from '../services/api';
import './ProductSearch.css';
import { FaSearch, FaBarcode, FaImage, FaLeaf, FaChartPie, FaTimes, FaCamera } from 'react-icons/fa';

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend);

const ProductSearch = () => {
  const [searchType, setSearchType] = useState('text');
  const [query, setQuery] = useState('');
  const [barcode, setBarcode] = useState('');
  const [image, setImage] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [verificationResult, setVerificationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [recentSearches, setRecentSearches] = useState([]);
  const [scanStatus, setScanStatus] = useState(''); // For barcode scan feedback
  const [scanResult, setScanResult] = useState(''); // Store decoded barcode
  const codeReader = useRef(new BrowserMultiFormatReader());

  // Supported image types
  const SUPPORTED_IMAGE_TYPES = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/gif'
  ];

  // Load recent searches from localStorage
  useEffect(() => {
    const savedSearches = localStorage.getItem('recentOrganicSearches');
    if (savedSearches) {
      setRecentSearches(JSON.parse(savedSearches));
    }
  }, []);

  // Save recent searches to localStorage
  useEffect(() => {
    if (recentSearches.length > 0) {
      localStorage.setItem('recentOrganicSearches', JSON.stringify(recentSearches));
    }
  }, [recentSearches]);

  // Handle image selection with validation
  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setImage(null);
      return;
    }

    // Validate file type
    if (!SUPPORTED_IMAGE_TYPES.includes(file.type)) {
      setError('Unsupported file format. Please use JPG, PNG, GIF, or WEBP.');
      setImage(null);
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setError('File too large. Max size is 5MB.');
      setImage(null);
      return;
    }

    setError('');
    setImage(file);
    
    // Automatically scan if in barcode mode
    if (searchType === 'barcode') {
      await scanBarcode(file);
    }
  };

  // Scan barcode from image file
  const scanBarcode = async (file) => {
    if (!file) return;
    
    setScanStatus('Scanning...');
    setScanResult('');
    setError('');
    setLoading(true);
    
    let imageUrl; // Declare imageUrl in function scope
    
    try {
      imageUrl = URL.createObjectURL(file);
      const result = await codeReader.current.decodeFromImageUrl(imageUrl);
      
      if (result) {
        const barcodeValue = result.getText();
        setScanResult(barcodeValue);
        setBarcode(barcodeValue);
        setScanStatus('Barcode detected!');
        
        // Add to recent searches
        if (!recentSearches.includes(barcodeValue)) {
          setRecentSearches(prev => [barcodeValue, ...prev.slice(0, 4)]);
        }
      }
    } catch (error) {
      console.error('Barcode scan error:', error);
      setScanStatus('Scan failed');
      
      const errorMessages = {
        'NotFoundException': 'No barcode found in image',
        'ChecksumException': 'Barcode checksum invalid',
        'FormatException': 'Invalid barcode format'
      };
      
      setError(errorMessages[error.name] || 'Failed to scan barcode. Try a clearer image.');
    } finally {
      setLoading(false);
      // Revoke object URL safely
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }
    }
  };

  const handleSearch = async () => {
    if (
      (searchType === 'text' && !query) || 
      (searchType === 'image' && !image) ||
      (searchType === 'barcode' && !scanResult)
    ) {
      setError(
        searchType === 'text' ? 'Please enter a product name' : 
        searchType === 'image' ? 'Please select an image' : 
        'Please scan or upload a barcode image'
      );
      return;
    }

    setLoading(true);
    setError('');
    setSearchResults([]);
    setSelectedProduct(null);
    setVerificationResult(null);
    
    try {
      let response;
      
      if (searchType === 'text') {
        response = await api.searchProducts(query, barcode);
        if (query && !recentSearches.includes(query)) {
          setRecentSearches(prev => [query, ...prev.slice(0, 4)]);
        }
      } else if (searchType === 'barcode') {
        // Search by scanned barcode
        response = await api.searchProducts('', scanResult);
        if (scanResult && !recentSearches.includes(scanResult)) {
          setRecentSearches(prev => [scanResult, ...prev.slice(0, 4)]);
        }
      } else {
        // Image search
        response = await api.searchByImage(image);
        const extractedText = response.searchQuery;
        if (extractedText && !recentSearches.includes(extractedText)) {
          setRecentSearches(prev => [extractedText, ...prev.slice(0, 4)]);
        }
      }
      
      if (response && response.length > 0) {
        setSearchResults(response);
        if (response.length === 1) {
          handleSelectProduct(response[0]);
        }
      } else {
        setError('No products found. Try a different search.');
      }
    } catch (err) {
      setError(err.message || 'Search failed. Please try again.');
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectProduct = (product) => {
    setSelectedProduct(product);
    setVerificationResult(null);
  };

  const handleVerify = async () => {
    if (!selectedProduct) return;
    
    setLoading(true);
    setError('');
    
    try {
      const verification = await api.verifyProduct(
        image, 
        selectedProduct.barcode
      );
      setVerificationResult(verification);
    } catch (err) {
      setError('Verification failed. Please try again.');
      console.error('Verification error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClearSearch = () => {
    setQuery('');
    setBarcode('');
    setImage(null);
    setSearchResults([]);
    setSelectedProduct(null);
    setVerificationResult(null);
    setError('');
    setScanStatus('');
    setScanResult('');
  };

  const handleRecentSearch = (searchTerm) => {
    // Determine if it's a barcode (numeric) or text
    if (/^\d+$/.test(searchTerm)) {
      setScanResult(searchTerm);
      setBarcode(searchTerm);
      setSearchType('barcode');
    } else {
      setQuery(searchTerm);
      setSearchType('text');
    }
  };

  const chartData = {
    labels: ['Organic', 'Non-Organic'],
    datasets: [{
      data: [
        verificationResult?.organicPercentage || 0, 
        100 - (verificationResult?.organicPercentage || 0)
      ],
      backgroundColor: ['#4CAF50', '#F44336'],
      hoverBackgroundColor: ['#66BB6A', '#EF5350'],
      borderWidth: 0
    }]
  };

  const renderSearchResults = () => {
    if (searchResults.length === 0) return null;
    
    return (
      <div className="search-results">
        <h3>Search Results ({searchResults.length})</h3>
        <div className="results-grid">
          {searchResults.map((product, index) => (
            <div 
              key={index} 
              className={`result-card ${selectedProduct === product ? 'selected' : ''}`}
              onClick={() => handleSelectProduct(product)}
            >
              <div className="result-header">
                {product.source === 'jaivik-bharat' && (
                  <span className="cert-badge">Govt Certified</span>
                )}
                <h4>{product.name}</h4>
              </div>
              
              {product.brand && <p><strong>Brand:</strong> {product.brand}</p>}
              
              {product.organicPercentage > 0 && (
                <div className="organic-meter">
                  <div 
                    className="meter-fill" 
                    style={{ width: `${product.organicPercentage}%` }}
                  >
                    {product.organicPercentage}%
                  </div>
                </div>
              )}
              
              {product.imageUrl && (
                <img 
                  src={product.imageUrl} 
                  alt={product.name} 
                  className="product-thumbnail"
                />
              )}
              
              <button 
                className="select-btn"
                onClick={() => handleSelectProduct(product)}
              >
                {selectedProduct === product ? 'Selected' : 'Select'}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderVerificationResult = () => {
    if (!verificationResult || !selectedProduct) return null;
    
    return (
      <div className="verification-result">
        <div className="verification-header">
          <h3>
            <FaLeaf className="organic-icon" /> 
            Verification Report
          </h3>
          <div className={`status-badge ${verificationResult.isOrganic ? 'organic' : 'not-organic'}`}>
            {verificationResult.isOrganic ? 'ORGANIC' : 'NOT ORGANIC'}
          </div>
        </div>
        
        <div className="product-details">
          <h4>{selectedProduct.name}</h4>
          {selectedProduct.brand && <p><strong>Brand:</strong> {selectedProduct.brand}</p>}
          {selectedProduct.origin && <p><strong>Origin:</strong> {selectedProduct.origin}</p>}
          
          <div className="verification-metrics">
            <div className="metric">
              <div className="metric-value">{verificationResult.organicPercentage}%</div>
              <div className="metric-label">Organic</div>
            </div>
            
            <div className="metric">
              <div className="metric-value">
                {verificationResult.logoVerified ? '✓' : '✗'}
              </div>
              <div className="metric-label">Logo Verified</div>
            </div>
          </div>
        </div>
        
        <div className="chart-container">
          <Pie data={chartData} />
          <div className="chart-legend">
            <div className="legend-item">
              <div className="color-box organic"></div>
              <span>Organic</span>
            </div>
            <div className="legend-item">
              <div className="color-box non-organic"></div>
              <span>Non-Organic</span>
            </div>
          </div>
        </div>
        
        {verificationResult.sources && verificationResult.sources.length > 0 && (
          <div className="sources">
            <strong>Verification Sources:</strong>
            <ul>
              {verificationResult.sources.map((source, idx) => (
                <li key={idx}>{source}</li>
              ))}
            </ul>
          </div>
        )}
        
        {verificationResult.imageUrl && (
          <div className="verified-image">
            <h4>Verified Image</h4>
            <img 
              src={verificationResult.imageUrl} 
              alt="Verified" 
              className="verified-thumbnail"
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="organic-app">
      <header className="app-header">
        <h1><FaLeaf className="header-icon" /> Organic Product Traceability</h1>
        <p>Verify the authenticity of organic products</p>
      </header>
      
      <div className="search-container">
        <div className="search-type-selector">
          <button 
            className={`type-btn ${searchType === 'text' ? 'active' : ''}`}
            onClick={() => setSearchType('text')}
          >
            <FaSearch /> Text Search
          </button>
          <button 
            className={`type-btn ${searchType === 'image' ? 'active' : ''}`}
            onClick={() => setSearchType('image')}
          >
            <FaImage /> Image Search
          </button>
          <button 
            className={`type-btn ${searchType === 'barcode' ? 'active' : ''}`}
            onClick={() => setSearchType('barcode')}
          >
            <FaBarcode /> Barcode Scan
          </button>
        </div>
        
        <div className="search-controls">
          {searchType === 'text' ? (
            <>
              <div className="input-group">
                <input
                  type="text"
                  placeholder="Search by product name..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  disabled={loading}
                />
                <button 
                  className="clear-btn"
                  onClick={() => setQuery('')}
                >
                  <FaTimes />
                </button>
              </div>
              
              <div className="input-group">
                <input
                  type="text"
                  placeholder="Or enter barcode..."
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  disabled={loading}
                />
                <span className="input-icon">
                  <FaBarcode />
                </span>
              </div>
            </>
          ) : searchType === 'barcode' ? (
            <div className="barcode-upload">
              <label className="upload-label">
                {image ? 'Change Barcode Image' : 'Upload Barcode Image'}
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.gif"
                  onChange={handleImageChange}
                  disabled={loading}
                  hidden
                />
                <FaCamera className="camera-icon" />
              </label>
              
              {image && (
                <div className="image-preview">
                  <img 
                    src={URL.createObjectURL(image)} 
                    alt="Barcode preview" 
                  />
                  <button 
                    className="clear-btn"
                    onClick={() => {
                      setImage(null);
                      setScanResult('');
                      setScanStatus('');
                    }}
                  >
                    <FaTimes />
                  </button>
                </div>
              )}
              
              <div className="scan-status">
                {scanStatus && <span className="status-text">{scanStatus}</span>}
                {scanResult && (
                  <div className="barcode-result">
                    <strong>Scanned Barcode:</strong> {scanResult}
                  </div>
                )}
              </div>
              
              <div className="format-info">
                Supported formats: JPG, PNG, WEBP, GIF (max 5MB)
              </div>
            </div>
          ) : (
            <div className="image-upload">
              <label className="upload-label">
                {image ? 'Change Image' : 'Select Product Image/Logo'}
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.gif"
                  onChange={handleImageChange}
                  disabled={loading}
                  hidden
                />
              </label>
              
              {image && (
                <div className="image-preview">
                  <img 
                    src={URL.createObjectURL(image)} 
                    alt="Preview" 
                  />
                  <button 
                    className="clear-btn"
                    onClick={() => setImage(null)}
                  >
                    <FaTimes />
                  </button>
                </div>
              )}
              
              <div className="format-info">
                Supported formats: JPG, PNG, WEBP, GIF (max 5MB)
              </div>
            </div>
          )}
          
          <div className="search-actions">
            <button 
              className="search-btn"
              onClick={handleSearch} 
              disabled={
                loading || 
                (searchType === 'text' && !query && !barcode) || 
                (searchType === 'image' && !image) ||
                (searchType === 'barcode' && !scanResult)
              }
            >
              {loading ? 'Searching...' : 'Search Products'}
            </button>
            
            <button 
              className="clear-btn"
              onClick={handleClearSearch}
            >
              Clear Search
            </button>
          </div>
        </div>
        
        {recentSearches.length > 0 && (
          <div className="recent-searches">
            <h4>Recent Searches:</h4>
            <div className="tags">
              {recentSearches.map((term, idx) => (
                <span 
                  key={idx} 
                  className="search-tag"
                  onClick={() => handleRecentSearch(term)}
                >
                  {term}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
      
      {error && <div className="error-message">{error}</div>}
      
      {renderSearchResults()}
      
      {selectedProduct && !verificationResult && (
        <div className="verification-prompt">
          <div className="selected-product">
            <h4>Selected Product: {selectedProduct.name}</h4>
            <button 
              className="verify-btn"
              onClick={handleVerify}
              disabled={loading}
            >
              <FaChartPie /> Verify Organic Status
            </button>
          </div>
        </div>
      )}
      
      {renderVerificationResult()}
      
      <footer className="app-footer">
        <p>Organic verification powered by multiple certification sources</p>
        <div className="cert-logos">
          <span>USDA Organic</span>
          <span>India Organic</span>
          <span>Jaivik Bharat</span>
          <span>Open Food Facts</span>
        </div>
      </footer>
    </div>
  );
};

export default ProductSearch;*/


/*
import React, { useState, useEffect, useRef } from 'react';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { BrowserMultiFormatReader } from '@zxing/library';
import api from '../services/api';
import './ProductSearch.css';
import { FaSearch, FaBarcode, FaImage, FaLeaf, FaChartPie, FaTimes, FaCamera, FaCertificate } from 'react-icons/fa';

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend);

const ProductSearch = () => {
  const [searchType, setSearchType] = useState('text');
  const [query, setQuery] = useState('');
  const [barcode, setBarcode] = useState('');
  const [image, setImage] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [verificationResult, setVerificationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [recentSearches, setRecentSearches] = useState([]);
  const [scanStatus, setScanStatus] = useState('');
  const [scanResult, setScanResult] = useState('');
  const codeReader = useRef(new BrowserMultiFormatReader());

  // Supported image types
  const SUPPORTED_IMAGE_TYPES = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/gif'
  ];

  // Certification source mapping
  const certificationSources = {
    'jaivik-bharat': 'Jaivik Bharat (Govt. of India)',
    'open-food-facts': 'Open Food Facts',
    'usda': 'USDA Organic',
    'india-organic': 'India Organic',
    'eu-organic': 'EU Organic',
    'canada-organic': 'Canada Organic',
    'japan-organic': 'JAS Organic'
  };

  // Load recent searches from localStorage
  useEffect(() => {
    const savedSearches = localStorage.getItem('recentOrganicSearches');
    if (savedSearches) {
      setRecentSearches(JSON.parse(savedSearches));
    }
  }, []);

  // Save recent searches to localStorage
  useEffect(() => {
    if (recentSearches.length > 0) {
      localStorage.setItem('recentOrganicSearches', JSON.stringify(recentSearches));
    }
  }, [recentSearches]);

  // Handle image selection with validation
  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setImage(null);
      return;
    }

    // Validate file type
    if (!SUPPORTED_IMAGE_TYPES.includes(file.type)) {
      setError('Unsupported file format. Please use JPG, PNG, GIF, or WEBP.');
      setImage(null);
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setError('File too large. Max size is 5MB.');
      setImage(null);
      return;
    }

    setError('');
    setImage(file);
    
    // Automatically scan if in barcode mode
    if (searchType === 'barcode') {
      await scanBarcode(file);
    }
  };

  // Scan barcode from image file
  const scanBarcode = async (file) => {
    if (!file) return;
    
    setScanStatus('Scanning...');
    setScanResult('');
    setError('');
    setLoading(true);
    
    let imageUrl;
    
    try {
      imageUrl = URL.createObjectURL(file);
      const result = await codeReader.current.decodeFromImageUrl(imageUrl);
      
      if (result) {
        const barcodeValue = result.getText();
        setScanResult(barcodeValue);
        setBarcode(barcodeValue);
        setScanStatus('Barcode detected!');
        
        // Add to recent searches
        if (!recentSearches.includes(barcodeValue)) {
          setRecentSearches(prev => [barcodeValue, ...prev.slice(0, 4)]);
        }
      }
    } catch (error) {
      console.error('Barcode scan error:', error);
      setScanStatus('Scan failed');
      
      const errorMessages = {
        'NotFoundException': 'No barcode found in image',
        'ChecksumException': 'Barcode checksum invalid',
        'FormatException': 'Invalid barcode format'
      };
      
      setError(errorMessages[error.name] || 'Failed to scan barcode. Try a clearer image.');
    } finally {
      setLoading(false);
      // Revoke object URL safely
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }
    }
  };

  const handleSearch = async () => {
    if (
      (searchType === 'text' && !query) || 
      (searchType === 'image' && !image) ||
      (searchType === 'barcode' && !scanResult)
    ) {
      setError(
        searchType === 'text' ? 'Please enter a product name' : 
        searchType === 'image' ? 'Please select an image' : 
        'Please scan or upload a barcode image'
      );
      return;
    }

    setLoading(true);
    setError('');
    setSearchResults([]);
    setSelectedProduct(null);
    setVerificationResult(null);
    
    try {
      let response;
      
      if (searchType === 'text') {
        response = await api.searchProducts(query, barcode);
        if (query && !recentSearches.includes(query)) {
          setRecentSearches(prev => [query, ...prev.slice(0, 4)]);
        }
      } else if (searchType === 'barcode') {
        // Search by scanned barcode
        response = await api.searchProducts('', scanResult);
        if (scanResult && !recentSearches.includes(scanResult)) {
          setRecentSearches(prev => [scanResult, ...prev.slice(0, 4)]);
        }
      } else {
        // Image search
        response = await api.searchByImage(image);
        const extractedText = response.searchQuery;
        if (extractedText && !recentSearches.includes(extractedText)) {
          setRecentSearches(prev => [extractedText, ...prev.slice(0, 4)]);
        }
      }
      
      if (response && response.length > 0) {
        setSearchResults(response);
        if (response.length === 1) {
          handleSelectProduct(response[0]);
        }
      } else {
        setError('No products found. Try a different search.');
      }
    } catch (err) {
      setError(err.message || 'Search failed. Please try again.');
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectProduct = (product) => {
    setSelectedProduct(product);
    setVerificationResult(null);
  };

  const handleVerify = async () => {
    if (!selectedProduct) return;
    
    setLoading(true);
    setError('');
    
    try {
      const verification = await api.verifyProduct(
        image, 
        selectedProduct.barcode
      );
      setVerificationResult(verification);
    } catch (err) {
      setError('Verification failed. Please try again.');
      console.error('Verification error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClearSearch = () => {
    setQuery('');
    setBarcode('');
    setImage(null);
    setSearchResults([]);
    setSelectedProduct(null);
    setVerificationResult(null);
    setError('');
    setScanStatus('');
    setScanResult('');
  };

  const handleRecentSearch = (searchTerm) => {
    // Determine if it's a barcode (numeric) or text
    if (/^\d+$/.test(searchTerm)) {
      setScanResult(searchTerm);
      setBarcode(searchTerm);
      setSearchType('barcode');
    } else {
      setQuery(searchTerm);
      setSearchType('text');
    }
  };

  const chartData = {
    labels: ['Organic', 'Non-Organic'],
    datasets: [{
      data: [
        verificationResult?.organicPercentage || 0, 
        100 - (verificationResult?.organicPercentage || 0)
      ],
      backgroundColor: ['#4CAF50', '#F44336'],
      hoverBackgroundColor: ['#66BB6A', '#EF5350'],
      borderWidth: 0
    }]
  };

  // Get certification display name
  const getCertificationName = (source) => {
    return certificationSources[source] || source;
  };

  const renderSearchResults = () => {
    if (searchResults.length === 0) return null;
    
    return (
      <div className="search-results">
        <h3>Search Results ({searchResults.length})</h3>
        
        
        {searchType === 'barcode' && searchResults.length > 0 && (
          <div className="certification-banner">
            <div className="banner-content">
              <FaCertificate className="cert-icon" />
              <div>
                <h4>Organic Certification Verified!</h4>
                <p>
                  Scanned product is certified organic by: 
                  <span className="cert-source">
                    {getCertificationName(searchResults[0].source)}
                  </span>
                </p>
              </div>
            </div>
          </div>
        )}
        
        <div className="results-grid">
          {searchResults.map((product, index) => (
            <div 
              key={index} 
              className={`result-card ${selectedProduct === product ? 'selected' : ''}`}
              onClick={() => handleSelectProduct(product)}
            >
              <div className="result-header">
                {product.source === 'jaivik-bharat' && (
                  <span className="cert-badge">Govt Certified</span>
                )}
                <h4>{product.name}</h4>
              </div>
              
              {product.brand && <p><strong>Brand:</strong> {product.brand}</p>}
              
              {product.organicPercentage > 0 && (
                <div className="organic-meter">
                  <div 
                    className="meter-fill" 
                    style={{ width: `${product.organicPercentage}%` }}
                  >
                    {product.organicPercentage}%
                  </div>
                </div>
              )}
              
              {product.imageUrl && (
                <img 
                  src={product.imageUrl} 
                  alt={product.name} 
                  className="product-thumbnail"
                />
              )}
              
              <button 
                className="select-btn"
                onClick={() => handleSelectProduct(product)}
              >
                {selectedProduct === product ? 'Selected' : 'Select'}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderVerificationResult = () => {
    if (!verificationResult || !selectedProduct) return null;
    
    return (
      <div className="verification-result">
        <div className="verification-header">
          <h3>
            <FaLeaf className="organic-icon" /> 
            Verification Report
          </h3>
          <div className={`status-badge ${verificationResult.isOrganic ? 'organic' : 'not-organic'}`}>
            {verificationResult.isOrganic ? 'ORGANIC' : 'NOT ORGANIC'}
          </div>
        </div>
        
        <div className="product-details">
          <h4>{selectedProduct.name}</h4>
          {selectedProduct.brand && <p><strong>Brand:</strong> {selectedProduct.brand}</p>}
          {selectedProduct.origin && <p><strong>Origin:</strong> {selectedProduct.origin}</p>}
          
          <div className="verification-metrics">
            <div className="metric">
              <div className="metric-value">{verificationResult.organicPercentage}%</div>
              <div className="metric-label">Organic</div>
            </div>
            
            <div className="metric">
              <div className="metric-value">
                {verificationResult.logoVerified ? '✓' : '✗'}
              </div>
              <div className="metric-label">Logo Verified</div>
            </div>
          </div>
        </div>
        
        <div className="chart-container">
          <Pie data={chartData} />
          <div className="chart-legend">
            <div className="legend-item">
              <div className="color-box organic"></div>
              <span>Organic</span>
            </div>
            <div className="legend-item">
              <div className="color-box non-organic"></div>
              <span>Non-Organic</span>
            </div>
          </div>
        </div>
        
        {verificationResult.sources && verificationResult.sources.length > 0 && (
          <div className="sources">
            <strong>Verification Sources:</strong>
            <ul>
              {verificationResult.sources.map((source, idx) => (
                <li key={idx}>{source}</li>
              ))}
            </ul>
          </div>
        )}
        
        {verificationResult.imageUrl && (
          <div className="verified-image">
            <h4>Verified Image</h4>
            <img 
              src={verificationResult.imageUrl} 
              alt="Verified" 
              className="verified-thumbnail"
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="organic-app">
      <header className="app-header">
        <h1><FaLeaf className="header-icon" /> Organic Product Traceability</h1>
        <p>Verify the authenticity of organic products</p>
      </header>
      
      <div className="search-container">
        <div className="search-type-selector">
          <button 
            className={`type-btn ${searchType === 'text' ? 'active' : ''}`}
            onClick={() => setSearchType('text')}
          >
            <FaSearch /> Text Search
          </button>
          <button 
            className={`type-btn ${searchType === 'image' ? 'active' : ''}`}
            onClick={() => setSearchType('image')}
          >
            <FaImage /> Image Search
          </button>
          <button 
            className={`type-btn ${searchType === 'barcode' ? 'active' : ''}`}
            onClick={() => setSearchType('barcode')}
          >
            <FaBarcode /> Barcode Scan
          </button>
        </div>
        
        <div className="search-controls">
          {searchType === 'text' ? (
            <>
              <div className="input-group">
                <input
                  type="text"
                  placeholder="Search by product name..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  disabled={loading}
                />
                <button 
                  className="clear-btn"
                  onClick={() => setQuery('')}
                >
                  <FaTimes />
                </button>
              </div>
              
              <div className="input-group">
                <input
                  type="text"
                  placeholder="Or enter barcode..."
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  disabled={loading}
                />
                <span className="input-icon">
                  <FaBarcode />
                </span>
              </div>
            </>
          ) : searchType === 'barcode' ? (
            <div className="barcode-upload">
              <label className="upload-label">
                {image ? 'Change Barcode Image' : 'Upload Barcode Image'}
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.gif"
                  onChange={handleImageChange}
                  disabled={loading}
                  hidden
                />
                <FaCamera className="camera-icon" />
              </label>
              
              {image && (
                <div className="image-preview">
                  <img 
                    src={URL.createObjectURL(image)} 
                    alt="Barcode preview" 
                  />
                  <button 
                    className="clear-btn"
                    onClick={() => {
                      setImage(null);
                      setScanResult('');
                      setScanStatus('');
                    }}
                  >
                    <FaTimes />
                  </button>
                </div>
              )}
              
              <div className="scan-status">
                {scanStatus && <span className="status-text">{scanStatus}</span>}
                {scanResult && (
                  <div className="barcode-result">
                    <strong>Scanned Barcode:</strong> {scanResult}
                  </div>
                )}
              </div>
              
              <div className="format-info">
                Supported formats: JPG, PNG, WEBP, GIF (max 5MB)
              </div>
            </div>
          ) : (
            <div className="image-upload">
              <label className="upload-label">
                {image ? 'Change Image' : 'Select Product Image/Logo'}
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.gif"
                  onChange={handleImageChange}
                  disabled={loading}
                  hidden
                />
              </label>
              
              {image && (
                <div className="image-preview">
                  <img 
                    src={URL.createObjectURL(image)} 
                    alt="Preview" 
                  />
                  <button 
                    className="clear-btn"
                    onClick={() => setImage(null)}
                  >
                    <FaTimes />
                  </button>
                </div>
              )}
              
              <div className="format-info">
                Supported formats: JPG, PNG, WEBP, GIF (max 5MB)
              </div>
            </div>
          )}
          
          <div className="search-actions">
            <button 
              className="search-btn"
              onClick={handleSearch} 
              disabled={
                loading || 
                (searchType === 'text' && !query && !barcode) || 
                (searchType === 'image' && !image) ||
                (searchType === 'barcode' && !scanResult)
              }
            >
              {loading ? 'Searching...' : 'Search Products'}
            </button>
            
            <button 
              className="clear-btn"
              onClick={handleClearSearch}
            >
              Clear Search
            </button>
          </div>
        </div>
        
        {recentSearches.length > 0 && (
          <div className="recent-searches">
            <h4>Recent Searches:</h4>
            <div className="tags">
              {recentSearches.map((term, idx) => (
                <span 
                  key={idx} 
                  className="search-tag"
                  onClick={() => handleRecentSearch(term)}
                >
                  {term}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
      
      {error && <div className="error-message">{error}</div>}
      
      {renderSearchResults()}
      
      {selectedProduct && !verificationResult && (
        <div className="verification-prompt">
          <div className="selected-product">
            <h4>Selected Product: {selectedProduct.name}</h4>
            <button 
              className="verify-btn"
              onClick={handleVerify}
              disabled={loading}
            >
              <FaChartPie /> Verify Organic Status
            </button>
          </div>
        </div>
      )}
      
      {renderVerificationResult()}
      
      <footer className="app-footer">
        <p>Organic verification powered by multiple certification sources</p>
        <div className="cert-logos">
          <span>USDA Organic</span>
          <span>India Organic</span>
          <span>Jaivik Bharat</span>
          <span>Open Food Facts</span>
        </div>
      </footer>
    </div>
  );
};

export default ProductSearch;*/
import React, { useState, useEffect, useRef } from 'react';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { BrowserMultiFormatReader } from '@zxing/library';
import api from '../services/api';
import './ProductSearch.css';
import { FaSearch, FaBarcode, FaImage, FaLeaf, FaChartPie, FaTimes, FaCamera, FaCertificate, FaExternalLinkAlt } from 'react-icons/fa';

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend);

const ProductSearch = () => {
  const [searchType, setSearchType] = useState('text');
  const [query, setQuery] = useState('');
  const [barcode, setBarcode] = useState('');
  const [image, setImage] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [verificationResult, setVerificationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [recentSearches, setRecentSearches] = useState([]);
  const [scanStatus, setScanStatus] = useState('');
  const [scanResult, setScanResult] = useState('');
  const codeReader = useRef(new BrowserMultiFormatReader());

  // Supported image types
  const SUPPORTED_IMAGE_TYPES = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/gif'
  ];

  // Certification source mapping with links
  const certificationSources = {
    'jaivik-bharat': {
      name: 'Jaivik Bharat (Govt. of India)',
      link: 'https://jaivikbharat.fssai.gov.in/'
    },
    'open-food-facts': {
      name: 'Open Food Facts',
      link: 'https://world.openfoodfacts.org/'
    },
    'usda': {
      name: 'USDA Organic',
      link: 'https://www.usda.gov/topics/organic'
    },
    'india-organic': {
      name: 'India Organic',
      link: 'https://apeda.gov.in/apedawebsite/organic/organic_contents.htm'
    },
    'eu-organic': {
      name: 'EU Organic',
      link: 'https://ec.europa.eu/info/food-farming-fisheries/farming/organic-farming_en'
    },
    'canada-organic': {
      name: 'Canada Organic',
      link: 'https://www.inspection.gc.ca/organic-products'
    },
    'japan-organic': {
      name: 'JAS Organic',
      link: 'https://www.maff.go.jp/e/policies/standard/specific/organic.html'
    }
  };

  // Load recent searches from localStorage
  useEffect(() => {
    const savedSearches = localStorage.getItem('recentOrganicSearches');
    if (savedSearches) {
      setRecentSearches(JSON.parse(savedSearches));
    }
  }, []);

  // Save recent searches to localStorage
  useEffect(() => {
    if (recentSearches.length > 0) {
      localStorage.setItem('recentOrganicSearches', JSON.stringify(recentSearches));
    }
  }, [recentSearches]);

  // Handle image selection with validation
  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setImage(null);
      return;
    }

    // Validate file type
    if (!SUPPORTED_IMAGE_TYPES.includes(file.type)) {
      setError('Unsupported file format. Please use JPG, PNG, GIF, or WEBP.');
      setImage(null);
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setError('File too large. Max size is 5MB.');
      setImage(null);
      return;
    }

    setError('');
    setImage(file);
    
    // Automatically scan if in barcode mode
    if (searchType === 'barcode') {
      await scanBarcode(file);
    }
  };

  // Scan barcode from image file
  const scanBarcode = async (file) => {
    if (!file) return;
    
    setScanStatus('Scanning...');
    setScanResult('');
    setError('');
    setLoading(true);
    
    let imageUrl;
    
    try {
      imageUrl = URL.createObjectURL(file);
      const result = await codeReader.current.decodeFromImageUrl(imageUrl);
      
      if (result) {
        const barcodeValue = result.getText();
        setScanResult(barcodeValue);
        setBarcode(barcodeValue);
        setScanStatus('Barcode detected!');
        
        // Add to recent searches
        if (!recentSearches.includes(barcodeValue)) {
          setRecentSearches(prev => [barcodeValue, ...prev.slice(0, 4)]);
        }
      }
    } catch (error) {
      console.error('Barcode scan error:', error);
      setScanStatus('Scan failed');
      
      const errorMessages = {
        'NotFoundException': 'No barcode found in image',
        'ChecksumException': 'Barcode checksum invalid',
        'FormatException': 'Invalid barcode format'
      };
      
      setError(errorMessages[error.name] || 'Failed to scan barcode. Try a clearer image.');
    } finally {
      setLoading(false);
      // Revoke object URL safely
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }
    }
  };

  const handleSearch = async () => {
    if (
      (searchType === 'text' && !query) || 
      (searchType === 'image' && !image) ||
      (searchType === 'barcode' && !scanResult)
    ) {
      setError(
        searchType === 'text' ? 'Please enter a product name' : 
        searchType === 'image' ? 'Please select an image' : 
        'Please scan or upload a barcode image'
      );
      return;
    }

    setLoading(true);
    setError('');
    setSearchResults([]);
    setSelectedProduct(null);
    setVerificationResult(null);
    
    try {
      let response;
      
      if (searchType === 'text') {
        response = await api.searchProducts(query, barcode);
        if (query && !recentSearches.includes(query)) {
          setRecentSearches(prev => [query, ...prev.slice(0, 4)]);
        }
      } else if (searchType === 'barcode') {
        // Search by scanned barcode
        response = await api.searchProducts('', scanResult);
        if (scanResult && !recentSearches.includes(scanResult)) {
          setRecentSearches(prev => [scanResult, ...prev.slice(0, 4)]);
        }
      } else {
        // Image search
        response = await api.searchByImage(image);
        const extractedText = response.searchQuery;
        if (extractedText && !recentSearches.includes(extractedText)) {
          setRecentSearches(prev => [extractedText, ...prev.slice(0, 4)]);
        }
      }
      
      if (response && response.length > 0) {
        setSearchResults(response);
        if (response.length === 1) {
          handleSelectProduct(response[0]);
        }
      } else {
        setError('No products found. Try a different search.');
      }
    } catch (err) {
      setError(err.message || 'Search failed. Please try again.');
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectProduct = (product) => {
    setSelectedProduct(product);
    setVerificationResult(null);
  };

  const handleVerify = async () => {
    if (!selectedProduct) return;
    
    setLoading(true);
    setError('');
    
    try {
      const verification = await api.verifyProduct(
        image, 
        selectedProduct.barcode
      );
      setVerificationResult(verification);
    } catch (err) {
      setError('Verification failed. Please try again.');
      console.error('Verification error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClearSearch = () => {
    setQuery('');
    setBarcode('');
    setImage(null);
    setSearchResults([]);
    setSelectedProduct(null);
    setVerificationResult(null);
    setError('');
    setScanStatus('');
    setScanResult('');
  };

  const handleRecentSearch = (searchTerm) => {
    // Determine if it's a barcode (numeric) or text
    if (/^\d+$/.test(searchTerm)) {
      setScanResult(searchTerm);
      setBarcode(searchTerm);
      setSearchType('barcode');
    } else {
      setQuery(searchTerm);
      setSearchType('text');
    }
  };

  const chartData = {
    labels: ['Organic', 'Non-Organic'],
    datasets: [{
      data: [
        verificationResult?.organicPercentage || 0, 
        100 - (verificationResult?.organicPercentage || 0)
      ],
      backgroundColor: ['#4CAF50', '#F44336'],
      hoverBackgroundColor: ['#66BB6A', '#EF5350'],
      borderWidth: 0
    }]
  };

  // Get certification display info
  const getCertificationInfo = (source) => {
    return certificationSources[source] || { name: source, link: null };
  };

  const renderSearchResults = () => {
    if (searchResults.length === 0) return null;
    
    return (
      <div className="search-results">
        <h3>Search Results ({searchResults.length})</h3>
        
        {/* Certification banner for scanned products */}
        {searchType === 'barcode' && searchResults.length > 0 && (
          <div className="certification-banner">
            <div className="banner-content">
              <FaCertificate className="cert-icon" />
              <div>
                <h4>Organic Certification Verified!</h4>
                <p>
                  Scanned product is certified organic by: 
                  <span className="cert-source">
                    {getCertificationInfo(searchResults[0].source).name}
                  </span>
                </p>
              </div>
            </div>
          </div>
        )}
        
        <div className="results-grid">
          {searchResults.map((product, index) => (
            <div 
              key={index} 
              className={`result-card ${selectedProduct === product ? 'selected' : ''}`}
              onClick={() => handleSelectProduct(product)}
            >
              <div className="result-header">
                {product.source === 'jaivik-bharat' && (
                  <span className="cert-badge">Govt Certified</span>
                )}
                <h4>{product.name}</h4>
              </div>
              
              {product.brand && <p><strong>Brand:</strong> {product.brand}</p>}
              
              {product.organicPercentage > 0 && (
                <div className="organic-meter">
                  <div 
                    className="meter-fill" 
                    style={{ width: `${product.organicPercentage}%` }}
                  >
                    {product.organicPercentage}%
                  </div>
                </div>
              )}
              
              {product.imageUrl && (
                <img 
                  src={product.imageUrl} 
                  alt={product.name} 
                  className="product-thumbnail"
                />
              )}
              
              <button 
                className="select-btn"
                onClick={() => handleSelectProduct(product)}
              >
                {selectedProduct === product ? 'Selected' : 'Select'}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderVerificationResult = () => {
    if (!verificationResult || !selectedProduct) return null;
    
    return (
      <div className="verification-result">
        <div className="verification-header">
          <h3>
            <FaLeaf className="organic-icon" /> 
            Verification Report
          </h3>
          <div className={`status-badge ${verificationResult.isOrganic ? 'organic' : 'not-organic'}`}>
            {verificationResult.isOrganic ? 'ORGANIC' : 'NOT ORGANIC'}
          </div>
        </div>
        
        <div className="product-details">
          <h4>{selectedProduct.name}</h4>
          {selectedProduct.brand && <p><strong>Brand:</strong> {selectedProduct.brand}</p>}
          {selectedProduct.origin && <p><strong>Origin:</strong> {selectedProduct.origin}</p>}
          
          <div className="verification-metrics">
            <div className="metric">
              <div className="metric-value">{verificationResult.organicPercentage}%</div>
              <div className="metric-label">Organic</div>
            </div>
            
            <div className="metric">
              <div className="metric-value">
                {verificationResult.logoVerified ? '✓' : '✗'}
              </div>
              <div className="metric-label">Logo Verified</div>
            </div>
          </div>
        </div>
        
        <div className="chart-container">
          <Pie data={chartData} />
          <div className="chart-legend">
            <div className="legend-item">
              <div className="color-box organic"></div>
              <span>Organic</span>
            </div>
            <div className="legend-item">
              <div className="color-box non-organic"></div>
              <span>Non-Organic</span>
            </div>
          </div>
        </div>
        
        {verificationResult.isOrganic && verificationResult.sources && verificationResult.sources.length > 0 && (
          <div className="certification-sources">
            <h4><FaCertificate /> Certified Organic By:</h4>
            <div className="source-list">
              {verificationResult.sources.map((source, idx) => {
                const certInfo = getCertificationInfo(source);
                return (
                  <div key={idx} className="source-item">
                    {certInfo.link ? (
                      <a 
                        href={certInfo.link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="cert-link"
                      >
                        {certInfo.name} <FaExternalLinkAlt className="link-icon" />
                      </a>
                    ) : (
                      <span>{certInfo.name}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
        
        {verificationResult.imageUrl && (
          <div className="verified-image">
            <h4>Verified Image</h4>
            <img 
              src={verificationResult.imageUrl} 
              alt="Verified" 
              className="verified-thumbnail"
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="organic-app">
      <header className="app-header">
        <h1><FaLeaf className="header-icon" /> Organic Product Traceability</h1>
        <p>Verify the authenticity of organic products</p>
      </header>
      
      <div className="search-container">
        <div className="search-type-selector">
          <button 
            className={`type-btn ${searchType === 'text' ? 'active' : ''}`}
            onClick={() => setSearchType('text')}
          >
            <FaSearch /> Text Search
          </button>
          <button 
            className={`type-btn ${searchType === 'image' ? 'active' : ''}`}
            onClick={() => setSearchType('image')}
          >
            <FaImage /> Image Search
          </button>
          <button 
            className={`type-btn ${searchType === 'barcode' ? 'active' : ''}`}
            onClick={() => setSearchType('barcode')}
          >
            <FaBarcode /> Barcode Scan
          </button>
        </div>
        
        <div className="search-controls">
          {searchType === 'text' ? (
            <>
              <div className="input-group">
                <input
                  type="text"
                  placeholder="Search by product name..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  disabled={loading}
                />
                <button 
                  className="clear-btn"
                  onClick={() => setQuery('')}
                >
                  <FaTimes />
                </button>
              </div>
              
              <div className="input-group">
                <input
                  type="text"
                  placeholder="Or enter barcode..."
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  disabled={loading}
                />
                <span className="input-icon">
                  <FaBarcode />
                </span>
              </div>
            </>
          ) : searchType === 'barcode' ? (
            <div className="barcode-upload">
              <label className="upload-label">
                {image ? 'Change Barcode Image' : 'Upload Barcode Image'}
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.gif"
                  onChange={handleImageChange}
                  disabled={loading}
                  hidden
                />
                <FaCamera className="camera-icon" />
              </label>
              
              {image && (
                <div className="image-preview">
                  <img 
                    src={URL.createObjectURL(image)} 
                    alt="Barcode preview" 
                  />
                  <button 
                    className="clear-btn"
                    onClick={() => {
                      setImage(null);
                      setScanResult('');
                      setScanStatus('');
                    }}
                  >
                    <FaTimes />
                  </button>
                </div>
              )}
              
              <div className="scan-status">
                {scanStatus && <span className="status-text">{scanStatus}</span>}
                {scanResult && (
                  <div className="barcode-result">
                    <strong>Scanned Barcode:</strong> {scanResult}
                  </div>
                )}
              </div>
              
              <div className="format-info">
                Supported formats: JPG, PNG, WEBP, GIF (max 5MB)
              </div>
            </div>
          ) : (
            <div className="image-upload">
              <label className="upload-label">
                {image ? 'Change Image' : 'Select Product Image/Logo'}
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.gif"
                  onChange={handleImageChange}
                  disabled={loading}
                  hidden
                />
              </label>
              
              {image && (
                <div className="image-preview">
                  <img 
                    src={URL.createObjectURL(image)} 
                    alt="Preview" 
                  />
                  <button 
                    className="clear-btn"
                    onClick={() => setImage(null)}
                  >
                    <FaTimes />
                  </button>
                </div>
              )}
              
              <div className="format-info">
                Supported formats: JPG, PNG, WEBP, GIF (max 5MB)
              </div>
            </div>
          )}
          
          <div className="search-actions">
            <button 
              className="search-btn"
              onClick={handleSearch} 
              disabled={
                loading || 
                (searchType === 'text' && !query && !barcode) || 
                (searchType === 'image' && !image) ||
                (searchType === 'barcode' && !scanResult)
              }
            >
              {loading ? 'Searching...' : 'Search Products'}
            </button>
            
            <button 
              className="clear-btn"
              onClick={handleClearSearch}
            >
              Clear Search
            </button>
          </div>
        </div>
        
        {recentSearches.length > 0 && (
          <div className="recent-searches">
            <h4>Recent Searches:</h4>
            <div className="tags">
              {recentSearches.map((term, idx) => (
                <span 
                  key={idx} 
                  className="search-tag"
                  onClick={() => handleRecentSearch(term)}
                >
                  {term}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
      
      {error && <div className="error-message">{error}</div>}
      
      {renderSearchResults()}
      
      {selectedProduct && !verificationResult && (
        <div className="verification-prompt">
          <div className="selected-product">
            <h4>Selected Product: {selectedProduct.name}</h4>
            <button 
              className="verify-btn"
              onClick={handleVerify}
              disabled={loading}
            >
              <FaChartPie /> Verify Organic Status
            </button>
          </div>
        </div>
      )}
      
      {renderVerificationResult()}
      
      <footer className="app-footer">
        <p>Organic verification powered by multiple certification sources</p>
        <div className="cert-logos">
          <span>USDA Organic</span>
          <span>India Organic</span>
          <span>Jaivik Bharat</span>
          <span>Open Food Facts</span>
        </div>
      </footer>
    </div>
  );
};

export default ProductSearch;