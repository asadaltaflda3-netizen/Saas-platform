import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Plus, History, GitBranch, Save } from 'lucide-react';
import { RootState, AppDispatch } from '../store';
import { fetchApp, setCurrentApp } from '../store/slices/appSlice';
import { fetchVersions, createVersion } from '../store/slices/versionSlice';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const AppDetail: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { workspaceId, appId } = useParams<{ workspaceId: string; appId: string }>();
  const { currentApp, isLoading } = useSelector((state: RootState) => state.app);
  const { versions } = useSelector((state: RootState) => state.version);

  useEffect(() => {
    if (appId) {
      dispatch(fetchApp(appId));
      dispatch(fetchVersions({ appId }));
      dispatch(setCurrentApp(currentApp));
    }
  }, [appId, dispatch]);

  const handleCreateVersion = () => {
    if (currentApp) {
      navigate(`/workspace/${workspaceId}/app/${appId}/versions`);
    }
  };

  const handleVersionHistory = () => {
    navigate(`/workspace/${workspaceId}/app/${appId}/versions`);
  };

  if (isLoading || !currentApp) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{currentApp.name}</h1>
            <p className="mt-2 text-gray-600">
              {currentApp.description || 'Application configuration and management'}
            </p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={handleVersionHistory}
              className="btn-secondary btn-md flex items-center"
            >
              <History className="h-4 w-4 mr-2" />
              Version History
            </button>
            <button
              onClick={handleCreateVersion}
              className="btn-primary btn-md flex items-center"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Version
            </button>
          </div>
        </div>
      </div>

      {/* App Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Current Configuration */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Current Configuration</h2>
          <div className="card p-6">
            <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm overflow-x-auto">
              <pre>{JSON.stringify(currentApp.config, null, 2)}</pre>
            </div>
            <div className="mt-4 flex space-x-3">
              <button className="btn-secondary btn-sm flex items-center">
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </button>
              <button className="btn-outline btn-sm">
                Reset
              </button>
            </div>
          </div>
        </div>

        {/* Version History */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Versions</h2>
          <div className="space-y-3">
            {versions.slice(0, 5).map((version) => (
              <div key={version.id} className="card p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">Version {version.version_number}</div>
                    <div className="text-sm text-gray-600">
                      {new Date(version.created_at).toLocaleDateString()}
                    </div>
                    {version.change_summary && (
                      <div className="text-sm text-gray-500 mt-1">
                        {version.change_summary}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    {version.is_snapshot && (
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 text-xs rounded-full">
                        Snapshot
                      </span>
                    )}
                    <button className="text-blue-600 hover:text-blue-800 text-sm">
                      View
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {versions.length > 5 && (
            <button
              onClick={handleVersionHistory}
              className="btn-outline btn-md w-full mt-4"
            >
              View All Versions ({versions.length})
            </button>
          )}
        </div>
      </div>

      {/* App Settings */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">App Settings</h2>
        <div className="card p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="label">Status</label>
              <select className="select" defaultValue={currentApp.status}>
                <option value="active">Active</option>
                <option value="archived">Archived</option>
                <option value="deleted">Deleted</option>
              </select>
            </div>
            <div>
              <label className="label">Description</label>
              <textarea
                className="textarea"
                rows={3}
                defaultValue={currentApp.description || ''}
                placeholder="App description..."
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
