import React from 'react';
import { createRoot } from 'react-dom/client';
import { PopupApp } from './PopupApp';
import '../styles.css';
import { ThemeProvider } from '../common/ThemeContext';
import { AuthProvider } from '../common/AuthContext';

const el = document.getElementById('root')!;
const root = createRoot(el);
root.render(
  <AuthProvider>
    <ThemeProvider>
      <PopupApp />
    </ThemeProvider>
  </AuthProvider>
);
