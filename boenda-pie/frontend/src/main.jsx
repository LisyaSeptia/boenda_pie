import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Titik awal (entry point) aplikasi React: merender komponen App ke elemen #root di index.html
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
