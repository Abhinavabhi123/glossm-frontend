import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Box,
  Paper,
  Typography,
  CardMedia,
  CircularProgress,
  Grid,
  Divider,
  Button
} from "@mui/material";
import axiosInstance from "../../Api/api";
import { useNavigate } from "react-router-dom";

const ClientDetails = () => {
  const { id } = useParams(); // expects URL: /client/:id
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate()

  useEffect(() => {
    const fetchClient = async () => {
      try {
        const response = await axiosInstance.get(`/clients/${id}`);
        setClient(response.data);
      } catch (error) {
        console.error("Error fetching client details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchClient();
  }, [id]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (!client) {
    return (
      <Typography variant="h6" color="error" align="center" mt={4}>
        Client not found.
      </Typography>
    );
  }

  return (
    <Paper sx={{ p: 4, maxWidth: 800, margin: "20px auto", borderRadius: 2, boxShadow: 3 }}>
      <Typography variant="h4" gutterBottom align="center">
        {client.clientName}
      </Typography>
      <Divider sx={{ mb: 2 }} />
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <Typography variant="subtitle1">
            <strong>Type:</strong> {client.clientType}
          </Typography>
          <Typography variant="subtitle1">
            <strong>Industry:</strong> {client.industry || "N/A"}
          </Typography>
          <Typography variant="subtitle1">
            <strong>Email:</strong> {client.email}
          </Typography>
          <Typography variant="subtitle1">
            <strong>Phone:</strong> {client.phoneNumber || "N/A"}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography variant="subtitle1">
            <strong>Country:</strong> {client.country || "N/A"}
          </Typography>
          <Typography variant="subtitle1">
            <strong>Address:</strong> {client.address || "N/A"}
          </Typography>
          <Typography variant="subtitle1">
            <strong>Customer VAT:</strong> {client.customerVAT || "N/A"}
          </Typography>
          <Typography variant="subtitle1">
            <strong>Customer CR:</strong> {client.customerCR || "N/A"}
          </Typography>
        </Grid>
      </Grid>
      <Box mt={2}>
        <Typography variant="subtitle1">
          <strong>Last Document Sent:</strong>{" "}
          {client.lastDocumentSent
            ? new Date(client.lastDocumentSent).toLocaleDateString()
            : "N/A"}
        </Typography>
      </Box>
      {/* {client.logo && (
        <Box mt={3} display="flex" justifyContent="center">
          <CardMedia
            component="img"
            image={client.logo}
            alt={`${client.clientName} logo`}
            sx={{ width: 150, height: 150, borderRadius: 1 }}
          />
        </Box>
      )} */}
                <Button variant="contained" onClick={() => navigate('/', { state: { showClientList: true } })} sx={{
              backgroundColor: '#faa31b',
              '&:hover': { backgroundColor: '#FCD08A' },
              color: '#13213C'
          }}>
              Back
          </Button>
    </Paper>
  );
};

export default ClientDetails;
