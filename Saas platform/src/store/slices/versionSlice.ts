import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { 
  AppVersion, 
  VersionBranch, 
  CreateVersionRequest, 
  CreateSnapshotRequest,
  PaginatedResponse,
  VersionComparison
} from '../../types';
import { api } from '../../lib/api';

interface VersionState {
  versions: AppVersion[];
  currentVersion: AppVersion | null;
  latestVersion: AppVersion | null;
  snapshots: AppVersion[];
  branches: VersionBranch[];
  comparison: VersionComparison | null;
  isLoading: boolean;
  error: string | null;
  pagination: {
    total: number;
    limit: number;
    offset: number;
  };
}

const initialState: VersionState = {
  versions: [],
  currentVersion: null,
  latestVersion: null,
  snapshots: [],
  branches: [],
  comparison: null,
  isLoading: false,
  error: null,
  pagination: {
    total: 0,
    limit: 20,
    offset: 0,
  },
};

// Async thunks
export const fetchVersions = createAsyncThunk(
  'version/fetchVersions',
  async ({ appId, limit, offset }: { appId: string; limit?: number; offset?: number }, { rejectWithValue }) => {
    try {
      const response = await api.getVersions(appId, limit, offset);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchVersion = createAsyncThunk(
  'version/fetchVersion',
  async (versionId: string, { rejectWithValue }) => {
    try {
      const response = await api.getVersion(versionId);
      return response.version;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchLatestVersion = createAsyncThunk(
  'version/fetchLatestVersion',
  async (appId: string, { rejectWithValue }) => {
    try {
      const response = await api.getLatestVersion(appId);
      return response.version;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const createVersion = createAsyncThunk(
  'version/createVersion',
  async (versionData: CreateVersionRequest, { rejectWithValue }) => {
    try {
      const response = await api.createVersion(versionData);
      return response.version;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const createSnapshot = createAsyncThunk(
  'version/createSnapshot',
  async (snapshotData: CreateSnapshotRequest, { rejectWithValue }) => {
    try {
      const response = await api.createSnapshot(snapshotData);
      return response.version;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchSnapshots = createAsyncThunk(
  'version/fetchSnapshots',
  async (appId: string, { rejectWithValue }) => {
    try {
      const response = await api.getSnapshots(appId);
      return response.snapshots;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const restoreFromSnapshot = createAsyncThunk(
  'version/restoreFromSnapshot',
  async (versionId: string, { rejectWithValue }) => {
    try {
      const response = await api.restoreFromSnapshot(versionId);
      return response.version;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const compareVersions = createAsyncThunk(
  'version/compareVersions',
  async ({ versionId1, versionId2 }: { versionId1: string; versionId2: string }, { rejectWithValue }) => {
    try {
      const response = await api.compareVersions(versionId1, versionId2);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchBranches = createAsyncThunk(
  'version/fetchBranches',
  async (appId: string, { rejectWithValue }) => {
    try {
      const response = await api.getBranches(appId);
      return response.branches;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const createBranch = createAsyncThunk(
  'version/createBranch',
  async (branchData: { app_id: string; branch_name: string; head_version_id: string }, { rejectWithValue }) => {
    try {
      const response = await api.createBranch(branchData);
      return response.branch;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const versionSlice = createSlice({
  name: 'version',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentVersion: (state, action: PayloadAction<AppVersion | null>) => {
      state.currentVersion = action.payload;
    },
    clearComparison: (state) => {
      state.comparison = null;
    },
    clearVersions: (state) => {
      state.versions = [];
      state.currentVersion = null;
      state.latestVersion = null;
      state.snapshots = [];
      state.branches = [];
      state.comparison = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch versions
      .addCase(fetchVersions.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchVersions.fulfilled, (state, action) => {
        state.isLoading = false;
        state.versions = action.payload.data;
        state.pagination = action.payload.pagination;
        state.error = null;
      })
      .addCase(fetchVersions.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch version
      .addCase(fetchVersion.fulfilled, (state, action) => {
        state.currentVersion = action.payload;
      })
      .addCase(fetchVersion.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      // Fetch latest version
      .addCase(fetchLatestVersion.fulfilled, (state, action) => {
        state.latestVersion = action.payload;
      })
      .addCase(fetchLatestVersion.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      // Create version
      .addCase(createVersion.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createVersion.fulfilled, (state, action) => {
        state.isLoading = false;
        state.versions.unshift(action.payload);
        state.latestVersion = action.payload;
        state.error = null;
      })
      .addCase(createVersion.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Create snapshot
      .addCase(createSnapshot.fulfilled, (state, action) => {
        state.snapshots.unshift(action.payload);
      })
      .addCase(createSnapshot.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      // Fetch snapshots
      .addCase(fetchSnapshots.fulfilled, (state, action) => {
        state.snapshots = action.payload;
      })
      .addCase(fetchSnapshots.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      // Restore from snapshot
      .addCase(restoreFromSnapshot.fulfilled, (state, action) => {
        state.versions.unshift(action.payload);
        state.latestVersion = action.payload;
      })
      .addCase(restoreFromSnapshot.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      // Compare versions
      .addCase(compareVersions.fulfilled, (state, action) => {
        state.comparison = action.payload;
      })
      .addCase(compareVersions.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      // Fetch branches
      .addCase(fetchBranches.fulfilled, (state, action) => {
        state.branches = action.payload;
      })
      .addCase(fetchBranches.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      // Create branch
      .addCase(createBranch.fulfilled, (state, action) => {
        state.branches.push(action.payload);
      })
      .addCase(createBranch.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { 
  clearError, 
  setCurrentVersion, 
  clearComparison,
  clearVersions
} = versionSlice.actions;

export default versionSlice.reducer;
