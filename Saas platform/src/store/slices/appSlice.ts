import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { App, CreateAppRequest, WorkspaceStats } from '../../types';
import { api } from '../../lib/api';

interface AppState {
  apps: App[];
  currentApp: App | null;
  stats: WorkspaceStats | null;
  isLoading: boolean;
  error: string | null;
  searchResults: App[];
  isSearching: boolean;
}

const initialState: AppState = {
  apps: [],
  currentApp: null,
  stats: null,
  isLoading: false,
  error: null,
  searchResults: [],
  isSearching: false,
};

// Async thunks
export const fetchApps = createAsyncThunk(
  'app/fetchApps',
  async ({ workspaceId, status }: { workspaceId: string; status?: string }, { rejectWithValue }) => {
    try {
      const response = await api.getApps(workspaceId, status);
      return response.apps;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchApp = createAsyncThunk(
  'app/fetchApp',
  async (appId: string, { rejectWithValue }) => {
    try {
      const response = await api.getApp(appId);
      return response.app;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const createApp = createAsyncThunk(
  'app/createApp',
  async (appData: CreateAppRequest, { rejectWithValue }) => {
    try {
      const response = await api.createApp(appData);
      return response.app;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateApp = createAsyncThunk(
  'app/updateApp',
  async (
    { appId, appData }: { appId: string; appData: Partial<App> },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.updateApp(appId, appData);
      return response.app;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteApp = createAsyncThunk(
  'app/deleteApp',
  async (appId: string, { rejectWithValue }) => {
    try {
      await api.deleteApp(appId);
      return appId;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const archiveApp = createAsyncThunk(
  'app/archiveApp',
  async (appId: string, { rejectWithValue }) => {
    try {
      await api.archiveApp(appId);
      return appId;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const restoreApp = createAsyncThunk(
  'app/restoreApp',
  async (appId: string, { rejectWithValue }) => {
    try {
      await api.restoreApp(appId);
      return appId;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const searchApps = createAsyncThunk(
  'app/searchApps',
  async ({ workspaceId, query }: { workspaceId: string; query: string }, { rejectWithValue }) => {
    try {
      const response = await api.searchApps(workspaceId, query);
      return response.apps;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchWorkspaceStats = createAsyncThunk(
  'app/fetchWorkspaceStats',
  async (workspaceId: string, { rejectWithValue }) => {
    try {
      const response = await api.getWorkspaceStats(workspaceId);
      return response.stats;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentApp: (state, action: PayloadAction<App | null>) => {
      state.currentApp = action.payload;
    },
    clearCurrentApp: (state) => {
      state.currentApp = null;
    },
    clearSearchResults: (state) => {
      state.searchResults = [];
    },
    updateAppInList: (state, action: PayloadAction<App>) => {
      const index = state.apps.findIndex(a => a.id === action.payload.id);
      if (index !== -1) {
        state.apps[index] = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch apps
      .addCase(fetchApps.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchApps.fulfilled, (state, action) => {
        state.isLoading = false;
        state.apps = action.payload;
        state.error = null;
      })
      .addCase(fetchApps.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch app
      .addCase(fetchApp.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchApp.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentApp = action.payload;
        state.error = null;
      })
      .addCase(fetchApp.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Create app
      .addCase(createApp.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createApp.fulfilled, (state, action) => {
        state.isLoading = false;
        state.apps.push(action.payload);
        state.currentApp = action.payload;
        state.error = null;
      })
      .addCase(createApp.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Update app
      .addCase(updateApp.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateApp.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.apps.findIndex(a => a.id === action.payload.id);
        if (index !== -1) {
          state.apps[index] = action.payload;
        }
        if (state.currentApp?.id === action.payload.id) {
          state.currentApp = action.payload;
        }
        state.error = null;
      })
      .addCase(updateApp.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Delete app
      .addCase(deleteApp.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteApp.fulfilled, (state, action) => {
        state.isLoading = false;
        state.apps = state.apps.filter(a => a.id !== action.payload);
        if (state.currentApp?.id === action.payload) {
          state.currentApp = null;
        }
        state.error = null;
      })
      .addCase(deleteApp.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Archive app
      .addCase(archiveApp.fulfilled, (state, action) => {
        const index = state.apps.findIndex(a => a.id === action.payload);
        if (index !== -1) {
          state.apps[index].status = 'archived';
        }
        if (state.currentApp?.id === action.payload) {
          state.currentApp.status = 'archived';
        }
      })
      .addCase(archiveApp.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      // Restore app
      .addCase(restoreApp.fulfilled, (state, action) => {
        const index = state.apps.findIndex(a => a.id === action.payload);
        if (index !== -1) {
          state.apps[index].status = 'active';
        }
        if (state.currentApp?.id === action.payload) {
          state.currentApp.status = 'active';
        }
      })
      .addCase(restoreApp.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      // Search apps
      .addCase(searchApps.pending, (state) => {
        state.isSearching = true;
        state.error = null;
      })
      .addCase(searchApps.fulfilled, (state, action) => {
        state.isSearching = false;
        state.searchResults = action.payload;
        state.error = null;
      })
      .addCase(searchApps.rejected, (state, action) => {
        state.isSearching = false;
        state.error = action.payload as string;
      })
      // Fetch workspace stats
      .addCase(fetchWorkspaceStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      })
      .addCase(fetchWorkspaceStats.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { 
  clearError, 
  setCurrentApp, 
  clearCurrentApp,
  clearSearchResults,
  updateAppInList
} = appSlice.actions;

export default appSlice.reducer;
