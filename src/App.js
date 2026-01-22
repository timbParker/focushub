import React from 'react';
import './App.css';
import { router } from './router';  
import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from './context/authcontext';
import { ThemeProvider } from './context/ThemeContext';
import { TimerProvider } from './context/TimerContext';

function App() {
  return (
    <div className="App">
      <ThemeProvider>
        <AuthProvider>
          <TimerProvider>
            <RouterProvider router={router} />
          </TimerProvider>
        </AuthProvider>
      </ThemeProvider>
    </div>
  );
}

export default App;
