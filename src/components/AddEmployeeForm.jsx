import React, { useState } from 'react';
import { Box, Button, TextField, Typography, Snackbar, Alert, Paper } from '@mui/material';
import axiosInstance from '../../Api/api';

const AddEmployeeForm = ({ onSuccess, onError }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('')
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Replace '/team-members' with your endpoint for adding an employee.
      const response = await axiosInstance.post('/user/employee', { email, password, name });
      setSnackbarMessage('Employee added successfully!');
      setSnackbarSeverity('success');
      setSnackbarOpen(true);
      setEmail('');
      setPassword('');
      setName('');
      if (onSuccess) onSuccess(response.data);
    } catch (error) {
      setSnackbarMessage('Failed to add employee');
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
      if (onError) onError(error);
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{ p: 2, border: '1px solid #ddd', borderRadius: 2, maxWidth: 400, mx: 'auto' }}
    ><Paper sx={{ p:2}}>
            <Typography variant="h6" sx={{ mb: 2, color:'black' }}>
        Add Employee
      </Typography>
      <TextField
        label="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        fullWidth
        required
        sx={{ mb: 2 }}
      />
      <TextField
        label="Email"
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
        type="submit"
        variant="contained"
        sx={{
          backgroundColor: "#faa31b",
          color: "#13213C",
          "&:hover": { backgroundColor: "#FCD08A" },
          width: '100%',
        }}
      >
        Add Employee
      </Button>
    </Paper>

      <Snackbar open={snackbarOpen} autoHideDuration={6000} onClose={() => setSnackbarOpen(false)}>
        <Alert onClose={() => setSnackbarOpen(false)} severity={snackbarSeverity} sx={{ width: '100%' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AddEmployeeForm;
