# TaskFlow - Premium To-Do App

TaskFlow is a beautifully designed, feature-rich To-Do application built with a modern React Native frontend (using Expo) and a robust Node.js backend. 

The app features a state-of-the-art "shiny black and silver" premium aesthetic with glassmorphism UI elements, smooth animations, and a highly responsive user experience. 

## 🚀 Features
- **Premium UI/UX:** Stunning shiny black, silver, and white color palette mimicking high-end Framer templates.
- **Glassmorphism Design:** Beautiful semi-transparent frosted glass elements for cards and inputs.
- **Advanced Task Management:** Create, filter, and search tasks seamlessly.
- **Smart Sorting & Filtering:** Sort tasks by deadline, priority, newest, or oldest, with active/completed filters.
- **Task Prioritization:** Color-coded priority levels (Low, Medium, High).
- **Progress Tracking:** Animated statistics card displaying your completion rate.

## 🌟 Bonus Features Implemented

As requested in the project brief, several bonus/optional tasks have been fully completed to showcase additional skills:

### 1. Advanced Task Due Dates
- **Implementation:** Integrated a premium native Date and Time Picker (`@react-native-community/datetimepicker`) in the "New Task" screen.
- **Why it matters:** Users can select both the **date** and exact **time**, which is converted to ISO format (`ISO8601`) for backend storage. The UI nicely formats the dates and times inside the task card.

### 2. Smart Sorting Algorithm (Time + Deadline + Priority Mix)
- **Implementation:** Built a custom weighted scoring algorithm (`src/utils/sortTasks.ts`).
- **How it works:** 
  1. Priority is heavily weighted (High=3, Medium=2, Low=1) × 3.
  2. Deadline Urgency is factored in (Inverse of hours left) × 2. Overdue tasks or tasks due within 24 hours shoot to the top.
  3. Recency Bonus: Newer tasks get a slight boost.
  4. Automatically isolates completed tasks at the bottom of the list, keeping the active list clean.

### 3. Task Categories & Filter Tags
- **Implementation:** Users can assign categories (e.g., 💼 Work, 👤 Personal, 🛒 Shopping) from an elegant selection grid when creating tasks.
- **UI Integration:** The main dashboard dynamically reads unique active categories and auto-generates a horizontal scrollable **Filter Tab Bar** for one-tap filtering.

### 4. Advanced Sorting & Omnisearch
- **Implementation:** Added a seamless real-time filter tab strip ("All", "Active", "Done").
- **Secondary Sort:** In addition to the "🧠 Smart" algorithm, the user can manually override the sort to: 📅 Deadline, 🔥 Priority, 🆕 Newest, and 📜 Oldest.
- **Omni-Search:** A real-time search bar instantly filters tasks by title, description, or category without lagging the UI thanks to React hooks (`useMemo`).

### 5. Highly Visual, Cool, and Creative UI
- **Implementation:** Designed a **Premium Glassmorphism Aesthetic** from scratch without relying on basic UI libraries.
- **The Design:** 
  - A slick "shiny black and silver" dark-mode palette, mirroring high-end Framer layout templates.
  - Frosted glass cards with semi-transparent backgrounds and crisp, polished borders.
  - Custom floating action buttons (FABs), fully animated progress bars in the `StatsCard`, and fluid entrance animations relying on React Native's `Animated` API to establish a "hero" feel.

### 6. Node.js + MongoDB Backend API
- **Implementation:** Constructed a fully custom Express.js REST API with TypeScript (`todoapp-backend`).
- **Features:** 
  - Complete user authentication flow utilizing **JWT (JSON Web Tokens)** and `bcryptjs` for secure password hashing.
  - Robust CRUD routes authenticated via JWT middleware.
  - Strict input evaluation using `express-validator` to ensure sanitized data is sent to MongoDB via Mongoose.

### 7. Additional UX Enhancements
- **Swipe Actions:** Swiping right completes a task; swiping left deletes it, utilizing native gestures.
- **Global State Management:** Redux Toolkit handles the app state, taking advantage of `createAsyncThunk` to map loading/error flags to UI skeleton states smoothly.
- **Input Ref Optimization:** Auth inputs strictly utilize `useRef` rather than `useState` to buffer keystrokes, completely preventing wasteful component re-renders while typing.


## 🛠 Tech Stack

### Frontend (`Todo-with-expo`)
- **Framework:** React Native with Expo CLI (`~55.0.4`)
- **Language:** TypeScript
- **State Management:** Redux Toolkit (`@reduxjs/toolkit`)
- **Navigation:** React Navigation v7 (Native Stack)
- **Styling:** Custom StyleSheet + `expo-linear-gradient`
- **Animations:** React Native Reanimated (`4.2.1`)
- **Data Fetching:** Axios

### Backend (`backend`)
- **Framework:** Node.js + Express
- **Language:** TypeScript
- **Database:** MongoDB (via Mongoose)
- **Authentication:** JSON Web Tokens (JWT) & bcryptjs
- **Validation:** `express-validator`

## 📂 Project Structure
```
TodoApp/
│
├── Todo-with-expo/     # Main frontend application built using Expo CLI
├── TodoApp/            # Legacy React Native frontend
└── backend/            # Express REST API backend
```

## 💻 Getting Started

### 1. Running the Backend
1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend` folder and add your MongoDB connection string and JWT secret:
   ```env
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_secret_key
   PORT=5000
   ```
4. Start the development server (runs with `tsx`):
   ```bash
   npm run dev
   ```
   *The backend should now be running on `http://localhost:5000`.*

### 2. Running the Frontend (Expo)
1. Open a **new** terminal and navigate to the Expo frontend directory:
   ```bash
   cd Todo-with-expo
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Expo development server:
   ```bash
   npx expo start
   ```
4. **View the app:**
   - Press `a` to open the app on an Android Emulator.
   - Press `i` to open the app on an iOS Simulator.
   - Or, scan the QR code with the **Expo Go** app on your physical device.

---

*Designed and built with ❤️.*
