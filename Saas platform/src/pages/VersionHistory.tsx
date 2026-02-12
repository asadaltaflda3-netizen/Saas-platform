import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ArrowLeft, GitBranch, Save, Eye, GitCompare } from 'lucide-react';
import { RootState, AppDispatch } from '../store';
import { fetchApp } from '../store/slices/appSlice';
import { 
  fetchVersions, 
  createSnapshot, 
  compareVersions,
  setCurrentVersion 
} from '../store/slices/versionSlice';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const VersionHistory: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { workspaceId, appId } = useParams<{ workspaceId: string; appId: string }>();
  const { currentApp } = useSelector((state: RootState) => state.app);
  const { 
    versions, 
    snapshots, 
    comparison, 
    isLoading 
  } = useSelector((state: RootState) => state.version);
  
  const [selectedVersions, setSelectedVersions] = useState<string[]>([]);
  const [snapshotName, setSnapshotName] = useState('');

  useEffect(() => {
    if (appId) {
      dispatch(fetchApp(appId));
      dispatch(fetchVersions({ appId, limit: 50 }));
    }
  }, [appId, dispatch]);

  const handleVersionSelect = (versionId: string) => {
    setSelectedVersions(prev => 
      prev.includes(versionId) 
        ? prev.filter(id => id !== versionId)
        : [...prev, versionId]
    );
  };

  const handleCompare = () => {
    if (selectedVersions.length === 2) {
      dispatch(compareVersions({ versionId1: selectedVersions[0], versionId2: selectedVersions[1] }));
    }
  };

  const handleCreateSnapshot = async () => {
    if (snapshotName.trim() && appId) {
      try {
        await dispatch(createSnapshot({ app_id: appId, snapshot_name: snapshotName })).unwrap();
        setSnapshotName('');
      } catch (error) {
        console.error('Failed to create snapshot:', error);
      }
    }
  };

  const handleVersionClick = (versionId: string) => {
    dispatch(setCurrentVersion(versions.find(v => v.id === versionId) || null));
  };

  const handleBack = () => {
    navigate(`/workspace/${workspaceId}/app/${appId}`);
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
          <div className="flex items-center space-x-4">
            <button
              onClick={handleBack}
              className="btn-ghost btn-sm flex items-center"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to App
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Version History</h1>
              <p className="text-gray-600">{currentApp.name}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <input
              type="text"
              placeholder="Snapshot name..."
              value={snapshotName}
              onChange={(e) => setSnapshotName(e.target.value)}
              className="input mr-3"
            />
            <button
              onClick={handleCreateSnapshot}
              disabled={!snapshotName.trim()}
              className="btn-primary btn-sm flex items-center"
            >
              <Save className="h-4 w-4 mr-2" />
              Create Snapshot
            </button>
          </div>
        </div>
      </div>

      {/* Comparison View */}
      {comparison && (
        <div className="mb-8">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Version Comparison</h2>
              <button
                onClick={() => dispatch({ type: 'version/clearComparison' })}
                className="btn-ghost btn-sm"
              >
                Close
              </button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Version {comparison.version1.version_number}</h3>
                <div className="bg-gray-100 p-3 rounded text-sm">
                  <pre>{JSON.stringify(comparison.version1.config, null, 2)}</pre>
                </div>
              </div>
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Version {comparison.version2.version_number}</h3>
                <div className="bg-gray-100 p-3 rounded text-sm">
                  <pre>{JSON.stringify(comparison.version2.config, null, 2)}</pre>
                </div>
              </div>
            </div>
            {comparison.diff && Object.keys(comparison.diff).length > 0 && (
              <div className="mt-4">
                <h4 className="font-medium text-gray-900 mb-2">Changes</h4>
                <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                  <pre className="text-sm">{JSON.stringify(comparison.diff, null, 2)}</pre>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Version Selection Bar */}
      {selectedVersions.length > 0 && (
        <div className="mb-6 card p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Selected:</span>
              {selectedVersions.map(versionId => {
                const version = versions.find(v => v.id === versionId);
                return version ? (
                  <span key={versionId} className="bg-blue-100 text-blue-800 px-2 py-1 text-xs rounded-full mr-2">
                    v{version.version_number}
                  </span>
                ) : null;
              })}
            </div>
            {selectedVersions.length === 2 && (
              <button
                onClick={handleCompare}
                className="btn-primary btn-sm flex items-center"
              >
                <GitCompare className="h-4 w-4 mr-2" />
                Compare
              </button>
            )}
          </div>
        </div>
      )}

      {/* Versions List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Versions */}
        <div className="lg:col-span-2">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">All Versions</h2>
          <div className="space-y-3">
            {versions.map((version) => (
              <div
                key={version.id}
                className={`card p-4 cursor-pointer transition-all ${
                  selectedVersions.includes(version.id) ? 'ring-2 ring-blue-500' : ''
                }`}
                onClick={() => handleVersionSelect(version.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={selectedVersions.includes(version.id)}
                      onChange={() => {}}
                      className="rounded"
                    />
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">Version {version.version_number}</span>
                        {version.is_snapshot && (
                          <span className="bg-blue-100 text-blue-800 px-2 py-1 text-xs rounded-full">
                            Snapshot
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-gray-600">
                        {new Date(version.created_at).toLocaleDateString()}
                      </div>
                      {version.change_summary && (
                        <div className="text-sm text-gray-500 mt-1">
                          {version.change_summary}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleVersionClick(version.id);
                      }}
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Snapshots */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Snapshots</h2>
          <div className="space-y-3">
            {snapshots.map((snapshot) => (
              <div key={snapshot.id} className="card p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center space-x-2">
                      <GitBranch className="h-4 w-4 text-blue-600" />
                      <span className="font-medium">{snapshot.snapshot_name}</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      Version {snapshot.version_number} • {new Date(snapshot.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <button className="text-blue-600 hover:text-blue-800 text-sm">
                    Restore
                  </button>
                </div>
              </div>
            ))}
            {snapshots.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <GitBranch className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No snapshots created yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
