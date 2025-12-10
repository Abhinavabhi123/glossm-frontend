import React, { useState, useEffect } from "react";
import {
  Box,
  Grid,
  TextField,
  Button,
  Typography,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  List,
  ListItem,
  ListItemText,
  Divider,
  Paper,
  Snackbar,
  Alert
} from "@mui/material";
import { LocalizationProvider, DatePicker } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { CloudUpload } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../Api/api";

const ClientForm = ({ onClose, clientId }) => {
  const [client, setClient] = useState({
    clientName: "",
    clientType: "Client",
    industry: "",
    lastDocumentSent: "",
    phoneNumber: "",
    email: "",
    country: "",
    logo: null,
    address: "",
    customerVAT: "",
    customerCR: ""
  });
   // Store clients fetched from backend
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const navigate = useNavigate()

  useEffect(() => {
    const fetchClient = async () => {
      try {
        const response = await axiosInstance.get(`/clients/${clientId}`); 
        const data = response.data
        setClient({
          clientName:data.clientName,
          clientType:data.clientType,
          industry:data.industry,
          lastDocumentSent:data.lastDocumentSent,
          phoneNumber:data.phoneNumber,
          email:data.email,
          country:data.country,
          address:data.address,
          customerCR:data.customerCR,
          customerVAT:data.customerVAT
        })
      } catch (error) {
        console.error("Error fetching clients:", error);
      }
    };
    if(clientId) {
      fetchClient();
    }

    
  }, []);

  const handleChange = (e) => {
    setClient({ ...client, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      setClient({ ...client, logo: e.target.files[0] }); 
    }
  };
  

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const clientData = {
        clientName: client.clientName,
        clientType: client.clientType,
        industry: client.industry,
        lastDocumentSent: client.lastDocumentSent,
        phoneNumber: client.phoneNumber,
        email: client.email,
        country: client.country,
        address: client.address,
        customerVAT: client.customerVAT,
        customerCR: client.customerCR,
      };
  
      if (clientId) {
        await axiosInstance.put(`/clients/${clientId}`, clientData, {
          headers: { "Content-Type": "application/json" },
        });
        setSnackbar({
          open: true,
          message: "Client details updated successfully",
          severity: "success",
        });
        navigate(`/singleClient/${clientId}`);
      } else {
        const response = await axiosInstance.post("/clients", clientData, {
          headers: { "Content-Type": "application/json" },
        });
        const newClientId = response.data.client._id;
        setSnackbar({
          open: true,
          message: "Client added successfully!",
          severity: "success",
        });
  
        setClient({
          clientName: "",
          clientType: "Client",
          industry: "",
          lastDocumentSent: "",
          phoneNumber: "",
          email: "",
          country: "",
          address: "",
          customerCR: "",
          customerVAT: "",
        });
  
        navigate(`/singleClient/${newClientId}`);
      }
    } catch (error) {
      console.error("Error submitting client data:", error);
      setSnackbar({
        open: true,
        message: "Error submitting client details. Please try again.",
        severity: "error",
      });
    }
  };
  

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Grid container spacing={3} sx={{ display:'flex', justifyContent:'center'}}>
        {/* Left Side - Form */}
        <Grid item xs={12} md={9}>
          <Paper sx={{ p: 3, backgroundColor: "white" }}>
            <form onSubmit={handleSubmit}>
              <Typography variant="h6" gutterBottom>
                Client Information
              </Typography>

              {/* Logo Upload */}
              {/* <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", mb: 2 }}>
                {client.logo && (
                  <img
                    src={URL.createObjectURL(client.logo)}
                    alt="Client Logo"
                    width={100}
                    height={100}
                    style={{ objectFit: "contain" }}
                  />
                )}
                <Button variant="contained" sx={{
                  backgroundColor: "#faa31b",
                  "&:hover": { backgroundColor: "#FCD08A" },
                  color: "#13213C",
                }} component="label" startIcon={<CloudUpload />}>
                  Upload Logo
                  <input type="file" hidden onChange={handleFileChange} />
                </Button>
              </Box> */}

              <TextField label="Client Name" name="clientName" fullWidth margin="normal" value={client.clientName} onChange={handleChange} />

              <FormControl fullWidth margin="normal">
                <InputLabel sx={{ backgroundColor:'white' }}>Client Type</InputLabel>
                <Select name="clientType" value={client.clientType} onChange={handleChange}>
                  <MenuItem value="Client">Client</MenuItem>
                  <MenuItem value="Prospect">Prospect</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth margin="normal">
                <InputLabel sx={{ backgroundColor:'white' }}>Industry</InputLabel>
                <Select name="industry" value={client.industry} onChange={handleChange}>
                  <MenuItem value="IT">IT</MenuItem>
                  <MenuItem value="Manufacturing">Manufacturing</MenuItem>
                  <MenuItem value="Retail">Retail</MenuItem>
                  <MenuItem value="Other">Other</MenuItem>
                </Select>
              </FormControl>

              {/* <FormControl fullWidth margin="normal">
                <DatePicker label="Last Document Sent" value={client.lastDocumentSent} onChange={(newValue) => handleChange({ target: { name: "lastDocumentSent", value: newValue } })} renderInput={(params) => <TextField {...params} fullWidth />} />
              </FormControl> */}
                            <FormControl fullWidth margin="normal">
                <InputLabel sx={{ backgroundColor:'white' }}>Country</InputLabel>
                <Select name="country" value={client.country} onChange={handleChange}>
                  <MenuItem value="India">India</MenuItem>
                  <MenuItem value="USA">USA</MenuItem>
                  <MenuItem value="UK">UK</MenuItem>
                  <MenuItem value="Other">Other</MenuItem>
                </Select>
              </FormControl>

              <TextField label="Phone Number" name="phoneNumber" fullWidth margin="normal" value={client.phoneNumber} onChange={handleChange} />

              <TextField label="Email" name="email" fullWidth margin="normal" value={client.email} onChange={handleChange} />
              <TextField label="Address" name="address" fullWidth margin="normal" value={client.address} onChange={handleChange} />
              <TextField label="Customer VAT" name="customerVAT" fullWidth margin="normal" value={client.customerVAT} onChange={handleChange} />
              <TextField label="Customer CR" name="customerCR" fullWidth margin="normal" value={client.customerCR} onChange={handleChange} />

              <Box display="flex" justifyContent="space-between" mt={2}>
                <Button variant="outlined" sx={{
                  color: "#13213C",
                  borderColor: "#13213C",
                  "&:hover": {
                    borderColor: "#13213C",
                    backgroundColor: "rgba(19, 33, 60, 0.1)",
                  },
                }} onClick={onClose}>Cancel</Button>
                <Button variant="contained" sx={{
                  backgroundColor: '#faa31b',
                  '&:hover': { backgroundColor: '#FCD08A' },
                  color: '#13213C'
                }} type="submit">{ clientId ? "Update" : "Save" }</Button>
              </Box>
            </form>
          </Paper>
        </Grid>

        {/* Right Side - Client List */}
        {/* <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, backgroundColor: "white" }}>
            <Typography variant="h6" gutterBottom>
              Clients
            </Typography>
            <List>
              {clients.map((client) => (
                <React.Fragment key={client.id}>
                  <ListItem button>
                    <ListItemText primary={client.clientName} />
                  </ListItem>
                  <Divider />
                </React.Fragment>
              ))}
            </List>
          </Paper>
        </Grid> */}
      </Grid>
            <Snackbar
              open={snackbar.open}
              autoHideDuration={4000}
              onClose={() => setSnackbar({ ...snackbar, open: false })}
              anchorOrigin={{ vertical: "top", horizontal: "right" }}
            >
              <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
            </Snackbar>
    </LocalizationProvider>
  );
};

export default ClientForm;
