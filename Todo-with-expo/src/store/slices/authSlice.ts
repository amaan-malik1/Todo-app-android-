import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../../services/api';

// --- Types ---

export interface User {
    id: string;
    name: string;
    email: string;
}

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;
    isAppReady: boolean; // Used to show a splash screen while checking for token
}

const initialState: AuthState = {
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
    isAppReady: false,
};

// --- Async Thunks (API Calls) ---

interface AuthResponse {
    success: boolean;
    message: string;
    user: User;
    token: string;
}

/**
 * Thunk: Register User
 * POST /api/auth/register
 */
export const registerUser = createAsyncThunk<
    AuthResponse,
    Record<string, string>,
    { rejectValue: string }
>('auth/register', async (userData, thunkAPI) => {
    try {
        const response = await api.post<AuthResponse>('/auth/register', userData);
        // Save token to device storage
        await AsyncStorage.setItem('@auth_token', response.data.token);
        return response.data;
    } catch (error: any) {
        const message = error.response?.data?.message || 'Registration failed';
        return thunkAPI.rejectWithValue(message);
    }
});

/**
 * Thunk: Login User
 * POST /api/auth/login
 */
export const loginUser = createAsyncThunk<
    AuthResponse,
    Record<string, string>,
    { rejectValue: string }
>('auth/login', async (credentials, thunkAPI) => {
    try {
        const response = await api.post<AuthResponse>('/auth/login', credentials);
        // Save token to device storage
        await AsyncStorage.setItem('@auth_token', response.data.token);
        return response.data;
    } catch (error: any) {
        const message = error.response?.data?.message || 'Login failed';
        return thunkAPI.rejectWithValue(message);
    }
});

/**
 * Thunk: Check Current User (Auto-Login on app start)
 * GET /api/auth/me
 *
 * Called when the app first loads. It checks if there's a token
 * in AsyncStorage, and if so, verifies it with the backend.
 */
export const loadCurrentUser = createAsyncThunk<
    { user: User },
    void,
    { rejectValue: string }
>('auth/loadUser', async (_, thunkAPI) => {
    try {
        const token = await AsyncStorage.getItem('@auth_token');
        if (!token) {
            return thunkAPI.rejectWithValue('No token found');
        }

        // The token is automatically attached by the Axios interceptor in api.ts
        const response = await api.get<{ success: boolean; user: User }>('/auth/me');
        return { user: response.data.user, token };
    } catch (error: any) {
        // If getting the user fails (e.g., token expired), remove the invalid token
        await AsyncStorage.removeItem('@auth_token');
        return thunkAPI.rejectWithValue('Session expired');
    }
});

/**
 * Thunk: Logout
 * Clears token from storage and resets state
 */
export const logoutUser = createAsyncThunk('auth/logout', async () => {
    await AsyncStorage.removeItem('@auth_token');
    return null;
});

// --- Slice ---

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        // Synchronous action to clear errors
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        // --- Register Cases ---
        builder
            .addCase(registerUser.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(registerUser.fulfilled, (state, action: PayloadAction<AuthResponse>) => {
                state.isLoading = false;
                state.isAuthenticated = true;
                state.user = action.payload.user;
                state.token = action.payload.token;
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload as string;
            });

        // --- Login Cases ---
        builder
            .addCase(loginUser.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(loginUser.fulfilled, (state, action: PayloadAction<AuthResponse>) => {
                state.isLoading = false;
                state.isAuthenticated = true;
                state.user = action.payload.user;
                state.token = action.payload.token;
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload as string;
            });

        // --- Load User (App Startup) Cases ---
        builder
            .addCase(loadCurrentUser.pending, (state) => {
                state.isAppReady = false;
            })
            .addCase(loadCurrentUser.fulfilled, (state, action: any) => {
                state.isAuthenticated = true;
                state.user = action.payload.user;
                state.token = action.payload.token;
                state.isAppReady = true; // App has finished checking auth
            })
            .addCase(loadCurrentUser.rejected, (state) => {
                // Not authenticated, but app is ready to show Login screen
                state.isAuthenticated = false;
                state.user = null;
                state.token = null;
                state.isAppReady = true;
            });

        // --- Logout Cases ---
        builder.addCase(logoutUser.fulfilled, (state) => {
            state.isAuthenticated = false;
            state.user = null;
            state.token = null;
            state.isLoading = false;
            state.error = null;
        });
    },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
