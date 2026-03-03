import { useSelector, useDispatch } from 'react-redux';
import { setUser, joinRoom, leaveRoom, clearUser, setLoading, setError, updateUserField, hydrateUser } from '../redux/slices/userSlice';

// Selectors
export const useUserSelector = () => useSelector((state) => state.user);
export const useUserId = () => useSelector((state) => state.user._id);
export const useUsername = () => useSelector((state) => state.user.username);
export const useUserName = () => useSelector((state) => state.user.name);
export const useUserEmail = () => useSelector((state) => state.user.email);
export const useUserAvatar = () => useSelector((state) => state.user.avatar);
export const useIsInRoom = () => useSelector((state) => state.user.isInRoom);
export const useActiveRoom = () => useSelector((state) => state.user.activeRoom);
export const useIsAuthenticated = () => useSelector((state) => state.user.isAuthenticated);
export const useUserLoading = () => useSelector((state) => state.user.loading);
export const useUserError = () => useSelector((state) => state.user.error);

// Dispatch hooks
export const useUserDispatch = () => {
  const dispatch = useDispatch();
  return {
    setUser: (userData) => dispatch(setUser(userData)),
    joinRoom: (roomData) => dispatch(joinRoom(roomData)),
    leaveRoom: () => dispatch(leaveRoom()),
    clearUser: () => dispatch(clearUser()),
    setLoading: (loading) => dispatch(setLoading(loading)),
    setError: (error) => dispatch(setError(error)),
    updateUserField: (field, value) => dispatch(updateUserField({ field, value })),
    hydrateUser: (userData) => dispatch(hydrateUser(userData)),
  };
};
