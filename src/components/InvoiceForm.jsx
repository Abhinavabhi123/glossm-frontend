import React, { useState, useEffect } from "react";
import {
  Box,
  TextField,
  Button,
  Grid,
  Paper,
  Typography,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
} from "@mui/material";
import { LocalizationProvider, DatePicker } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { Snackbar, Alert } from "@mui/material";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../Api/api";

const TaxInvoiceForm = (Props) => {
  const { onClose, invoiceId } = Props;
  // Customer Details state
  const [customerData, setCustomerData] = useState({
    customer: "",
    customerName: "",
    address: "",
    customerVAT: "",
    customerCR: "",
    email: "",
  });

  // Invoice Details state
  const [invoiceData, setInvoiceData] = useState({
    invoiceNo: "",
    invoiceDate: null,
    paymentWay: "",
    dueDate: null,
    period: "",
    paymentDescription: "",
  });

  // Products state (an array for multiple product rows)
  const [products, setProducts] = useState([
    { description: "", unit: "", qty: "", price: "", total: "0.00" },
  ]);

  // Totals state
  const [totals, setTotals] = useState({
    totalBeforeVAT: "0.00",
    discountAmount: "0.00",
    vatAmount: "0.00",
    totalAfterVAT: "0.00",
  });

  const [purchaseOrder, setPurchaseOrder] = useState("");
  const [clients, setClients] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [selectedQuotation, setSelectedQuotation] = useState("");
  const [selectedClient, setSelectedClient] = useState("");
  const [invoiceNo, setInvoiceNo] = useState("");
  const [includeVAT, setIncludeVAT] = useState(false);
  const navigate = useNavigate();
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

  useEffect(() => {
    const fetchQuotations = async () => {
      try {
        const response = await axiosInstance.get("/quotation");
        setQuotations(response.data || []);
      } catch (error) {
        console.error("Error fetching quotations:", error);
      }
    };
    fetchQuotations();
  }, []);

  useEffect(() => {
    if (invoiceId) {
      fetchInvoice(invoiceId);
    }
  }, [invoiceId]);
  const fetchInvoice = async (id) => {
    try {
      const response = await axiosInstance.get(`/invoice/${id}`);
      const data = response.data;
      console.log(data, "invoice data ...");

      // Since your Invoice model has a flat structure, populate the states accordingly.
      setCustomerData({
        customer: data.client._id,
        customerName: data.client.clientName || "",
        address: data.client.address || "",
        customerVAT: data.client.customerVAT || "",
        customerCR: data.client.customerCR || "",
        email: data.client.email || "",
      });
      setInvoiceData({
        invoiceNo: data.invoiceNo || "",
        invoiceDate: data.invoiceDate ? new Date(data.invoiceDate) : null,
        paymentWay: data.paymentWay || "",
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        period: data.period || "",
        paymentDescription: data.paymentDescription || "",
      });
      setProducts(data.products || []);
      setTotals(
        data.totals || {
          totalBeforeVAT: "0.00",
          discountAmount: "0.00",
          vatAmount: "0.00",
          totalAfterVAT: "0.00",
        }
      );
      setPurchaseOrder(data.purchaseOrder);
    } catch (error) {
      console.error("Error fetching invoice:", error);
    }
  };

  useEffect(() => {
    const fetchNextInvoiceNo = async () => {
      try {
        const { data } = await axiosInstance.get("/counter");
        setInvoiceNo(data.nextInvoiceNo);
      } catch (error) {
        console.error("Error fetching next invoice number", error);
      }
    };

    fetchNextInvoiceNo();
  }, []);

  // Handlers for customer details changes
  const handleCustomerChange = (e) => {
    const clientId = e.target.value; // Get the selected client ID
    setSelectedClient(clientId); // Update selectedClient state

    const selectedClientData = clients.find(
      (client) => client._id === clientId
    );

    if (selectedClientData) {
      // Update customerData with selected client's information
      setCustomerData({
        ...customerData,
        customerName: selectedClientData.clientName,
        address: selectedClientData.address,
        customerVAT: selectedClientData.customerVAT,
        customerCR: selectedClientData.customerCR,
        email: selectedClientData.email,
      });
    }
  };
  // Handlers for invoice details changes
  const handleInvoiceChange = (e) => {
    setInvoiceData({ ...invoiceData, [e.target.name]: e.target.value });
  };

  const handleInvoiceDateChange = (newDate) => {
    setInvoiceData({ ...invoiceData, invoiceDate: newDate });
  };

  const handleDueDateChange = (newDate) => {
    setInvoiceData({ ...invoiceData, dueDate: newDate });
  };

  // Handler for product row changes
  const handleProductChange = (index, field, value) => {
    const updatedProducts = [...products];
    updatedProducts[index][field] = value;
    if (field === "qty" || field === "price") {
      const qty = parseFloat(updatedProducts[index].qty) || 0;
      const price = parseFloat(updatedProducts[index].price) || 0;
      updatedProducts[index].total = (qty * price).toFixed(2);
    }
    setProducts(updatedProducts);
  };

  // Add new product row
  const addProductRow = () => {
    setProducts([
      ...products,
      { description: "", unit: "", qty: "", price: "", total: "0.00" },
    ]);
  };

  // Handler for discount change (in Totals section)
  const handleDiscountChange = (e) => {
    setTotals({ ...totals, discountAmount: e.target.value });
  };

  const handleQuotationChange = (e) => {
    setSelectedQuotation(e.target.value);
  };

  // Automatically calculate totals when products or discount changes
  useEffect(() => {
    const sumBeforeVAT = products.reduce(
      (acc, prod) => acc + (parseFloat(prod.total) || 0),
      0
    );
    const discount = parseFloat(totals.discountAmount) || 0;
    const vatRate = includeVAT ? 0.15 : 0; // VAT only if included
    const vatAmount = (sumBeforeVAT - discount) * vatRate;
    const totalAfterVAT = sumBeforeVAT - discount + vatAmount;

    setTotals((prev) => ({
      ...prev,
      totalBeforeVAT: sumBeforeVAT.toFixed(2),
      vatAmount: vatAmount.toFixed(2),
      totalAfterVAT: totalAfterVAT.toFixed(2),
    }));
  }, [products, totals.discountAmount, includeVAT]);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // State for validation errors
  const [errors, setErrors] = useState({});
  const validateForm = () => {
    let tempErrors = {};

    // Customer details validation
    if (!customerData.customerName.trim())
      tempErrors.customerName = "Customer Name is required";
    if (!customerData.email.trim() || !/\S+@\S+\.\S+/.test(customerData.email))
      tempErrors.email = "Valid email is required";
    if (!customerData.address.trim())
      tempErrors.address = "Address is required";
    if (!customerData.customerVAT.trim())
      tempErrors.customerVAT = "Customer VAT is required";
    if (!customerData.customerCR.trim())
      tempErrors.customerVAT = "Customer CR is required";
    if (!purchaseOrder.trim())
      tempErrors.purchaseOrder = "Purchase Order is required";

    // Invoice details validation
    // if (!invoiceData.invoiceNo.trim()) tempErrors.invoiceNo = "Invoice No is required";
    if (!invoiceData.invoiceDate)
      tempErrors.invoiceDate = "Invoice Date is required";
    if (!invoiceData.dueDate) tempErrors.dueDate = "Due Date is required";
    // if(!invoiceData.paymentWay) tempErrors.paymentWay = "Payment way is required"
    // if(!invoiceData.period) tempErrors.period = "Period is required"

    // Product validation
    products.forEach((product, index) => {
      if (!product.description.trim())
        tempErrors[`productDescription${index}`] = "Description is required";
      if (!product.qty || parseFloat(product.qty) <= 0)
        tempErrors[`productQty${index}`] =
          "Quantity should be greater than zero";
      if (!product.price || parseFloat(product.price) <= 0)
        tempErrors[`productPrice${index}`] =
          "Price should be greater than zero";
      // if (!product.price || (!product.unit.trim()))
      //   tempErrors[`productUnit${index}`] = "Product unit is required";
    });

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0; // Return true if no errors
  };

  // Form submission handler using Axios instance
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      setSnackbar({
        open: true,
        message: "Please fix errors before submitting",
        severity: "error",
      });
      return;
    }
    const formData = {
      customerData: {
        ...customerData,
        customer: selectedClient,
        purchaseOrder: purchaseOrder,
      },
      invoiceData: {
        ...invoiceData,
        invoiceDate: invoiceData.invoiceDate
          ? new Date(invoiceData.invoiceDate).toISOString()
          : null,
        dueDate: invoiceData.dueDate
          ? new Date(invoiceData.dueDate).toISOString()
          : null,
      },
      products,
      totals,
      workOrderId: selectedQuotation,
    };

    try {
      if (invoiceId) {
        // Edit mode: update invoice
        await axiosInstance.put(`/invoice/${invoiceId}`, formData);
        setSnackbar({
          open: true,
          message: "Invoice updated successfully!",
          severity: "success",
        });
      } else {
        // Create mode: add new invoice
        const response = await axiosInstance.post("/invoice", formData);
        setSnackbar({
          open: true,
          message: "Invoice added successfully!",
          severity: "success",
        });
        navigate(`/singleInvoice/${response.data._id}`);
      }
    } catch (error) {
      console.error("Error submitting invoice:", error);
      setSnackbar({
        open: true,
        message: "Error submitting invoice. Please try again.",
        severity: "error",
      });
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Paper sx={{ p: 3, maxWidth: 1000, mx: "auto" }}>
        <form onSubmit={handleSubmit}>
          {/* Customer Details Section */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              Customer Details
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth margin="normal">
                  <InputLabel>Client Name</InputLabel>
                  <Select
                    name="customerName"
                    value={selectedClient}
                    onChange={handleCustomerChange}
                  >
                    {clients.map((client) => (
                      <MenuItem key={client._id} value={client._id}>
                        {client.clientName}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Address"
                  name="address"
                  value={customerData.address}
                  onChange={handleCustomerChange}
                  fullWidth
                  error={!!errors.address}
                  helperText={errors.address}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Customer VAT"
                  name="customerVAT"
                  value={customerData.customerVAT}
                  onChange={handleCustomerChange}
                  fullWidth
                  error={!!errors.customerVAT}
                  helperText={errors.customerVAT}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Customer CR"
                  name="customerCR"
                  value={customerData.customerCR}
                  onChange={handleCustomerChange}
                  fullWidth
                  error={!!errors.customerVAT}
                  helperText={errors.customerVAT}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Email ID"
                  name="email"
                  value={customerData.email}
                  onChange={handleCustomerChange}
                  fullWidth
                  error={!!errors.email}
                  helperText={errors.email}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Purchase Order"
                  name="purchaseOrder"
                  value={purchaseOrder}
                  onChange={(e) => setPurchaseOrder(e.target.value)}
                  fullWidth
                  error={!!errors.purchaseOrder}
                  helperText={errors.purchaseOrder}
                />
              </Grid>
            </Grid>
          </Box>

          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              Assign Work Order
            </Typography>
            <FormControl fullWidth>
              <InputLabel>Work Order</InputLabel>
              <Select
                value={selectedQuotation}
                onChange={handleQuotationChange}
              >
                {quotations.map((quotation) => (
                  <MenuItem key={quotation._id} value={quotation._id}>
                    {quotation.invoiceNo} - {quotation.customerName}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* Invoice Details Section */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              Invoice Details
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={4}>
                <DatePicker
                  label="Invoice Date"
                  value={invoiceData.invoiceDate}
                  onChange={handleInvoiceDateChange}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      fullWidth
                      error={Boolean(errors.invoiceDate)}
                      helperText={errors.invoiceDate || " "}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  label="Payment Method ( Cash, Bank )"
                  name="paymentWay"
                  value={invoiceData.paymentWay}
                  onChange={handleInvoiceChange}
                  fullWidth
                  error={!!errors.paymentWay}
                  helperText={errors.paymentWay}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <DatePicker
                  label="Due Date"
                  value={invoiceData.dueDate}
                  onChange={handleDueDateChange}
                  renderInput={(params) => <TextField {...params} fullWidth />}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  label="Period"
                  name="period"
                  value={invoiceData.period}
                  onChange={handleInvoiceChange}
                  fullWidth
                  error={!!errors.period}
                  helperText={errors.period}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  label="Payment Way (eg.10% in cash and 90% in bank )"
                  name="paymentDescription"
                  value={invoiceData.paymentDescription}
                  onChange={handleInvoiceChange}
                  fullWidth
                  error={!!errors.paymentDescription}
                  helperText={errors.paymentDescription}
                />
              </Grid>
            </Grid>
          </Box>

          {/* Products Section */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              Products
            </Typography>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Description</TableCell>
                  <TableCell>Unit</TableCell>
                  <TableCell>Qty</TableCell>
                  <TableCell>Price</TableCell>
                  <TableCell>Total</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {products.map((prod, index) => (
                  <TableRow key={index}>
                    {/* Description */}
                    <TableCell>
                      <TextField
                        value={prod.description}
                        onChange={(e) =>
                          handleProductChange(
                            index,
                            "description",
                            e.target.value
                          )
                        }
                        variant="standard"
                        error={!!errors[`productDescription${index}`]} // ✅ Highlight error
                        helperText={errors[`productDescription${index}`]} // ✅ Show error message
                      />
                    </TableCell>

                    {/* Unit */}
                    <TableCell>
                      <TextField
                        value={prod.unit}
                        onChange={(e) =>
                          handleProductChange(index, "unit", e.target.value)
                        }
                        variant="standard"
                        error={!!errors[`productUnit${index}`]}
                        helperText={errors[`productUnit${index}`]}
                      />
                    </TableCell>

                    {/* Quantity */}
                    <TableCell>
                      <TextField
                        value={prod.qty}
                        onChange={(e) =>
                          handleProductChange(index, "qty", e.target.value)
                        }
                        variant="standard"
                        type="number"
                        error={!!errors[`productQty${index}`]}
                        helperText={errors[`productQty${index}`]}
                      />
                    </TableCell>

                    {/* Price */}
                    <TableCell>
                      <TextField
                        value={prod.price}
                        onChange={(e) =>
                          handleProductChange(index, "price", e.target.value)
                        }
                        variant="standard"
                        type="number"
                        error={!!errors[`productPrice${index}`]}
                        helperText={errors[`productPrice${index}`]}
                      />
                    </TableCell>

                    {/* Total */}
                    <TableCell>
                      <TextField
                        value={prod.total}
                        variant="standard"
                        disabled
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <Button
              onClick={addProductRow}
              sx={{
                backgroundColor: "#faa31b",
                "&:hover": { backgroundColor: "#FCD08A" },
                color: "#13213C",
                mt: 1,
              }}
            >
              Add product
            </Button>
          </Box>

          <Grid item xs={12} sm={4}>
            <FormControlLabel
              control={
                <Switch
                  checked={includeVAT}
                  onChange={(e) => setIncludeVAT(e.target.checked)}
                />
              }
              label="Include VAT"
            />
          </Grid>

          {/* Totals Section */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              Totals
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={3}>
                <TextField
                  label="Total Before VAT"
                  name="totalBeforeVAT"
                  value={totals.totalBeforeVAT}
                  fullWidth
                  InputProps={{ readOnly: true }}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  label="Discount Amount"
                  name="discountAmount"
                  value={totals.discountAmount}
                  onChange={handleDiscountChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  label="VAT Amount"
                  name="vatAmount"
                  value={totals.vatAmount}
                  fullWidth
                  InputProps={{ readOnly: true }}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  label="Total After VAT"
                  name="totalAfterVAT"
                  value={totals.totalAfterVAT}
                  fullWidth
                  InputProps={{ readOnly: true }}
                />
              </Grid>
            </Grid>
            {/* Snackbar for success message */}
            {/* <Snackbar open={open} autoHideDuration={3000} onClose={() => setOpen(false)}>
              <Alert onClose={() => setOpen(false)} severity="success" sx={{ width: "100%" }}>
                Invoice added successfully!
              </Alert>
            </Snackbar> */}
          </Box>

          {/* Submit & Cancel Buttons */}
          <Box sx={{ display: "flex", justifyContent: "space-between", mt: 2 }}>
            <Button
              type="submit"
              variant="contained"
              sx={{
                backgroundColor: "#faa31b",
                "&:hover": { backgroundColor: "#FCD08A" },
                color: "#13213C",
              }}
            >
              {invoiceId ? "Update Invoice" : "Save Invoice"}
            </Button>
            <Button
              variant="outlined"
              onClick={onClose}
              sx={{
                color: "#13213C",
                borderColor: "#13213C",
                "&:hover": {
                  borderColor: "#13213C",
                  backgroundColor: "rgba(19, 33, 60, 0.1)",
                },
              }}
            >
              Cancel
            </Button>
          </Box>
        </form>
      </Paper>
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

export default TaxInvoiceForm;
