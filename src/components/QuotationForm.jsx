import React, { useState, useEffect } from "react";
import {
  Box,
  Grid,
  TextField,
  Button,
  Typography,
  Snackbar,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextareaAutosize,
} from "@mui/material";
import { DesktopDatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import axiosInstance from "../../Api/api";
import { useNavigate } from "react-router-dom";

const QuotationForm = (Props) => {
  const { onClose, quotationId } = Props;
  const [quotations, setQuotations] = useState([]);
  const [quotation, setQuotation] = useState({
    customerName: "",
    quotationDate: new Date(),
    invoiceNo: "",
    workingLocation: "",
    equipment: "",
    startDate: new Date(),
    finishDate: new Date(),
    startTime: "",
    finishTime: "",
    description: "",
    items: [{ name: "", quantity: 1, price: 0 }],
    discount: 0,
    tax: 0,
    isOrderClosed: false,
    closeComment: "",
  });
  const [errors, setErrors] = useState({});
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const [clients, setClients] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchQuotations();
    if (quotationId) {
      fetchQuotation(quotationId);
    }
  }, [quotationId]);

  useEffect(() => {
    // Fetch clients from backend on component mount
    const fetchClients = async () => {
      try {
        const response = await axiosInstance.get("/clients");
        setClients(response.data);
      } catch (error) {
        console.error("Error fetching clients:", error);
      }
    };

    fetchClients();
  }, []);

  const fetchQuotations = async () => {
    try {
      const response = await axiosInstance.get("/quotation");
      setQuotations(response.data || []);
    } catch (error) {
      console.error("Error fetching quotations:", error);
    }
  };

  const fetchQuotation = async (id) => {
    try {
      const response = await axiosInstance.get(`/quotation/${id}`);
      console.log(response, "response");
      setQuotation(response.data);
    } catch (error) {
      console.error("Error fetching quotation:", error);
    }
  };

  const handleChange = (e) => {
    setQuotation({ ...quotation, [e.target.name]: e.target.value });
  };

  const handleDateChange = (date) => {
    setQuotation({ ...quotation, quotationDate: date });
  };

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...quotation.items];
    updatedItems[index][field] = value;
    setQuotation({ ...quotation, items: updatedItems });
  };

  const addItem = () => {
    setQuotation({
      ...quotation,
      items: [...quotation.items, { name: "", quantity: 1, price: 0 }],
    });
  };

  const removeItem = (index) => {
    const updatedItems = quotation.items.filter((_, i) => i !== index);
    setQuotation({ ...quotation, items: updatedItems });
  };

  const calculateTotal = () => {
    const subtotal = quotation.items.reduce(
      (sum, item) => sum + item.quantity * item.price,
      0
    );
    const total =
      parseFloat(subtotal) +
      parseFloat(quotation.tax) -
      parseFloat(quotation.discount);
    return isNaN(total) || total === Infinity
      ? "0.00"
      : Number(total).toFixed(2);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!quotation.customerName)
      newErrors.customerName = "Customer Name is required";
    if (!quotation.quotationDate)
      newErrors.quotationDate = "Quotation Date is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const quotationData = {
      ...quotation,
    };

    if (quotationId) {
      await updateQuotation(quotationId, quotationData);
    } else {
      await createQuotation(quotationData);
    }
  };

  const createQuotation = async (quotationData) => {
    try {
      const response = await axiosInstance.post("/quotation", quotationData);
      const newQuotationId = response.data.newQuotation._id;
      setSnackbar({
        open: true,
        message: "Quotation added successfully!",
        severity: "success",
      });
      fetchQuotations();
      resetForm();
      navigate(`/singleQuotation/${newQuotationId}`);
    } catch (error) {
      console.error("Error creating quotation:", error);
      setSnackbar({
        open: true,
        message: "Error adding quotation. Please try again.",
        severity: "error",
      });
    }
  };

  const updateQuotation = async (id, quotationData) => {
    try {
      await axiosInstance.put(`/quotation/${id}`, quotationData);
      setSnackbar({
        open: true,
        message: "Quotation updated successfully!",
        severity: "success",
      });
      fetchQuotations();
      resetForm();
    } catch (error) {
      console.error("Error updating quotation:", error);
      setSnackbar({
        open: true,
        message: "Error updating quotation. Please try again.",
        severity: "error",
      });
    }
  };

  const deleteQuotation = async (id) => {
    try {
      await axiosInstance.delete(`/quotation/${id}`);
      setSnackbar({
        open: true,
        message: "Quotation deleted successfully!",
        severity: "success",
      });
      fetchQuotations();
    } catch (error) {
      console.error("Error deleting quotation:", error);
      setSnackbar({
        open: true,
        message: "Error deleting quotation. Please try again.",
        severity: "error",
      });
    }
  };

  const resetForm = () => {
    setQuotation({
      customerName: "",
      quotationDate: new Date(),
      invoiceNo: "",
      workingLocation: "",
      equipment: "",
      startDate: new Date(),
      finishDate: new Date(),
      startTime: "",
      finishTime: "",
      items: [{ name: "", quantity: 1, price: 0 }],
      discount: 0,
      tax: 0,
    });
    setErrors({});
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Grid container spacing={3} sx={{ p: 3 }}>
        <Grid item xs={12}>
          <Box
            sx={{
              p: 3,
              boxShadow: "0px 4px 10px rgba(0, 0, 0, 0.2)",
              borderRadius: "5px",
              backgroundColor: "white",
            }}
          >
            <Typography variant="h6" gutterBottom>
              {quotationId ? "Edit Quotation" : "Create New Quotation"}
            </Typography>
            {/* <TextField
              label="Customer Name"
              name="customerName"
              fullWidth
              margin="normal"
              onChange={handleChange}
              value={quotation.customerName}
              error={!!errors.customerName}
              helperText={errors.customerName}
            /> */}
            <FormControl fullWidth margin="normal">
              <InputLabel>Client Name</InputLabel>
              <Select
                name="customerName"
                value={quotation.customerName}
                onChange={handleChange}
              >
                {clients.map((client) => (
                  <MenuItem key={client._id} value={client.clientName}>
                    {client.clientName}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <DesktopDatePicker
              label="Quotation Date"
              inputFormat="dd/MM/yyyy"
              value={new Date(quotation.quotationDate)}
              onChange={handleDateChange}
              renderInput={(params) => (
                <TextField
                  {...params}
                  margin="normal"
                  error={!!errors.quotationDate}
                  helperText={errors.quotationDate}
                  fullWidth
                />
              )}
            />

            {/* Additional Text Fields */}
            <TextField
              label="Invoice Number"
              name="invoiceNo"
              fullWidth
              margin="normal"
              onChange={handleChange}
              value={quotation.invoiceNo}
            />
            <TextField
              label="Working Location"
              name="workingLocation"
              fullWidth
              margin="normal"
              onChange={handleChange}
              value={quotation.workingLocation}
            />

            {/* Replace standard text fields with date pickers for Start Date and Finish Date */}
            <Box display="flex" gap={2}>
              <DesktopDatePicker
                label="Start Date"
                inputFormat="dd/MM/yyyy"
                value={new Date(quotation.startDate)}
                onChange={(newDate) =>
                  setQuotation({ ...quotation, startDate: newDate })
                }
                renderInput={(params) => (
                  // <TextField {...params} fullWidth margin="normal" />
                  <TextField
                    {...params}
                    fullWidth
                    margin="normal"
                    InputProps={{
                      ...params.InputProps,
                      endAdornment: params.InputProps?.endAdornment, 
                    }}
                  />
                )}
                sx={{ flex: 1 }}
              />
              <DesktopDatePicker
                label="Finish Date"
                inputFormat="dd/MM/yyyy"
                value={new Date(quotation.finishDate)}
                onChange={(newDate) =>
                  setQuotation({ ...quotation, finishDate: newDate })
                }
                renderInput={(params) => (
                  <TextField {...params} fullWidth margin="normal" />
                )}
                sx={{ flex: 1 }}
              />
            </Box>

            <TextField
              label="Start Time"
              name="startTime"
              type="time"
              fullWidth
              margin="normal"
              InputLabelProps={{ shrink: true }}
              onChange={handleChange}
              value={quotation.startTime}
            />
            <TextField
              label="Finish Time"
              name="finishTime"
              type="time"
              fullWidth
              margin="normal"
              InputLabelProps={{ shrink: true }}
              onChange={handleChange}
              value={quotation.finishTime}
            />
            <TextField
              label="Work Description"
              name="description"
              fullWidth
              margin="normal"
              rows={4}
              InputLabelProps={{ shrink: true }}
              onChange={handleChange}
              value={quotation.description}
            />
            <TextField
              label="Work Equipment"
              name="equipment"
              fullWidth
              margin="normal"
              rows={4}
              InputLabelProps={{ shrink: true }}
              onChange={handleChange}
              value={quotation.equipment}
            />
            <Box
              sx={{
                display: "flex",
                justifyContent: "flex-start",
              }}
            >
              <Button
                variant="contained"
                onClick={() =>
                  setQuotation((prev) => ({ ...prev, isOrderClosed: true }))
                }
                disabled={quotation.isOrderClosed}
                sx={{
                  outline: "none",
                  border: "none",
                  "&:focus": {
                    outline: "none",
                  },
                }}
              >
                {quotation.isOrderClosed ? "Order Closed" : "Close Order"}
              </Button>
            </Box>
            <Box
              sx={{
                display: "flex",
                justifyContent: "flex-start",
                margin: "1rem 0",
              }}
            >
              {quotation.isOrderClosed && (
                <TextareaAutosize
                  maxRows={4}
                  aria-label="maximum height"
                  placeholder="Enter your order comments"
                  onChange={(e) =>
                    setQuotation((prev) => ({
                      ...prev,
                      closeComment: e.target.value,
                    }))
                  }
                  value={quotation?.closeComment}
                  style={{
                    width: "100%",
                    backgroundColor: "white",
                    minHeight: "5rem",
                    border: "1px solid black",
                    borderRadius: "5px",
                    color: "black",
                    padding: "1rem",
                  }}
                />
              )}
            </Box>
            <Box display="flex" justifyContent="space-between" mt={2}>
              <Button
                variant="contained"
                sx={{ backgroundColor: "#faa31b" }}
                onClick={handleSubmit}
              >
                {quotationId ? "Update Work Order" : "Save Work Order"}
              </Button>
              <Button
                variant="outlined"
                onClick={onClose}
                sx={{ color: "#13213C", borderColor: "#13213C" }}
              >
                Cancel
              </Button>
            </Box>
          </Box>
        </Grid>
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

export default QuotationForm;
