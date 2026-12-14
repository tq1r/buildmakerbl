import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { BuildProvider } from './state/BuildContext';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BuildProvider>
      <App />
    </BuildProvider>
  </React.StrictMode>,
);
