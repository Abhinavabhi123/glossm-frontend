import React, { useEffect, useState } from 'react';
import {
  TableContainer,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Box,
  Paper,
  Typography,
  Popover,
  TextField,
  Button,
  Select,
  MenuItem,
  Autocomplete,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Snackbar,
  Alert
} from '@mui/material';
import { FilterAlt, Add, Edit, Delete } from "@mui/icons-material";
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../Api/api';

const initialFilterValues = {
    name: '',
    type: '',
    industry: '',
    country: '',
    lastCommun: '',
  };

const ClientsList = ({ setId, setList, setForm }) => {
  const [clients, setClients] = useState([]);
    const [filterAnchorEl, setFilterAnchorEl] = useState(null);
    const [filterValues, setFilterValues] = useState(initialFilterValues);
    const industries = ["IT", "Manufacturing", "Retail", "Construction", "Other"];
const clientTypes = ["Client", "Prospect"];
const [clientNames, setClientNames] = useState([]);
const [countries, setCountries] = useState([]);
const [dialogOpen, setDialogOpen] = useState(false);
const [clientId, setClientId] = useState('')
const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
const navigate = useNavigate()

useEffect(() => {
  // Fetch all clients initially
  const fetchClients = async () => {
    try {
      const response = await axiosInstance.get('/clients');
      setClients(response.data);
      const names = [...new Set(response.data.map(client => client.clientName))]; // Extract unique names
      setClientNames(names);
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };

  fetchClients();
}, []);
useEffect(() => {
  // Fetch country list
  const fetchCountries = async () => {
    try {
      const response = await fetch("https://restcountries.com/v3.1/all");
      const data = await response.json();
      const countryNames = data.map(country => country.name.common).sort();
      setCountries(countryNames);
    } catch (error) {
      console.error("Error fetching countries:", error);
    }
  };

  fetchCountries();
}, []);
    const applyFilters = async () => {
      try {
        const params = {};
        if (filterValues.name) params.name = filterValues.name;
        if (filterValues.type) params.type = filterValues.type;
        if (filterValues.industry) params.industry = filterValues.industry;
        if (filterValues.country) params.country = filterValues.country;
        if (filterValues.lastCommun) params.lastCommun = filterValues.lastCommun;
        const response = await axiosInstance.get('/clients', { params });
        console.log(response.data);
        
        setClients(response.data);
      } catch (error) {
        console.error('Error fetching clients:', error);
      }
      handleCloseFilter();
    };
        
  const handleFilterClick = (event) => {
    setFilterAnchorEl(event.currentTarget);
  };

  const handleCloseFilter = () => {
    setFilterAnchorEl(null);
  };
  const popoverOpen = Boolean(filterAnchorEl);
  const popoverId = popoverOpen ? 'filter-popover' : undefined;
  const handleDateChange = (e) => {
    const localDate = e.target.value; // "YYYY-MM-DD" format from input
    const utcDate = new Date(localDate + "T00:00:00.000Z"); // Force UTC midnight
    setFilterValues({ ...filterValues, lastCommun: utcDate.toISOString().split("T")[0] });
  };
  const handleEdit = async (clientId) => {
    setId(clientId)
    setForm(true)
    setList(false)
  }
  const openDeleteDialog = (clientId) => {
    setClientId(clientId);
    setDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    setDialogOpen(false);
    setClientId(null);
  };
  const confirmDelete = async () => {
    try {
      await axiosInstance.delete(`/clients/${clientId}`);
      setClients(clients.filter((client) => client._id !== clientId));
      setSnackbar({ open: true, message: "Invoice deleted successfully!", severity: "success" });
    } catch (error) {
      console.error("Error deleting invoice:", error);
      setSnackbar({ open: true, message: "Error deleting invoice. Please try again.", severity: "error" });
    } finally {
      closeDeleteDialog();
    }
  };
  
  return (
    <Box sx={{}}>
      <Box mb={2} sx={{ display: 'flex', justifyContent: 'space-between' }}>
        <Button
          variant="contained"
          startIcon={<FilterAlt />}
          onClick={handleFilterClick}
          sx={{
            backgroundColor: '#faa31b',
            '&:hover': { backgroundColor: '#FCD08A' },
            color: '#13213C'
          }}
        >
          Filters
        </Button>
                  <Button
                    variant="contained"
                    startIcon={<Add/>}
                    onClick={() => {
                      setForm(true)
                    }}
                    sx={{
                      backgroundColor: "#faa31b",
                      "&:hover": { backgroundColor: "#FCD08A" },
                      color: "#13213C",
                    }}
                  >
                    New Client
                  </Button>
      </Box>
      <Paper>
      <TableContainer component={Paper} sx={{ width: '100%'}}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell>  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Typography variant="body1">Name</Typography>
                <IconButton size="small" onClick={handleFilterClick}>
                  <FilterAlt fontSize="small" />
                </IconButton>
              </Box></TableCell>
              <TableCell>  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Typography variant="body1">Client / Prospect</Typography>
                <IconButton size="small" onClick={handleFilterClick}>
                  <FilterAlt fontSize="small" />
                </IconButton>
              </Box></TableCell>
              <TableCell>  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Typography variant="body1">Industry</Typography>
                <IconButton size="small" onClick={handleFilterClick}>
                  <FilterAlt fontSize="small" />
                </IconButton>
              </Box></TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Typography variant="body1">Country</Typography>
                <IconButton size="small" onClick={handleFilterClick}>
                  <FilterAlt fontSize="small" />
                </IconButton>
              </Box></TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Typography variant="body1">Last Communication Date</Typography>
                <IconButton size="small" onClick={handleFilterClick}>
                  <FilterAlt fontSize="small" />
                </IconButton>
              </Box></TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Typography variant="body1">Actions</Typography>
              </Box></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {clients.map((client) => (
              <TableRow key={client._id}>
                <TableCell onClick={() => navigate(`/singleClient/${client._id}`)}>{client.clientName}</TableCell>
                <TableCell onClick={() => navigate(`/singleClient/${client._id}`)}>{client.clientType}</TableCell>
                <TableCell onClick={() => navigate(`/singleClient/${client._id}`)}>{client.industry}</TableCell>
                <TableCell onClick={() => navigate(`/singleClient/${client._id}`)}>{client.phoneNumber}</TableCell>
                <TableCell onClick={() => navigate(`/singleClient/${client._id}`)}>{client.email}</TableCell>
                <TableCell onClick={() => navigate(`/singleClient/${client._id}`)}>{client.country}</TableCell>
                <TableCell onClick={() => navigate(`/singleClient/${client._id}`)}>
                  {client.lastDocumentSent
                    ? new Date(client.lastDocumentSent).toLocaleDateString()
                    : '-'}
                </TableCell>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>
                  <IconButton onClick={() => handleEdit(client._id)} color="primary">
                    <Edit />
                  </IconButton>
                  <IconButton onClick={() => openDeleteDialog(client._id)} color="error">
                    <Delete />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        </TableContainer>
      </Paper>
            <Dialog
              open={dialogOpen}
              onClose={closeDeleteDialog}
              aria-labelledby="delete-dialog-title"
              aria-describedby="delete-dialog-description"
            >
              <DialogTitle id="delete-dialog-title">Confirm Deletion</DialogTitle>
              <DialogContent>
                <DialogContentText id="delete-dialog-description">
                  Are you sure you want to delete this invoice?
                </DialogContentText>
              </DialogContent>
              <DialogActions>
                <Button onClick={closeDeleteDialog} color="primary">
                  Cancel
                </Button>
                <Button onClick={confirmDelete} color="error" autoFocus>
                  Delete
                </Button>
              </DialogActions>
            </Dialog>
      <Popover
        open={Boolean(filterAnchorEl)}
        anchorEl={filterAnchorEl}
        onClose={handleCloseFilter}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      >
        <Box p={2} sx={{ display: 'flex', flexDirection: 'column', gap: 2, width: 300 }}>
          <Autocomplete
            options={clients.map(client => client.clientName)}
            renderInput={(params) => <TextField {...params} label="Name" />}
            value={filterValues.name}
            onChange={(event, newValue) => setFilterValues({ ...filterValues, name: newValue || '' })}
            freeSolo
          />
          <Autocomplete
            options={clientTypes}
            renderInput={(params) => <TextField {...params} label="Type" />}
            value={filterValues.type}
            onChange={(event, newValue) => setFilterValues({ ...filterValues, type: newValue || '' })}
          />
          <Autocomplete
            options={industries}
            renderInput={(params) => <TextField {...params} label="Industry" />}
            value={filterValues.industry}
            onChange={(event, newValue) => setFilterValues({ ...filterValues, industry: newValue || '' })}
          />
          <Autocomplete
            options={countries}
            renderInput={(params) => <TextField {...params} label="Country" />}
            value={filterValues.country}
            onChange={(event, newValue) => setFilterValues({ ...filterValues, country: newValue || '' })}
          />
          <TextField
            label="Last Communicated"
            type="date"
            value={filterValues.lastCommun}
            onChange={handleDateChange}
            InputLabelProps={{ shrink: true }}
          />
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button 
              variant="outlined" 
              onClick={() => setFilterValues(initialFilterValues)}
              sx={{
                color: "#13213C",
                borderColor: "#13213C",
                "&:hover": {
                  borderColor: "#13213C",
                  backgroundColor: "rgba(19, 33, 60, 0.1)",
                },
              }}
            >
              Reset
            </Button>
            <Button 
              variant="contained" 
              onClick={applyFilters}
              sx={{
                backgroundColor: '#faa31b',
                '&:hover': { backgroundColor: '#FCD08A' },
                color: '#13213C'
              }}
            >
              Apply
            </Button>
          </Box>
        </Box>
      </Popover>
            <Snackbar
              open={snackbar.open}
              autoHideDuration={4000}
              onClose={() => setSnackbar({ ...snackbar, open: false })}
              anchorOrigin={{ vertical: "top", horizontal: "right" }}
            >
              <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
            </Snackbar>
    </Box>
  );
};

export default ClientsList;
