import {configureStore} from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import taskReducer from './slices/taskSlice';

// Create the Redux store with our slice reducers
const store = configureStore({
  reducer: {
    auth: authReducer,
    tasks: taskReducer,
  },
});

// TypeScript types inferred from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
