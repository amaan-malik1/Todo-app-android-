import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../../services/api';

// --- Types ---

export type Priority = 'low' | 'medium' | 'high';

export interface Task {
    _id: string; // MongoDB uses _id instead of id
    user: string;
    title: string;
    description: string;
    deadline: string;
    priority: Priority;
    isCompleted: boolean;
    category: string;
    createdAt: string;
    updatedAt: string;
}

interface TaskState {
    tasks: Task[];
    isLoading: boolean;
    error: string | null;
}

const initialState: TaskState = {
    tasks: [],
    isLoading: false,
    error: null,
};

// --- Async Thunks (API Calls) ---

interface GetTasksResponse {
    success: boolean;
    count: number;
    tasks: Task[];
}

/**
 * Thunk: Fetch Tasks
 * GET /api/tasks
 */
export const fetchTasks = createAsyncThunk<
    Task[],
    void,
    { rejectValue: string }
>('tasks/fetchTasks', async (_, thunkAPI) => {
    try {
        const response = await api.get<GetTasksResponse>('/tasks');
        return response.data.tasks;
    } catch (error: any) {
        const message = error.response?.data?.message || 'Failed to fetch tasks';
        return thunkAPI.rejectWithValue(message);
    }
});

/**
 * Thunk: Add Task
 * POST /api/tasks
 */
export const addTask = createAsyncThunk<
    Task,
    Omit<Task, '_id' | 'user' | 'createdAt' | 'updatedAt' | 'isCompleted'>,
    { rejectValue: string }
>('tasks/addTask', async (taskData, thunkAPI) => {
    try {
        const response = await api.post<{ success: boolean; task: Task }>('/tasks', taskData);
        return response.data.task;
    } catch (error: any) {
        const message = error.response?.data?.message || 'Failed to add task';
        return thunkAPI.rejectWithValue(message);
    }
});

/**
 * Thunk: Delete Task
 * DELETE /api/tasks/:id
 */
export const deleteTask = createAsyncThunk<
    string, // Returns the deleted ID so reducer can remove it from state
    string, // Receives the ID to delete
    { rejectValue: string }
>('tasks/deleteTask', async (taskId, thunkAPI) => {
    try {
        await api.delete(`/tasks/${taskId}`);
        return taskId;
    } catch (error: any) {
        const message = error.response?.data?.message || 'Failed to delete task';
        return thunkAPI.rejectWithValue(message);
    }
});

/**
 * Thunk: Toggle Task Completion
 * PATCH /api/tasks/:id/toggle
 */
export const toggleTaskComplete = createAsyncThunk<
    Task,
    string, // Receives the ID to toggle
    { rejectValue: string }
>('tasks/toggleTaskComplete', async (taskId, thunkAPI) => {
    try {
        const response = await api.patch<{ success: boolean; task: Task }>(
            `/tasks/${taskId}/toggle`,
        );
        return response.data.task;
    } catch (error: any) {
        const message = error.response?.data?.message || 'Failed to toggle task';
        return thunkAPI.rejectWithValue(message);
    }
});

// --- Slice ---

const taskSlice = createSlice({
    name: 'tasks',
    initialState,
    reducers: {
        // Synchronous action to clear tasks (e.g., on logout)
        clearTasks: (state) => {
            state.tasks = [];
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        // --- Fetch Tasks ---
        builder
            .addCase(fetchTasks.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchTasks.fulfilled, (state, action) => {
                state.isLoading = false;
                state.tasks = action.payload;
            })
            .addCase(fetchTasks.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload as string;
            });

        // --- Add Task ---
        builder
            .addCase(addTask.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(addTask.fulfilled, (state, action) => {
                state.isLoading = false;
                // Prepend new task to the top of the list
                state.tasks.unshift(action.payload);
            })
            .addCase(addTask.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload as string;
            });

        // --- Delete Task ---
        builder
            .addCase(deleteTask.fulfilled, (state, action) => {
                state.tasks = state.tasks.filter((t) => t._id !== action.payload);
            });

        // --- Toggle Task Completion ---
        builder
            .addCase(toggleTaskComplete.fulfilled, (state, action) => {
                const updatedTask = action.payload;
                const index = state.tasks.findIndex((t) => t._id === updatedTask._id);
                if (index !== -1) {
                    state.tasks[index] = updatedTask;
                }
            });
    },
});

export const { clearTasks } = taskSlice.actions;
export default taskSlice.reducer;
