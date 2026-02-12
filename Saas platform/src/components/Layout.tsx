import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  Building2,
  Home,
  Settings,
  Users,
  LogOut,
  Menu,
  X,
  Plus,
  Layers,
} from 'lucide-react';
import { RootState, AppDispatch } from '../store';
import { useAuth } from '../hooks/useAuth';
import { toggleSidebar } from '../store/slices/uiSlice';
import { clearCurrentWorkspace } from '../store/slices/workspaceSlice';
import { clearCurrentApp } from '../store/slices/appSlice';
import { clearVersions } from '../store/slices/versionSlice';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { sidebarOpen } = useSelector((state: RootState) => state.ui);
  const { currentWorkspace } = useSelector((state: RootState) => state.workspace);

  const handleWorkspaceSwitch = () => {
    dispatch(clearCurrentWorkspace());
    dispatch(clearCurrentApp());
    dispatch(clearVersions());
    navigate('/dashboard');
  };

  const handleLogout = () => {
    logout();
  };

  const navigation = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: Home,
      current: location.pathname === '/dashboard',
    },
  ];

  const workspaceNavigation = currentWorkspace
    ? [
        {
          name: 'Apps',
          href: `/workspace/${currentWorkspace.id}`,
          icon: Layers,
          current: location.pathname.startsWith(`/workspace/${currentWorkspace.id}`) && 
                   !location.pathname.includes('/versions'),
        },
        {
          name: 'Settings',
          href: `/workspace/${currentWorkspace.id}/settings`,
          icon: Settings,
          current: location.pathname.includes('/settings'),
        },
      ]
    : [];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-16'} bg-white shadow-lg transition-all duration-300 flex flex-col`}>
        {/* Header */}
        <div className="p-4 border-b">
          <div className="flex items-center justify-between">
            <div className={`flex items-center ${!sidebarOpen && 'justify-center'}`}>
              <Building2 className="h-8 w-8 text-primary" />
              {sidebarOpen && (
                <span className="ml-2 text-xl font-semibold text-gray-900">
                  SaaS Platform
                </span>
              )}
            </div>
            <button
              onClick={() => dispatch(toggleSidebar())}
              className="p-1 rounded-md hover:bg-gray-100"
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2 py-4 space-y-2">
          {/* Main Navigation */}
          <div className="space-y-1">
            {navigation.map((item) => (
              <button
                key={item.name}
                onClick={() => navigate(item.href)}
                className={`w-full flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors ${
                  item.current
                    ? 'bg-primary text-white'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <item.icon className="h-5 w-5" />
                {sidebarOpen && <span className="ml-3">{item.name}</span>}
              </button>
            ))}
          </div>

          {/* Workspace Navigation */}
          {currentWorkspace && (
            <>
              {sidebarOpen && (
                <div className="px-2 py-2">
                  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    {currentWorkspace.name}
                  </div>
                </div>
              )}
              <div className="space-y-1">
                {workspaceNavigation.map((item) => (
                  <button
                    key={item.name}
                    onClick={() => navigate(item.href)}
                    className={`w-full flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors ${
                      item.current
                        ? 'bg-primary text-white'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                  >
                    <item.icon className="h-5 w-5" />
                    {sidebarOpen && <span className="ml-3">{item.name}</span>}
                  </button>
                ))}
              </div>
            </>
          )}
        </nav>

        {/* User Menu */}
        <div className="border-t p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
                <span className="text-white text-sm font-medium">
                  {user?.first_name?.[0]}{user?.last_name?.[0]}
                </span>
              </div>
            </div>
            {sidebarOpen && (
              <div className="ml-3 flex-1">
                <p className="text-sm font-medium text-gray-900">
                  {user?.first_name} {user?.last_name}
                </p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>
            )}
          </div>
          {sidebarOpen && (
            <div className="mt-3 space-y-1">
              <button
                onClick={handleWorkspaceSwitch}
                className="w-full flex items-center px-2 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-md"
              >
                <Building2 className="h-4 w-4" />
                <span className="ml-2">Switch Workspace</span>
              </button>
              <button
                onClick={handleLogout}
                className="w-full flex items-center px-2 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md"
              >
                <LogOut className="h-4 w-4" />
                <span className="ml-2">Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
