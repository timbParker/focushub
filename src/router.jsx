import React from 'react';
import { createBrowserRouter } from 'react-router-dom';
import AuthCard from './components/auth';
import SignupSucc from './components/signupsucc';
import Dashboard from './components/dashboard';
import Archive from './components/Archive';
import Inbox from './components/inbox';
import ProtectedRoute from './components/ProtectedRoute';

export const router = createBrowserRouter([
    {
        path: '/',
        element: <AuthCard />
    },
    {
        path: '/signup-success',
        element: (
            <ProtectedRoute>
                <SignupSucc />
            </ProtectedRoute>
        )
    },
    {
        path: '/login-success',
        element: (
            <ProtectedRoute>
                <Dashboard />
            </ProtectedRoute>
        )
    },
    {
        path: '/archive',
        element: (
            <ProtectedRoute>
                <Archive />
            </ProtectedRoute>
        )
    },
    {
        path: '/inbox',
        element: (
            <ProtectedRoute>
                <Inbox />
            </ProtectedRoute>
        )
    }
])