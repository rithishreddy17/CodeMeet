import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  _id: null,
  username: null,
  name: null,
  email: null,
  avatar: null,
  isInRoom: false,
  activeRoom: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    // Set user data (on login)
    setUser: (state, action) => {
      const { _id, id, username, name, email, avatar, activeRoom } = action.payload;
      state._id = _id || id;
      state.username = username;
      state.name = name;
      state.email = email;
      state.avatar = avatar;
      state.activeRoom = activeRoom || null;
      state.isAuthenticated = true;
      state.isInRoom = !!activeRoom;
      state.error = null;
    },

    // Update user entering a room
    joinRoom: (state, action) => {
      state.activeRoom = action.payload.roomId;
      state.isInRoom = true;
    },

    // Update user leaving a room
    leaveRoom: (state) => {
      state.activeRoom = null;
      state.isInRoom = false;
    },

    // Clear user data (on logout)
    clearUser: (state) => {
      return initialState;
    },

    // Set loading state
    setLoading: (state, action) => {
      state.loading = action.payload;
    },

    // Set error
    setError: (state, action) => {
      state.error = action.payload;
    },

    // Update specific user field
    updateUserField: (state, action) => {
      const { field, value } = action.payload;
      state[field] = value;
    },

    // Hydrate user from localStorage
    hydrateUser: (state, action) => {
      if (action.payload) {
        const { _id, id, username, name, email, avatar, activeRoom } = action.payload;
        state._id = _id || id;
        state.username = username;
        state.name = name;
        state.email = email;
        state.avatar = avatar;
        state.activeRoom = activeRoom || null;
        state.isAuthenticated = true;
        state.isInRoom = !!activeRoom;
      }
    },
  },
});

export const {
  setUser,
  joinRoom,
  leaveRoom,
  clearUser,
  setLoading,
  setError,
  updateUserField,
  hydrateUser,
} = userSlice.actions;

export default userSlice.reducer;
