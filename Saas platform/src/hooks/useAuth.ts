import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { RootState, AppDispatch } from '../store';
import { 
  getCurrentUser, 
  logout, 
  setAuthenticated,
  clearError 
} from '../store/slices/authSlice';

export const useAuth = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { user, token, isAuthenticated, isLoading, error } = useSelector(
    (state: RootState) => state.auth
  );

  useEffect(() => {
    const initializeAuth = async () => {
      if (token && !user) {
        try {
          await dispatch(getCurrentUser()).unwrap();
          dispatch(setAuthenticated(true));
        } catch (error) {
          dispatch(logout());
          navigate('/login');
        }
      } else if (!token) {
        dispatch(setAuthenticated(false));
      }
    };

    initializeAuth();
  }, [token, user, dispatch, navigate]);

  const handleLogout = async () => {
    await dispatch(logout()).unwrap();
    navigate('/login');
  };

  const clearAuthError = () => {
    dispatch(clearError());
  };

  return {
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    logout: handleLogout,
    clearError: clearAuthError,
  };
};
