import React, { useState, useEffect } from 'react';
import { Box, Paper, Typography, TextField, Button, Snackbar, Alert } from '@mui/material';
import axiosInstance from '../../Api/api';
import defaultLogo from '../assets/img/GLOSSM-logo.png';
import { useNavigate } from 'react-router-dom';

const Login = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');
    const [profile, setProfile] = useState({
        logo: '',
        taxDetails: '',
        contactDetails: '',
        bankAccounts: [],
    });
    const navigate = useNavigate()

        useEffect(() => {
          const loggedIn = localStorage.getItem('token')
          if(loggedIn) navigate('/')
        })

    useEffect(() => {
        fetchProfile();
      }, []);
    
      const fetchProfile = async () => {
        try {
          const response = await axiosInstance.get('/profile');
          console.log(response.data.profile);
          
          setProfile(response.data.profile || {
            logo: '',
            taxDetails: '',
            contactDetails: '',
            bankAccounts: [],
          });
        } catch (error) {
          console.error('Error fetching profile:', error);
        }
      };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axiosInstance.post('/user', { email, password });
      localStorage.setItem('token',response.data.token)
      setSnackbarMessage('Login successfull');
      setSnackbarSeverity('success');
      setSnackbarOpen(true);
      navigate('/')
    } catch (error) {
      console.error('Login error:', error);
      setSnackbarMessage('Login failed. Please check your credentials.');
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
    }
  };

  return (
    // <Box
    //   sx={{
    //     display: 'flex',
    //     justifyContent: 'center',
    //     alignItems: 'center',
    //     height: '100vh',      // exactly fill the viewport
    //     backgroundColor: '#f5f5f5',
    //     p: 2,
    //     overflow: 'hidden'    // prevent extra scrolling
    //   }}
    // >
    <>
        <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#f5f5f5',
        p: 2,
        overflow: 'hidden',
      }}
    >
      <Paper sx={{ p: 4, maxWidth: 400, width: '100%' }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
          <img src={`https://backend.glossm.com${profile.logo}`} alt="Company Logo" style={{ width: 150, height: 'auto' }} />
        </Box>
        <Typography variant="h5" align="center" sx={{ mb: 3 }}>
          Login
        </Typography>
        <form onSubmit={handleSubmit}>
          <TextField
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            fullWidth
            required
            sx={{ mb: 2 }}
          />
          <TextField
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            fullWidth
            required
            sx={{ mb: 2 }}
          />
          <Button
            variant="contained"
            type="submit"
            fullWidth
            sx={{
              backgroundColor: '#faa31b',
              color: '#13213C',
              '&:hover': { backgroundColor: '#FCD08A' },
            }}
          >
            Login
          </Button>
        </form>
      </Paper>
      </Box>
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert onClose={() => setSnackbarOpen(false)} severity={snackbarSeverity} sx={{ width: '100%' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar></>
    // </Box>
  );
};

export default Login;
