// Auth screens (shown when user is NOT logged in)
export type AuthStackParamList = {
    Login: undefined; // No params needed
    Register: undefined; // No params needed
};

// Main app screens (shown when user IS logged in)
export type MainStackParamList = {
    TodoList: undefined;
    AddTask: undefined;
    EditTask: { taskId: string }; // Requires the task ID to edit
};
