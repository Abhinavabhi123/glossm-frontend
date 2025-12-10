import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Paper,
  Grid,
  Divider,
  Button,
  TextField,
  Snackbar,
  Alert
} from '@mui/material';
import { Edit, Delete, Add } from '@mui/icons-material';
import {jwtDecode} from 'jwt-decode'; // Correct default import
import axiosInstance from '../../Api/api';

import defaultLogo from '../assets/img/GLOSSM-logo.png';
import defaultTaxDetails from '../assets/img/ss.png';
import defaultContactDetails from '../assets/img/footer.png';

const EditableImage = ({ src, alt, label, onEdit }) => (
  <Box sx={{ position: 'relative', textAlign: 'center' }}>
    <img
      src={src}
      alt={alt}
      style={{
        width: '100%',
        maxWidth: 200,
        height: 'auto',
        borderRadius: 4,
        boxShadow: '0px 2px 4px rgba(0,0,0,0.2)',
      }}
    />
    <input
      type="file"
      accept="image/*"
      style={{ display: 'none' }}
      id={`upload-${label}`}
      onChange={onEdit}
    />
    <label htmlFor={`upload-${label}`}>
      <IconButton
        component="span"
        sx={{
          position: 'absolute',
          top: 4,
          right: 4,
          backgroundColor: 'rgba(255,255,255,0.8)',
        }}
      >
        <Edit fontSize="small" />
      </IconButton>
    </label>
    <Typography variant="subtitle1" align="center" sx={{ mt: 1 }}>
      {label}
    </Typography>
  </Box>
);

const Profile = ({ setClientForm, setEmployeeForm }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    companyName: '',
    logo: '',
    taxDetails: '',
    contactDetails: '',
    bankAccounts: [],
  });
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');

  const [clientCount, setClientCount] = useState(0);
  const [teamMemberCount, setTeamMemberCount] = useState(0);
  const [userRole, setUserRole] = useState('');
  const [employee, setEmployee] = useState({})

  // Decode the token and set userRole (and optionally store name/employeeId)
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        console.log('decoded:',decoded);
        
        setUserRole(decoded.role);
        setEmployee({
          name: decoded.name,
          employeeId: decoded.employeeId
        });
      } catch (error) {
        console.error('Error decoding token:', error);
      }
    }
  }, []);

  // Fetch profile when the component mounts
  useEffect(() => {
    fetchProfile();
  }, []);

  // Fetch client and team member counts
  useEffect(() => {
    fetchClientCount();
    fetchTeamMemberCount();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await axiosInstance.get('/profile');
      setProfile(response.data.profile || {
        companyName: '',
        logo: '',
        taxDetails: '',
        contactDetails: '',
        bankAccounts: [],
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const fetchClientCount = async () => {
    try {
      const response = await axiosInstance.get('/clients');
      setClientCount(response.data.length);
    } catch (error) {
      console.error('Error fetching client count:', error);
    }
  };

  const fetchTeamMemberCount = async () => {
    try {
      const response = await axiosInstance.get('/user');
      const employees = response.data.filter(user => user.role === 'employee');
      setTeamMemberCount(employees.length);
    } catch (error) {
      console.error('Error fetching team member count:', error);
    }
  };

  const handleImageUpload = async (event, field) => {
    const file = event.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append(field, file);
    try {
      const response = await axiosInstance.put('/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProfile(response.data.profile);
      showSnackbar('Image uploaded successfully!', 'success');
    } catch (error) {
      console.error('Error uploading image:', error);
      showSnackbar('Failed to upload image', 'error');
    }
  };

  const handleBankChange = (index, field, value) => {
    const updatedAccounts = [...profile.bankAccounts];
    updatedAccounts[index][field] = value;
    setProfile({ ...profile, bankAccounts: updatedAccounts });
  };

  const addBankAccount = () => {
    setProfile({
      ...profile,
      bankAccounts: [
        ...profile.bankAccounts,
        { bankName: '', accountNumber: '', iban: '' }
      ],
    });
  };

  const deleteBankAccount = async (index) => {
    const bankAccountId = profile.bankAccounts[index]._id;
    try {
      await axiosInstance.delete(`/profile/${bankAccountId}`);
      const updatedAccounts = profile.bankAccounts.filter((_, i) => i !== index);
      setProfile({ ...profile, bankAccounts: updatedAccounts });
      showSnackbar('Bank account deleted successfully!', 'success');
    } catch (error) {
      console.error('Error deleting bank account:', error);
      showSnackbar('Failed to delete bank account', 'error');
    }
  };

  const saveBankAccounts = async () => {
    try {
      const response = await axiosInstance.put(
        '/profile',
        { bankAccounts: JSON.stringify(profile.bankAccounts) }
      );
      setProfile(response.data.profile);
      showSnackbar('Bank accounts saved successfully!', 'success');
    } catch (error) {
      console.error('Error saving bank accounts:', error);
      showSnackbar('Failed to save bank accounts', 'error');
    }
  };

  const showSnackbar = (message, severity) => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  return (
    <Box sx={{ p: 3 }}>
      {isEditing ? (
        // ---------------------- Edit Profile View ----------------------
        <Paper sx={{ p: 3, minHeight: '600px' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h4" gutterBottom>Edit Profile</Typography>
            <Button
              variant="outlined"
              sx={{
                mt: 1,
                borderColor: "#13213C",
                color: "#13213C",
                "&:hover": { borderColor: "#13213C" },
              }}
              onClick={() => setIsEditing(false)}
            >
              Cancel
            </Button>
          </Box>
          <Divider sx={{ my: 2 }} />
          <Grid container spacing={3}>
            <Grid item xs={12} sm={4}>
              <EditableImage
                src={profile.logo ? `http://backend.glossm.com${profile.logo}` : defaultLogo}
                alt="Logo"
                label="Company Logo"
                onEdit={(e) => handleImageUpload(e, 'logo')}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <EditableImage
                src={profile.taxDetails ? `https://backend.glossm.com${profile.taxDetails}` : defaultTaxDetails}
                alt="Tax Details"
                label="Tax Details"
                onEdit={(e) => handleImageUpload(e, 'taxDetails')}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <EditableImage
                src={profile.contactDetails ? `https://backend.glossm.com${profile.contactDetails}` : defaultContactDetails}
                alt="Contact Details"
                label="Contact Details"
                onEdit={(e) => handleImageUpload(e, 'contactDetails')}
              />
            </Grid>
          </Grid>
          <Divider sx={{ my: 2 }} />
          <Typography variant="h5" gutterBottom>Bank Accounts</Typography>
          {profile.bankAccounts.map((account, index) => (
            <Grid container spacing={2} key={index} sx={{ mb: 2 }}>
              <Grid item xs={12} sm={4}>
                <TextField
                  label="Bank Name"
                  fullWidth
                  value={account.bankName}
                  onChange={(e) => handleBankChange(index, 'bankName', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  label="Account Number"
                  fullWidth
                  value={account.accountNumber}
                  onChange={(e) => handleBankChange(index, 'accountNumber', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  label="IBAN"
                  fullWidth
                  value={account.iban}
                  onChange={(e) => handleBankChange(index, 'iban', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={1} sx={{ display: 'flex', alignItems: 'center' }}>
                <IconButton color="error" onClick={() => deleteBankAccount(index)}>
                  <Delete />
                </IconButton>
              </Grid>
            </Grid>
          ))}
          <Box sx={{ display: 'flex', gap: 4, mb: 2 }}>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={addBankAccount}
              sx={{
                backgroundColor: "#faa31b",
                "&:hover": { backgroundColor: "#FCD08A" },
                color: "#13213C",
              }}
            >
              Add Bank Account
            </Button>
            <Button
              variant="contained"
              onClick={saveBankAccounts}
              sx={{
                backgroundColor: "#faa31b",
                "&:hover": { backgroundColor: "#FCD08A" },
                color: "#13213C",
              }}
            >
              Save Bank Accounts
            </Button>
          </Box>
        </Paper>
      ) : (
        // ---------------------- Normal (View) Mode ----------------------
        <Paper sx={{ p: 2, textAlign: 'center', minHeight: '200px', width: '100%' }}>
          {/* Section 1: Company Info */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <img
              src={profile.logo ? `https://backend.glossm.com${profile.logo}` : defaultLogo}
              alt="Company Logo"
              style={{ width: 120, height: 'auto', borderRadius: 4 }}
            />
          </Box>
          <Divider sx={{ my: 2 }} />
          {/* Render Clients card always */}
          <Grid container spacing={4} sx={{ mb: 2 }}>
            <Grid item xs={12} sm={userRole === 'admin' ? 6 : 12}>
              <Paper sx={{ p: 2, textAlign: 'center', minHeight: '200px' }}>
                <Typography variant="h6" sx={{ mb: 1 }}>Clients</Typography>
                <Typography variant="h4" sx={{ mb: 2 }}>{clientCount}</Typography>
                <Button
                  variant="outlined"
                  startIcon={<Add />}
                  sx={{ borderColor: "#13213C", color: "#13213C", "&:hover": { borderColor: "#13213C" } }}
                  onClick={() => setClientForm(true)}
                >
                  Add Client
                </Button>
              </Paper>
            </Grid>
            {userRole === 'admin' && (
              <Grid item xs={12} sm={6}>
                <Paper sx={{ p: 2, textAlign: 'center', minHeight: '200px' }}>
                  <Typography variant="h6" sx={{ mb: 1 }}>Team Members</Typography>
                  <Typography variant="h4" sx={{ mb: 2 }}>{teamMemberCount}</Typography>
                  <Button
                    variant="outlined"
                    startIcon={<Add />}
                    sx={{ borderColor: "#13213C", color: "#13213C", "&:hover": { borderColor: "#13213C" } }}
                    onClick={() => setEmployeeForm(true)}
                  >
                    Add Team Member
                  </Button>
                </Paper>
              </Grid>
            )}
          </Grid>
          {/* If the user is not admin, display employee details after the Clients card */}
          {userRole !== 'admin' && (
            <Box sx={{ mt: 4 }}>
              <Typography variant="h6">Employee Details</Typography>
              <Typography variant="body1">Name: {employee.name || 'N/A'}</Typography>
              <Typography variant="body1">Employee ID: {employee.employeeId || 'N/A'}</Typography>
            </Box>
          )}
          {/* If admin, show the Edit Profile button */}
          {userRole === 'admin' && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Button
                variant="contained"
                startIcon={<Edit />}
                onClick={() => setIsEditing(true)}
                sx={{
                  backgroundColor: "#faa31b",
                  "&:hover": { backgroundColor: "#FCD08A" },
                  color: "#13213C",
                  padding: "10px 20px",
                  fontSize: "16px",
                }}
              >
                Edit Profile
              </Button>
            </Box>
          )}
        </Paper>
      )}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
      >
        <Alert onClose={handleSnackbarClose} severity={snackbarSeverity} sx={{ width: '100%' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Profile;
