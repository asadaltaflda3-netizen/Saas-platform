-- Multi-Tenant SaaS Platform Database Schema
-- PostgreSQL Schema with Normalized Structure

-- Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    avatar_url TEXT,
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Workspaces Table
CREATE TABLE workspaces (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    slug VARCHAR(255) UNIQUE NOT NULL,
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    is_active BOOLEAN DEFAULT true,
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Workspace Members Table (for role-based access)
CREATE TABLE workspace_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('owner', 'admin', 'editor', 'viewer')),
    invited_by UUID REFERENCES users(id),
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(workspace_id, user_id)
);

-- Apps Table
CREATE TABLE apps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    slug VARCHAR(255) NOT NULL,
    config JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(workspace_id, slug)
);

-- App Versions Table (Immutable Version History)
CREATE TABLE app_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    app_id UUID NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL,
    config JSONB NOT NULL,
    diff_summary JSONB,
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB DEFAULT '{}',
    UNIQUE(app_id, version_number)
);

-- App Snapshots Table (Manual Restore Points)
CREATE TABLE app_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    app_id UUID NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    version_id UUID NOT NULL REFERENCES app_versions(id),
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- App Branches Table (For Version Branching)
CREATE TABLE app_branches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    app_id UUID NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    base_version_id UUID NOT NULL REFERENCES app_versions(id),
    current_version_id UUID REFERENCES app_versions(id),
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    UNIQUE(app_id, name)
);

-- User Sessions Table (for JWT management)
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_accessed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ip_address INET,
    user_agent TEXT
);

-- Audit Log Table (for tracking changes)
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    workspace_id UUID REFERENCES workspaces(id),
    app_id UUID REFERENCES apps(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    old_values JSONB,
    new_values JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ip_address INET,
    user_agent TEXT
);

-- Indexes for Performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_active ON users(is_active);

CREATE INDEX idx_workspaces_owner ON workspaces(owner_id);
CREATE INDEX idx_workspaces_slug ON workspaces(slug);
CREATE INDEX idx_workspaces_active ON workspaces(is_active);

CREATE INDEX idx_workspace_members_workspace ON workspace_members(workspace_id);
CREATE INDEX idx_workspace_members_user ON workspace_members(user_id);
CREATE INDEX idx_workspace_members_role ON workspace_members(role);

CREATE INDEX idx_apps_workspace ON apps(workspace_id);
CREATE INDEX idx_apps_slug ON apps(slug);
CREATE INDEX idx_apps_active ON apps(is_active);
CREATE INDEX idx_apps_created_by ON apps(created_by);

CREATE INDEX idx_app_versions_app ON app_versions(app_id);
CREATE INDEX idx_app_versions_created_at ON app_versions(created_at);
CREATE INDEX idx_app_versions_version ON app_versions(app_id, version_number);

CREATE INDEX idx_app_snapshots_app ON app_snapshots(app_id);
CREATE INDEX idx_app_snapshots_created_at ON app_snapshots(created_at);

CREATE INDEX idx_app_branches_app ON app_branches(app_id);
CREATE INDEX idx_app_branches_active ON app_branches(is_active);

CREATE INDEX idx_user_sessions_user ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_token ON user_sessions(token_hash);
CREATE INDEX idx_user_sessions_expires ON user_sessions(expires_at);

CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_workspace ON audit_logs(workspace_id);
CREATE INDEX idx_audit_logs_app ON audit_logs(app_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- Triggers for Updated At
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_workspaces_updated_at BEFORE UPDATE ON workspaces
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_apps_updated_at BEFORE UPDATE ON apps
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) for Multi-Tenant Isolation
ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE workspace_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE apps ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_branches ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY workspace_policy ON workspaces
    FOR ALL TO authenticated_user
    USING (owner_id = current_setting('app.current_user_id')::uuid OR
           id IN (
               SELECT workspace_id FROM workspace_members 
               WHERE user_id = current_setting('app.current_user_id')::uuid
           ));

CREATE POLICY workspace_member_policy ON workspace_members
    FOR ALL TO authenticated_user
    USING (user_id = current_setting('app.current_user_id')::uuid OR
           workspace_id IN (
               SELECT id FROM workspaces 
               WHERE owner_id = current_setting('app.current_user_id')::uuid
           ));

CREATE POLICY app_policy ON apps
    FOR ALL TO authenticated_user
    USING (workspace_id IN (
        SELECT id FROM workspaces 
        WHERE owner_id = current_setting('app.current_user_id')::uuid OR
              id IN (
                  SELECT workspace_id FROM workspace_members 
                  WHERE user_id = current_setting('app.current_user_id')::uuid
              )
    ));

-- Functions for Common Operations
CREATE OR REPLACE FUNCTION get_user_workspaces(p_user_id UUID)
RETURNS TABLE (
    id UUID,
    name VARCHAR(255),
    description TEXT,
    slug VARCHAR(255),
    role VARCHAR(20),
    is_owner BOOLEAN
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        w.id,
        w.name,
        w.description,
        w.slug,
        COALESCE(wm.role, 'owner') as role,
        (w.owner_id = p_user_id) as is_owner
    FROM workspaces w
    LEFT JOIN workspace_members wm ON w.id = wm.workspace_id AND wm.user_id = p_user_id
    WHERE w.owner_id = p_user_id OR wm.user_id = p_user_id
    ORDER BY w.updated_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION get_workspace_apps(p_workspace_id UUID, p_user_id UUID)
RETURNS TABLE (
    id UUID,
    name VARCHAR(255),
    description TEXT,
    slug VARCHAR(255),
    config JSONB,
    is_active BOOLEAN,
    created_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        a.id,
        a.name,
        a.description,
        a.slug,
        a.config,
        a.is_active,
        a.created_at,
        a.updated_at
    FROM apps a
    JOIN workspaces w ON a.workspace_id = w.id
    LEFT JOIN workspace_members wm ON w.id = wm.workspace_id AND wm.user_id = p_user_id
    WHERE a.workspace_id = p_workspace_id 
      AND (w.owner_id = p_user_id OR wm.user_id = p_user_id)
    ORDER BY a.updated_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Initial Data
INSERT INTO users (id, email, password_hash, first_name, last_name) VALUES
('550e8400-e29b-41d4-a716-446655440000', 'admin@example.com', '$2b$10$example_hash', 'Admin', 'User');

-- Create default workspace for admin
INSERT INTO workspaces (id, name, description, slug, owner_id) VALUES
('650e8400-e29b-41d4-a716-446655440001', 'Default Workspace', 'Default workspace for admin user', 'default-workspace', '550e8400-e29b-41d4-a716-446655440000');
