import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { 
  Plus, 
  Building2, 
  Layers, 
  Activity, 
  TrendingUp, 
  Users,
  Search,
  MoreVertical,
  ArrowUpRight,
  Star
} from 'lucide-react';
import { RootState, AppDispatch } from '../store';
import { fetchWorkspaces } from '../store/slices/workspaceSlice';
import { openModal } from '../store/slices/uiSlice';
import { 
  Button, 
  Card, 
  CardBody, 
  StatsCard, 
  Avatar, 
  Badge, 
  Input,
  LoadingSkeleton,
  CardSkeleton
} from '../components/ui';
import { formatDate, timeAgo } from '../lib/utils';

export const Dashboard: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { workspaces, isLoading } = useSelector((state: RootState) => state.workspace);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    dispatch(fetchWorkspaces());
  }, [dispatch]);

  const filteredWorkspaces = workspaces.filter(workspace =>
    workspace.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    workspace.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateWorkspace = () => {
    dispatch(openModal('createWorkspace'));
  };

  const handleWorkspaceClick = (workspaceId: string) => {
    navigate(`/workspace/${workspaceId}`);
  };

  const recentWorkspaces = workspaces.slice(0, 3);
  const totalApps = workspaces.reduce((total, workspace) => total + (workspace.members?.length || 0), 0);
  const totalMembers = workspaces.reduce((total, workspace) => total + (workspace.members?.length || 0), 0);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard</h1>
            <p className="text-gray-600">Loading your workspaces...</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <CardSkeleton key={index} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard</h1>
              <p className="text-gray-600">Welcome back! Here's what's happening with your workspaces.</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search workspaces..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
              <Button
                onClick={handleCreateWorkspace}
                icon={<Plus className="h-4 w-4" />}
              >
                New Workspace
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Workspaces"
            value={workspaces.length}
            change={{ value: 12, type: 'increase' }}
            icon={<Building2 className="h-6 w-6" />}
          />
          <StatsCard
            title="Total Applications"
            value={totalApps}
            change={{ value: 8, type: 'increase' }}
            icon={<Layers className="h-6 w-6" />}
          />
          <StatsCard
            title="Team Members"
            value={totalMembers}
            change={{ value: 5, type: 'increase' }}
            icon={<Users className="h-6 w-6" />}
          />
          <StatsCard
            title="Active Projects"
            value={filteredWorkspaces.length}
            icon={<Activity className="h-6 w-6" />}
            variant="gradient"
          />
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">Quick Actions</h2>
            <Button variant="ghost" size="sm">
              View All
              <ArrowUpRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="hover:shadow-lg cursor-pointer">
              <CardBody className="text-center">
                <div className="p-4 bg-primary/10 rounded-xl w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                  <Plus className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold">Create Workspace</h3>
                <p className="text-sm text-gray-600">Set up a new workspace</p>
              </CardBody>
            </Card>
            <Card className="hover:shadow-lg cursor-pointer">
              <CardBody className="text-center">
                <div className="p-4 bg-green-100 rounded-xl w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                  <Users className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="font-semibold">Invite Members</h3>
                <p className="text-sm text-gray-600">Add team members</p>
              </CardBody>
            </Card>
            <Card className="hover:shadow-lg cursor-pointer">
              <CardBody className="text-center">
                <div className="p-4 bg-purple-100 rounded-xl w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                  <TrendingUp className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="font-semibold">View Analytics</h3>
                <p className="text-sm text-gray-600">Track performance</p>
              </CardBody>
            </Card>
            <Card className="hover:shadow-lg cursor-pointer">
              <CardBody className="text-center">
                <div className="p-4 bg-orange-100 rounded-xl w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                  <Activity className="h-8 w-8 text-orange-600" />
                </div>
                <h3 className="font-semibold">Settings</h3>
                <p className="text-sm text-gray-600">Manage preferences</p>
              </CardBody>
            </Card>
          </div>
        </div>

        {/* Recent Workspaces */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Recent Workspaces</h2>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2z" />
                  </svg>
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
              </div>
              <span className="text-sm text-gray-500">
                {filteredWorkspaces.length} workspaces
              </span>
            </div>
          </div>

          {filteredWorkspaces.length === 0 ? (
            <div className="text-center py-12">
              <div className="p-6 bg-gray-100 rounded-full w-24 h-24 mx-auto mb-4 flex items-center justify-center">
                <Building2 className="h-12 w-12 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {searchQuery ? 'No workspaces found' : 'No workspaces yet'}
              </h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                {searchQuery 
                  ? 'Try adjusting your search terms or browse all workspaces.'
                  : 'Create your first workspace to get started with your team collaboration platform.'
                }
              </p>
              {!searchQuery && (
                <Button
                  onClick={handleCreateWorkspace}
                  icon={<Plus className="h-4 w-4" />}
                  size="lg"
                >
                  Create Your First Workspace
                </Button>
              )}
            </div>
          ) : (
            <div className={
              viewMode === 'grid' 
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                : 'space-y-4'
            }>
              {filteredWorkspaces.map((workspace) => (
                <Card 
                  key={workspace.id}
                  className="hover:shadow-xl cursor-pointer transition-all duration-300 group"
                  onClick={() => handleWorkspaceClick(workspace.id)}
                >
                  <CardBody>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="p-3 bg-primary/10 rounded-xl">
                          <Building2 className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary transition-colors">
                            {workspace.name}
                          </h3>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge variant="info" size="sm">
                              {workspace.members?.length || 0} members
                            </Badge>
                            <Badge variant="success" size="sm">
                              Active
                            </Badge>
                          </div>
                        </div>
                      </div>
                      </div>
                      <button className="text-gray-400 hover:text-gray-600 transition-colors">
                        <MoreVertical className="h-5 w-5" />
                      </button>
                    </div>
                    
                    {workspace.description && (
                      <p className="text-gray-600 mb-4 line-clamp-2">
                        {workspace.description}
                      </p>
                    )}
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span>Created {formatDate(workspace.created_at)}</span>
                        <span>•</span>
                        <span>Updated {timeAgo(workspace.updated_at)}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-yellow-500 fill="currentColor" />
                        <span className="text-sm text-gray-500">4.8</span>
                      </div>
                    </div>
                  </CardBody>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
