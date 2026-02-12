import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Plus, Layers, Search, MoreHorizontal } from 'lucide-react';
import { RootState, AppDispatch } from '../store';
import { fetchWorkspace, setCurrentWorkspace } from '../store/slices/workspaceSlice';
import { fetchApps } from '../store/slices/appSlice';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const WorkspaceDetail: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<'all' | 'active' | 'archived'>('all');

  const { currentWorkspace, isLoading: workspaceLoading } = useSelector((state: RootState) => state.workspace);
  const { apps, isLoading: appsLoading, stats } = useSelector((state: RootState) => state.app);

  useEffect(() => {
    if (workspaceId) {
      dispatch(fetchWorkspace(workspaceId));
      dispatch(fetchApps({ workspaceId, status: statusFilter === 'all' ? undefined : statusFilter }));
      dispatch(setCurrentWorkspace(currentWorkspace));
    }
  }, [workspaceId, statusFilter, dispatch]);

  useEffect(() => {
    if (currentWorkspace && currentWorkspace.id !== workspaceId) {
      dispatch(setCurrentWorkspace(currentWorkspace));
    }
  }, [currentWorkspace, workspaceId, dispatch]);

  const filteredApps = apps.filter(app =>
    app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    app.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateApp = () => {
    navigate(`/workspace/${workspaceId}/app/new`);
  };

  const handleAppClick = (appId: string) => {
    navigate(`/workspace/${workspaceId}/app/${appId}`);
  };

  if (workspaceLoading || !currentWorkspace) {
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
            <h1 className="text-3xl font-bold text-gray-900">{currentWorkspace.name}</h1>
            {currentWorkspace.description && (
              <p className="mt-2 text-gray-600">{currentWorkspace.description}</p>
            )}
          </div>
          <button
            onClick={handleCreateApp}
            className="btn-primary btn-md flex items-center"
          >
            <Plus className="h-4 w-4 mr-2" />
            New App
          </button>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Layers className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Apps</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
            </div>
          </div>
          
          <div className="card p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Layers className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active</p>
                <p className="text-2xl font-bold text-gray-900">{stats.active}</p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Layers className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Archived</p>
                <p className="text-2xl font-bold text-gray-900">{stats.archived}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search apps..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-10"
            />
          </div>
        </div>
        
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as any)}
          className="select w-full sm:w-auto"
        >
          <option value="all">All Apps</option>
          <option value="active">Active</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Apps Grid */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Applications</h2>
        
        {appsLoading ? (
          <div className="flex items-center justify-center h-64">
            <LoadingSpinner size="lg" />
          </div>
        ) : filteredApps.length === 0 ? (
          <div className="text-center py-12">
            <Layers className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchQuery ? 'No apps found' : 'No apps yet'}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchQuery 
                ? 'Try adjusting your search terms'
                : 'Create your first app to get started'
              }
            </p>
            {!searchQuery && (
              <button
                onClick={handleCreateApp}
                className="btn-primary btn-md"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create App
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredApps.map((app) => (
              <div
                key={app.id}
                onClick={() => handleAppClick(app.id)}
                className="card p-6 cursor-pointer hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Layers className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      app.status === 'active' 
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {app.status}
                    </span>
                    <button className="p-1 hover:bg-gray-100 rounded">
                      <MoreHorizontal className="h-4 w-4 text-gray-400" />
                    </button>
                  </div>
                </div>
                
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {app.name}
                </h3>
                
                {app.description && (
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {app.description}
                  </p>
                )}
                
                <div className="flex items-center text-xs text-gray-500">
                  <span>Updated {new Date(app.updated_at).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
