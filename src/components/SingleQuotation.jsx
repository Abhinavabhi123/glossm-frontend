import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Paper,
  Typography,
  CircularProgress,
  Divider,
  Button,
  Grid,
 List,
  ListItem,
  ListItemText
} from "@mui/material";
import axiosInstance from "../../Api/api";

const QuotationDetails = () => {
  const { id } = useParams(); // expects the URL: /quotation/:id
  const [quotation, setQuotation] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingInvoices, setLoadingInvoices] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchQuotation = async () => {
      try {
        const response = await axiosInstance.get(`/quotation/${id}`);
        setQuotation(response.data);
      } catch (error) {
        console.error("Error fetching quotation:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuotation();
  }, [id]);

 useEffect(() => {
    const fetchInvoices = async () => {
      try {
        const response = await axiosInstance.get(`/invoice/${id}/invoices`);
        setInvoices(response.data.invoices);
      } catch (error) {
        console.error("Error fetching invoices:", error);
      } finally {
        setLoadingInvoices(false);
      }
    };

    fetchInvoices();
  }, [id]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (!quotation) {
    return (
      <Typography variant="h6" color="error" align="center" mt={4}>
        Work Order not found.
      </Typography>
    );
  }

  return (
    <Paper
      sx={{
        p: 4,
        maxWidth: 800,
        margin: "20px auto",
        borderRadius: 2,
        boxShadow: 3,
      }}
    >
      <Typography variant="h4" gutterBottom align="center">
        Work Order Details
      </Typography>
      <Divider sx={{ mb: 3 }} />

      <Grid container spacing={2}>
        {/* Customer Name & Quotation Date */}
        <Grid item xs={12} sm={6}>
          <Typography variant="subtitle1" color="textSecondary">
            <strong>Work order No:</strong>
          </Typography>
          <Typography variant="body1">{quotation.customerName}</Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography variant="subtitle1" color="textSecondary">
            <strong>Customer Name:</strong>
          </Typography>
          <Typography variant="body1">{quotation.customerName}</Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography variant="subtitle1" color="textSecondary">
            <strong>Date:</strong>
          </Typography>
          <Typography variant="body1">
            {new Date(quotation.quotationDate).toLocaleDateString()}
          </Typography>
        </Grid>

        {/* Invoice No & Working Location */}
        <Grid item xs={12} sm={6}>
          <Typography variant="subtitle1" color="textSecondary">
            <strong>Invoice No:</strong>
          </Typography>
          <Typography variant="body1">{quotation.invoiceNo}</Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography variant="subtitle1" color="textSecondary">
            <strong>Working Location:</strong>
          </Typography>
          <Typography variant="body1">{quotation.workingLocation}</Typography>
        </Grid>

        {/* Start Date & Finish Date */}
        <Grid item xs={12} sm={6}>
          <Typography variant="subtitle1" color="textSecondary">
            <strong>Start Date:</strong>
          </Typography>
          <Typography variant="body1">
            {new Date(quotation.startDate).toLocaleDateString()}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography variant="subtitle1" color="textSecondary">
            <strong>Finish Date:</strong>
          </Typography>
          <Typography variant="body1">
            {new Date(quotation.finishDate).toLocaleDateString()}
          </Typography>
        </Grid>

        {/* Start Time & Finish Time */}
        <Grid item xs={12} sm={6}>
          <Typography variant="subtitle1" color="textSecondary">
            <strong>Start Time:</strong>
          </Typography>
          <Typography variant="body1">{quotation.startTime}</Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography variant="subtitle1" color="textSecondary">
            <strong>Finish Time:</strong>
          </Typography>
          <Typography variant="body1">{quotation.finishTime}</Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography variant="subtitle1" color="textSecondary">
            <strong>Work Equipment:</strong>
          </Typography>
          <Typography variant="body1">{quotation.equipment}</Typography>
        </Grid>
        <Grid item xs={12} sm={12}>
          <Typography variant="subtitle1" color="textSecondary">
            <strong>Work Description:</strong>
          </Typography>
          <Typography variant="body1">{quotation.description}</Typography>
        </Grid>
 <Grid item xs={12}>
          <Typography variant="h6" gutterBottom>
            Invoices Associated with this Work Order
          </Typography>
          {loadingInvoices ? (
            <CircularProgress size={24} />
          ) : invoices.length ? (
            <List>
              {invoices.map((invoice) => (
                <ListItem key={invoice._id} disablePadding onClick={() => navigate(`/singleInvoice/${invoice._id}`)}>
                  <ListItemText
                    primary={`Invoice #${invoice.invoiceNo}`}
                    secondary={`Amount: Rs.${invoice.totals.totalAfterVAT}`}
                  />
                </ListItem>
              ))}
            </List>
          ) : (
            <Typography variant="body2" color="textSecondary">
              No invoices found for this work order.
            </Typography>
          )}
        </Grid>
      </Grid>

      <Box sx={{ mt: 4, textAlign: "center" }}>
        <Button
          variant="contained"
          onClick={() => navigate('/', { state: { showQuotationList: true } })}
          sx={{
            backgroundColor: "#faa31b",
            "&:hover": { backgroundColor: "#FCD08A" },
            color: "#13213C",
          }}
        >
          Back
        </Button>
      </Box>
    </Paper>
  );
};

export default QuotationDetails;
