/**
 * Redux Setup Guide for CodeMeet
 * 
 * This file documents the Redux store structure and usage patterns.
 */

// ═══════════════════════════════════════════════════════════════════════════
// STORE STRUCTURE
// ═══════════════════════════════════════════════════════════════════════════
// 
// store.js contains:
// - Redux Toolkit configureStore
// - userReducer imported from slices/userSlice.js
//
// User State:
// {
//   _id: string | null,                 // MongoDB ObjectId
//   username: string | null,            // Unique username
//   name: string | null,                // Full name
//   email: string | null,               // Email address
//   avatar: string | null,              // Avatar URL
//   isInRoom: boolean,                  // Is user currently in a room
//   activeRoom: string | null,          // Current room ID
//   isAuthenticated: boolean,           // Is user logged in
//   loading: boolean,                   // Loading state for async operations
//   error: string | null,               // Error message if any
// }

// ═══════════════════════════════════════════════════════════════════════════
// REDUCER ACTIONS (from userSlice.js)
// ═══════════════════════════════════════════════════════════════════════════

// 1. setUser(userData)
//    Sets user data (called after login/register)
//    Payload: { _id, username, name, email, avatar, activeRoom }
//    Usage:
//      dispatch(setUser({ _id: '123', username: 'john', name: 'John', email: 'john@example.com' }))

// 2. joinRoom(roomData)
//    Updates user when joining a room
//    Payload: { roomId }
//    Sets isInRoom to true, activeRoom to roomId
//    Usage:
//      dispatch(joinRoom({ roomId: 'room123' }))

// 3. leaveRoom()
//    Clears room info when user leaves
//    Sets isInRoom to false, activeRoom to null
//    Usage:
//      dispatch(leaveRoom())

// 4. clearUser()
//    Resets user state (logout)
//    Usage:
//      dispatch(clearUser())

// 5. setLoading(boolean)
//    Set loading state
//    Usage:
//      dispatch(setLoading(true))

// 6. setError(errorString)
//    Set error message
//    Usage:
//      dispatch(setError('Failed to login'))

// 7. updateUserField({ field, value })
//    Update a specific user field
//    Payload: { field: 'name', value: 'New Name' }
//    Usage:
//      dispatch(updateUserField({ field: 'avatar', value: 'new-url.jpg' }))

// 8. hydrateUser(userData)
//    Restore user from localStorage (called on app mount)
//    Usage:
//      dispatch(hydrateUser(storedUserData))

// ═══════════════════════════════════════════════════════════════════════════
// HOOKS (from redux/hooks.js)
// ═══════════════════════════════════════════════════════════════════════════

// ──── SELECTORS ────
// These hooks select specific parts of the user state:

// useUserSelector()           → Returns entire user state object
// useUserId()                 → Returns user._id
// useUsername()               → Returns user.username
// useUserName()               → Returns user.name
// useUserEmail()              → Returns user.email
// useUserAvatar()             → Returns user.avatar
// useIsInRoom()               → Returns user.isInRoom
// useActiveRoom()             → Returns user.activeRoom
// useIsAuthenticated()        → Returns user.isAuthenticated
// useUserLoading()            → Returns user.loading
// useUserError()              → Returns user.error

// ──── DISPATCH HOOK ────
// useUserDispatch()
// Returns object with all dispatch functions:
// {
//   setUser,
//   joinRoom,
//   leaveRoom,
//   clearUser,
//   setLoading,
//   setError,
//   updateUserField,
//   hydrateUser,
// }

// ═══════════════════════════════════════════════════════════════════════════
// USAGE EXAMPLES
// ═══════════════════════════════════════════════════════════════════════════

// ──── Example 1: Login Component ────
// import { useUserDispatch } from '../redux/hooks';
// 
// function LoginComponent() {
//   const { setUser } = useUserDispatch();
//   
//   const handleLogin = async () => {
//     const response = await axios.post('/api/auth/login', credentials);
//     localStorage.setItem('token', response.data.token);
//     localStorage.setItem('user', JSON.stringify(response.data.user));
//     setUser(response.data.user);  // Update Redux store
//     navigate('/dashboard');
//   };
//   
//   return <form onSubmit={handleLogin}>...</form>;
// }

// ──── Example 2: Dashboard Component ----
// import { useUsername, useUserDispatch } from '../redux/hooks';
// 
// function DashboardComponent() {
//   const username = useUsername();
//   const { clearUser } = useUserDispatch();
//   
//   const handleLogout = () => {
//     localStorage.removeItem('token');
//     localStorage.removeItem('user');
//     clearUser();  // Clear Redux state
//     navigate('/login');
//   };
//   
//   return <div>Welcome, {username}!</div>;
// }

// ──── Example 3: Room Component ----
// import { useUserId, useUsername, useIsInRoom, useUserDispatch } from '../redux/hooks';
// 
// function RoomComponent() {
//   const userId = useUserId();
//   const username = useUsername();
//   const isInRoom = useIsInRoom();
//   const { joinRoom, leaveRoom } = useUserDispatch();
//   
//   const handleJoinRoom = (roomId) => {
//     joinRoom({ roomId });  // Update Redux state
//     navigate(`/room/${roomId}`);
//   };
//   
//   const handleLeaveRoom = async () => {
//     await axios.patch(`/api/rooms/${roomId}/leave`);
//     leaveRoom();  // Clear Redux room state
//   };
//   
//   return (
//     <>
//       {isInRoom && <span>In room: {username}</span>}
//     </>
//   );
// }

// ──── Example 4: App Initialization ----
// import { useUserDispatch } from '../redux/hooks';
// import { useEffect } from 'react';
// 
// function App() {
//   const { hydrateUser } = useUserDispatch();
//   
//   useEffect(() => {
//     // Restore user from localStorage on app mount
//     const storedUser = localStorage.getItem('user');
//     if (storedUser) {
//       try {
//         const userData = JSON.parse(storedUser);
//         hydrateUser(userData);  // Update Redux with stored data
//       } catch (err) {
//         console.error('Failed to hydrate user');
//       }
//     }
//   }, [hydrateUser]);
//   
//   return <Routes>...</Routes>;
// }

// ═══════════════════════════════════════════════════════════════════════════
// MIGRATION FROM LOCALSTORAGE TO REDUX
// ═══════════════════════════════════════════════════════════════════════════

// OLD WAY (localStorage):
// const user = JSON.parse(localStorage.getItem('user') || '{}');
// const userId = user._id;
// const username = user.username;

// NEW WAY (Redux):
// const userId = useUserId();
// const username = useUsername();

// Benefits:
// - Centralized state management
// - Easier to track state changes
// - Better performance with memoization
// - Easier to implement features like undo/redo
// - Cleaner component code
// - Single source of truth

// ═══════════════════════════════════════════════════════════════════════════
// FILE STRUCTURE
// ═══════════════════════════════════════════════════════════════════════════

// Frontend/src/redux/
// ├── store.js                    (Redux store configuration)
// ├── hooks.js                    (Custom hooks for selectors and dispatchers)
// └── slices/
//     └── userSlice.js            (User reducer and actions)

// ═══════════════════════════════════════════════════════════════════════════
// BEST PRACTICES
// ═══════════════════════════════════════════════════════════════════════════

// 1. Always use Redux hooks instead of directly accessing localStorage
// 2. Keep localStorage in sync with Redux (localStorage = persistent storage, Redux = in-memory)
// 3. Use selectors (useUserId, useUsername, etc.) for accessing specific state
// 4. Use useUserDispatch() for all state updates
// 5. Call hydrateUser() on app mount to restore user from localStorage
// 6. Clear user state on logout with clearUser()
// 7. Don't manipulate localStorage directly in components; use Redux instead
