import React, { useState, useEffect } from "react";
import {
  Box,
  Grid,
  TextField,
  Button,
  Typography,
  Paper,
  Snackbar,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  IconButton,
  Stack,
  FormControlLabel,
  Switch,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
} from "@mui/material";
import { LocalizationProvider, DatePicker } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { Delete, Edit, Try } from "@mui/icons-material";
import axiosInstance from "../../Api/api";
import { useNavigate } from "react-router-dom";

const PurchaseOrderForm = (Props) => {
  const { onClose, orderId } = Props;
  // Form state (for create/edit)
  const [purchaseOrder, setPurchaseOrder] = useState({
    supplierName: "",
    orderDate: null,
    products: [{ name: "", quantity: 1, price: "" }],
    expectedDeliveryDate: null,
    workerOrder: "",
  });

  // Store all orders fetched from the backend
  const [orders, setOrders] = useState([]);
  // Track the current filter: "All", "Ordered", or "Delivered"
  const [filterStatus, setFilterStatus] = useState("All");

  // State for form validation errors
  const [errors, setErrors] = useState({});
  // Snackbar for feedback
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  // State to control deletion confirmation dialog
  const [dialogOpen, setDialogOpen] = useState(false);
  const [orderIdToDelete, setOrderIdToDelete] = useState(null);
  // State for tracking whether we are editing an existing order
  const [editingOrderId, setEditingOrderId] = useState(null);

  // New state for "Mark as Delivered" dialog
  const [deliveryDialogOpen, setDeliveryDialogOpen] = useState(false);
  const [orderIdToDeliver, setOrderIdToDeliver] = useState(null);
  const [orderIndexToDeliver, setOrderIndexToDeliver] = useState(null);
  const [includeVAT, setIncludeVAT] = useState(false);
  const navigate = useNavigate();
  const [orderWorkers, setOrderWorkers] = useState([]);

  // Fetch orders from backend on component mount
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await axiosInstance.get("/expense");
        setOrders(response.data || []);
      } catch (error) {
        console.error("Error fetching orders:", error);
      }
    };
    fetchOrders();
  }, []);

  useEffect(() => {
    const fetchOrderWorker = async () => {
      try {
        const response = await axiosInstance.get("/quotation");
        setOrderWorkers(response.data);
      } catch (error) {
        console.error("Error fetching workers:", error);
      }
    };
    fetchOrderWorker();
  }, []);

  const fetchOrder = async (id) => {
    try {
      const response = await axiosInstance.get(`/expense/${id}`);
      const data = response.data;
      // Convert the response data to your form's expected structure
      setPurchaseOrder({
        supplierName: data.supplier_name || "",
        orderDate: data.order_date ? new Date(data.order_date) : null,
        products: data.items
          ? data.items.map((item) => ({
              name: item.name,
              quantity: item.quantity,
              price: item.price,
            }))
          : [],
        expectedDeliveryDate: data.expected_delivery_date
          ? new Date(data.expected_delivery_date)
          : null,
        workerOrder: data.workerOrder || "",
      });
    } catch (error) {
      console.error("Error fetching order details", error);
    }
  };

  useEffect(() => {
    if (orderId) {
      fetchOrder(orderId);
    }
  }, [orderId]);

  // Validate the form fields
  const validateForm = () => {
    const newErrors = {};
    if (!purchaseOrder.supplierName)
      newErrors.supplierName = "Supplier Name is required";
    if (!purchaseOrder.orderDate)
      newErrors.orderDate = "Order Date is required";
    if (!purchaseOrder.expectedDeliveryDate)
      newErrors.expectedDeliveryDate = "Expected Delivery Date is required";

    purchaseOrder.products.forEach((product, index) => {
      if (!product.name)
        newErrors[`productName-${index}`] = `Product ${
          index + 1
        } Name is required`;
      if (product.quantity <= 0)
        newErrors[`productQuantity-${index}`] = `Product ${
          index + 1
        } Quantity must be greater than 0`;
      if (product.price <= 0)
        newErrors[`productPrice-${index}`] = `Product ${
          index + 1
        } Price must be greater than 0`;
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handlers for field changes
  const handleChange = (e) => {
    setPurchaseOrder({ ...purchaseOrder, [e.target.name]: e.target.value });
  };

  const handleProductChange = (index, field, value) => {
    const updatedProducts = [...purchaseOrder.products];
    updatedProducts[index][field] = value;
    setPurchaseOrder({ ...purchaseOrder, products: updatedProducts });
  };

  const addProduct = () => {
    setPurchaseOrder({
      ...purchaseOrder,
      products: [
        ...purchaseOrder.products,
        { name: "", quantity: 1, price: 0 },
      ],
    });
  };

  const removeProduct = (index) => {
    const updatedProducts = purchaseOrder.products.filter(
      (_, i) => i !== index
    );
    setPurchaseOrder({ ...purchaseOrder, products: updatedProducts });
  };
  const vatRate = includeVAT ? 0.15 : 0;
  const calculateTotal = () => {
    // Calculate the subtotal of all products
    const subtotal = purchaseOrder.products.reduce((sum, product) => {
      return sum + Number(product.quantity) * Number(product.price);
    }, 0);

    // Calculate VAT and add it to the subtotal
    const vatAmount = subtotal * vatRate;
    const total = subtotal + vatAmount;

    return total.toFixed(2);
  };

  // Function to mark an order as delivered via API call
  const markAsDelivered = async (orderId) => {
    try {
      // Find the order to update from the full list
      const orderToUpdate = orders.find((order) => order._id === orderId);
      const payload = {
        ...orderToUpdate,
        status: "Delivered",
      };
      const response = await axiosInstance.put(`/expense/${orderId}`, payload);
      // Update the full list of orders by matching the _id
      setOrders(
        orders.map((order) => (order._id === orderId ? response.data : order))
      );
      setSnackbar({
        open: true,
        message: "Order marked as delivered!",
        severity: "success",
      });
    } catch (error) {
      console.error("Error updating order:", error);
      setSnackbar({
        open: true,
        message: "Error updating order. Please try again.",
        severity: "error",
      });
    }
  };

  // Handle form submission (create or update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      supplier_name: purchaseOrder.supplierName,
      order_date: purchaseOrder.orderDate
        ? new Date(purchaseOrder.orderDate).toISOString()
        : null,
      items: purchaseOrder.products.map((product) => ({
        name: product.name,
        quantity: Number(product.quantity),
        price: Number(product.price),
        total: Number(product.quantity) * Number(product.price),
      })),
      expected_delivery_date: purchaseOrder.expectedDeliveryDate
        ? new Date(purchaseOrder.expectedDeliveryDate).toISOString()
        : null,
      status: "Pending",
      total_amount: Number(calculateTotal()),
      vat_included: includeVAT,
      workerOrder: purchaseOrder.workerOrder,
    };

    try {
      if (orderId) {
        const response = await axiosInstance.put(
          `/expense/${orderId}`,
          payload
        );
        setSnackbar({
          open: true,
          message: "Purchase order updated successfully!",
          severity: "success",
        });
      } else {
        const response = await axiosInstance.post("/expense", payload);
        setOrders([...orders, response.data]);
        setSnackbar({
          open: true,
          message: "Purchase order created successfully!",
          severity: "success",
        });
        navigate(`singlePurchase/${response.data._id}`);
      }
      // Clear form fields
      setPurchaseOrder({
        supplierName: "",
        orderDate: null,
        products: [{ name: "", quantity: 1, price: 0 }],
        expectedDeliveryDate: null,
      });
      setErrors({});
    } catch (error) {
      console.error("Error submitting purchase order:", error);
      setSnackbar({
        open: true,
        message: "Error submitting purchase order. Please try again.",
        severity: "error",
      });
    }
  };

  // Delete Confirmation Dialog functions
  const openDeleteDialog = (orderId) => {
    setOrderIdToDelete(orderId);
    setDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    setDialogOpen(false);
    setOrderIdToDelete(null);
  };

  const confirmDelete = async () => {
    try {
      await axiosInstance.delete(`/expense/${orderIdToDelete}`);
      setOrders(orders.filter((order) => order._id !== orderIdToDelete));
      setSnackbar({
        open: true,
        message: "Purchase order deleted successfully!",
        severity: "success",
      });
    } catch (error) {
      console.error("Error deleting purchase order:", error);
      setSnackbar({
        open: true,
        message: "Error deleting purchase order. Please try again.",
        severity: "error",
      });
    } finally {
      closeDeleteDialog();
    }
  };

  // Functions for "Mark as Delivered" confirmation dialog
  const openDeliveryDialog = (orderId) => {
    setOrderIdToDeliver(orderId);
    setDeliveryDialogOpen(true);
  };

  const closeDeliveryDialog = () => {
    setDeliveryDialogOpen(false);
    setOrderIdToDeliver(null);
  };

  const confirmDelivery = async () => {
    await markAsDelivered(orderIdToDeliver);
    closeDeliveryDialog();
  };

  // Compute filtered orders based on the selected filterStatus
  const filteredOrders =
    filterStatus === "All"
      ? orders
      : orders.filter((order) => order.status === filterStatus);

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Grid container spacing={3} sx={{ p: 1 }}>
        {/* Left Side - Form */}
        <Grid item xs={12} md={12}>
          <Paper
            sx={{
              p: 3,
              border: "1px solid #ccc",
              borderRadius: 2,
              backgroundColor: "white",
            }}
          >
            <Typography variant="h6" gutterBottom>
              {editingOrderId
                ? "Edit Purchase Order"
                : "Create New Purchase Order"}
            </Typography>
            <FormControl fullWidth margin="normal">
              <InputLabel id="order-worker-select-label">
                Select Work Order
              </InputLabel>
              <Select
                labelId="order-worker-select-label"
                id="workerOrder"
                value={purchaseOrder.workerOrder || ""}
                label="Select Work Order"
                fullWidth
                onChange={(e) => {
                  setPurchaseOrder((prev) => ({
                    ...prev,
                    workerOrder: e.target.value,
                  }));
                }}
                sx={{ color: "black" }}
              >
                {orderWorkers?.map((orderWorker, index) => (
                  <MenuItem key={index} value={orderWorker._id}>
                    {`${orderWorker.workOrderNo} - ${orderWorker.customerName}`}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Supplier Name"
              name="supplierName"
              fullWidth
              margin="normal"
              onChange={handleChange}
              value={purchaseOrder.supplierName}
              error={!!errors.supplierName}
              helperText={errors.supplierName}
            />
            <Stack spacing={2}>
              <DatePicker
                label="Order Date"
                value={purchaseOrder.orderDate}
                onChange={(newValue) =>
                  setPurchaseOrder({ ...purchaseOrder, orderDate: newValue })
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    fullWidth
                    margin="normal"
                    error={!!errors.orderDate}
                    helperText={errors.orderDate}
                  />
                )}
              />
              <DatePicker
                label="Expected Delivery Date"
                value={purchaseOrder.expectedDeliveryDate}
                onChange={(newValue) =>
                  setPurchaseOrder({
                    ...purchaseOrder,
                    expectedDeliveryDate: newValue,
                  })
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    fullWidth
                    margin="normal"
                    error={!!errors.expectedDeliveryDate}
                    helperText={errors.expectedDeliveryDate}
                  />
                )}
              />
            </Stack>

            <Typography variant="subtitle1">Products</Typography>
            {purchaseOrder.products.map((product, index) => (
              <Box key={index} display="flex" gap={1} mb={1}>
                <TextField
                  label="Name"
                  fullWidth
                  value={product.name}
                  onChange={(e) =>
                    handleProductChange(index, "name", e.target.value)
                  }
                  error={!!errors[`productName-${index}`]}
                  helperText={errors[`productName-${index}`]}
                />
                <TextField
                  label="Qty"
                  type="number"
                  value={product.quantity}
                  onChange={(e) =>
                    handleProductChange(
                      index,
                      "quantity",
                      Number(e.target.value)
                    )
                  }
                  error={!!errors[`productQuantity-${index}`]}
                  helperText={errors[`productQuantity-${index}`]}
                />
                <TextField
                  label="Price"
                  type="number"
                  value={product.price}
                  onChange={(e) =>
                    handleProductChange(index, "price", Number(e.target.value))
                  }
                  error={!!errors[`productPrice-${index}`]}
                  helperText={errors[`productPrice-${index}`]}
                />
                <Button color="error" onClick={() => removeProduct(index)}>
                  X
                </Button>
              </Box>
            ))}
            <Button
              onClick={addProduct}
              variant="contained"
              sx={{
                backgroundColor: "#faa31b",
                "&:hover": { backgroundColor: "#FCD08A" },
                color: "#13213C",
              }}
            >
              Add Product
            </Button>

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

            <Typography variant="h6" sx={{ mt: 2 }}>
              Total Amount: Rs.{calculateTotal()}
            </Typography>

            <Box display="flex" justifyContent="space-between" mt={2}>
              <Button
                variant="contained"
                sx={{
                  backgroundColor: "#faa31b",
                  "&:hover": { backgroundColor: "#FCD08A" },
                  color: "#13213C",
                }}
                onClick={handleSubmit}
              >
                {editingOrderId
                  ? "Update Purchase Order"
                  : "Save Purchase Order"}
              </Button>
              <Button
                variant="outlined"
                sx={{
                  color: "#13213C",
                  borderColor: "#13213C",
                  "&:hover": {
                    borderColor: "#13213C",
                    backgroundColor: "rgba(19, 33, 60, 0.1)",
                  },
                }}
                onClick={onClose}
              >
                Cancel
              </Button>
            </Box>
          </Paper>
        </Grid>

        {/* Right Side - Dashboard */}
      </Grid>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={closeDeleteDialog}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
      >
        <DialogTitle id="delete-dialog-title">Confirm Deletion</DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-dialog-description">
            Are you sure you want to delete this purchase order?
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

      {/* "Mark as Delivered" Confirmation Dialog */}
      <Dialog
        open={deliveryDialogOpen}
        onClose={closeDeliveryDialog}
        aria-labelledby="delivery-dialog-title"
        aria-describedby="delivery-dialog-description"
      >
        <DialogTitle id="delivery-dialog-title">Mark as Delivered</DialogTitle>
        <DialogContent>
          <DialogContentText id="delivery-dialog-description">
            Are you sure you want to mark this order as delivered?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDeliveryDialog} color="primary">
            Cancel
          </Button>
          <Button onClick={confirmDelivery} color="success" autoFocus>
            Mark as Delivered
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for Feedback */}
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

export default PurchaseOrderForm;
