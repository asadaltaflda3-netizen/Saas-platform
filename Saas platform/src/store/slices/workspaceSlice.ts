import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Workspace, CreateWorkspaceRequest, WorkspaceMember } from '../../types';
import { api } from '../../lib/api';

interface WorkspaceState {
  workspaces: Workspace[];
  currentWorkspace: Workspace | null;
  members: WorkspaceMember[];
  isLoading: boolean;
  error: string | null;
}

const initialState: WorkspaceState = {
  workspaces: [],
  currentWorkspace: null,
  members: [],
  isLoading: false,
  error: null,
};

// Async thunks
export const fetchWorkspaces = createAsyncThunk(
  'workspace/fetchWorkspaces',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.getWorkspaces();
      return response.workspaces;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchWorkspace = createAsyncThunk(
  'workspace/fetchWorkspace',
  async (workspaceId: string, { rejectWithValue }) => {
    try {
      const response = await api.getWorkspace(workspaceId);
      return response.workspace;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const createWorkspace = createAsyncThunk(
  'workspace/createWorkspace',
  async (workspaceData: CreateWorkspaceRequest, { rejectWithValue }) => {
    try {
      const response = await api.createWorkspace(workspaceData);
      return response.workspace;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateWorkspace = createAsyncThunk(
  'workspace/updateWorkspace',
  async (
    { workspaceId, workspaceData }: { workspaceId: string; workspaceData: Partial<Workspace> },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.updateWorkspace(workspaceId, workspaceData);
      return response.workspace;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteWorkspace = createAsyncThunk(
  'workspace/deleteWorkspace',
  async (workspaceId: string, { rejectWithValue }) => {
    try {
      await api.deleteWorkspace(workspaceId);
      return workspaceId;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchWorkspaceMembers = createAsyncThunk(
  'workspace/fetchWorkspaceMembers',
  async (workspaceId: string, { rejectWithValue }) => {
    try {
      const response = await api.getWorkspaceMembers(workspaceId);
      return response.members;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateMemberRole = createAsyncThunk(
  'workspace/updateMemberRole',
  async (
    { workspaceId, userId, role }: { workspaceId: string; userId: string; role: string },
    { rejectWithValue }
  ) => {
    try {
      await api.updateMemberRole(workspaceId, userId, role);
      return { userId, role };
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const removeMember = createAsyncThunk(
  'workspace/removeMember',
  async (
    { workspaceId, userId }: { workspaceId: string; userId: string },
    { rejectWithValue }
  ) => {
    try {
      await api.removeMember(workspaceId, userId);
      return userId;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const workspaceSlice = createSlice({
  name: 'workspace',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentWorkspace: (state, action: PayloadAction<Workspace | null>) => {
      state.currentWorkspace = action.payload;
    },
    clearCurrentWorkspace: (state) => {
      state.currentWorkspace = null;
      state.members = [];
    },
    updateWorkspaceInList: (state, action: PayloadAction<Workspace>) => {
      const index = state.workspaces.findIndex(w => w.id === action.payload.id);
      if (index !== -1) {
        state.workspaces[index] = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch workspaces
      .addCase(fetchWorkspaces.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchWorkspaces.fulfilled, (state, action) => {
        state.isLoading = false;
        state.workspaces = action.payload;
        state.error = null;
      })
      .addCase(fetchWorkspaces.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch workspace
      .addCase(fetchWorkspace.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchWorkspace.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentWorkspace = action.payload;
        state.error = null;
      })
      .addCase(fetchWorkspace.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Create workspace
      .addCase(createWorkspace.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createWorkspace.fulfilled, (state, action) => {
        state.isLoading = false;
        state.workspaces.push(action.payload);
        state.currentWorkspace = action.payload;
        state.error = null;
      })
      .addCase(createWorkspace.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Update workspace
      .addCase(updateWorkspace.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateWorkspace.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.workspaces.findIndex(w => w.id === action.payload.id);
        if (index !== -1) {
          state.workspaces[index] = action.payload;
        }
        if (state.currentWorkspace?.id === action.payload.id) {
          state.currentWorkspace = action.payload;
        }
        state.error = null;
      })
      .addCase(updateWorkspace.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Delete workspace
      .addCase(deleteWorkspace.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteWorkspace.fulfilled, (state, action) => {
        state.isLoading = false;
        state.workspaces = state.workspaces.filter(w => w.id !== action.payload);
        if (state.currentWorkspace?.id === action.payload) {
          state.currentWorkspace = null;
          state.members = [];
        }
        state.error = null;
      })
      .addCase(deleteWorkspace.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch workspace members
      .addCase(fetchWorkspaceMembers.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchWorkspaceMembers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.members = action.payload;
        state.error = null;
      })
      .addCase(fetchWorkspaceMembers.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Update member role
      .addCase(updateMemberRole.fulfilled, (state, action) => {
        const { userId, role } = action.payload;
        const memberIndex = state.members.findIndex(m => m.user_id === userId);
        if (memberIndex !== -1) {
          state.members[memberIndex].role = role as any;
        }
      })
      .addCase(updateMemberRole.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      // Remove member
      .addCase(removeMember.fulfilled, (state, action) => {
        state.members = state.members.filter(m => m.user_id !== action.payload);
      })
      .addCase(removeMember.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { 
  clearError, 
  setCurrentWorkspace, 
  clearCurrentWorkspace,
  updateWorkspaceInList 
} = workspaceSlice.actions;

export default workspaceSlice.reducer;
