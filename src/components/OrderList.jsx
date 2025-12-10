import React, { useEffect, useState } from 'react';
import {
  Table,
  TableContainer,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Paper,
  IconButton,
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Snackbar,
  Alert,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Popover,
  Typography
} from '@mui/material';
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import { jwtDecode } from 'jwt-decode';
import axiosInstance from '../../Api/api';
import logoPath from '../assets/img/GLOSSM-logo.png';
import secondLogoPath from '../assets/img/ss.png';
import footerImagePath from '../assets/img/footer.png';
import { Edit, Delete, PriceCheck, FilterAlt, Add, FileDownload, CheckCircle } from "@mui/icons-material";
import { useNavigate } from 'react-router-dom';

const initialFilterValues = {
  startDate: '',
  endDate: '',
  status: '',
    paymentMethod:'',
  vat_included: ''
};
const hardcodedBankAccounts = [
  { 
    bankName: "ALINMA BANK", 
    accountNumber: "68203808248000", 
    iban: "SA2405000068203808248000" 
  },
  { 
    bankName: "Another Bank", 
    accountNumber: "123456789", 
    iban: "SA0000000000000000000000" 
  },
];

const OrdersList = ({ setId, setOrderForm, setOrderList }) => {
  const [orders, setOrders] = useState([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [orderIdToDelete, setOrderIdToDelete] = useState(null);
  const [deliveryDialogOpen, setDeliveryDialogOpen] = useState(false);
  const [orderIdToDeliver, setOrderIdToDeliver] = useState(null);
  const [approvalDialogOpen, setApprovalDialogOpen] = useState(false);
  const [orderIdToApprove, setOrderIdToApprove] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "" });
  const [filterAnchorEl, setFilterAnchorEl] = useState(null);
  const [filterValues, setFilterValues] = useState(initialFilterValues);
  const [bankAccounts] = useState(hardcodedBankAccounts); 
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("");
  const [profile, setProfile] = useState({
    logo: '',
    taxDetails: '',
    contactDetails: '',
    bankAccounts: [],
  });
  const [userRole, setUserRole] = useState('')
  const navigate = useNavigate();

  // Fetch orders with filters applied
  useEffect(() => {
    const fetchOrders = async () => {
      console.log(filterValues);
      
      try {
        const params = {};
        if (filterValues.startDate) params.startDate = filterValues.startDate;
        if (filterValues.endDate) params.endDate = filterValues.endDate;
        if (filterValues.status) params.status = filterValues.status;
        if(filterValues.paymentMethod) params.paymentMethod = filterValues.paymentMethod
  if (filterValues.vat_included === "true") {
          params.vat_included = true;
        } else if (filterValues.vat_included === "false") {
          params.vat_included = false;
        }
        const response = await axiosInstance.get("/expense", { params });
        setOrders(response.data || []);
      } catch (error) {
        console.error("Error fetching orders:", error);
      }
    };

    fetchOrders();
  }, [filterValues]);

    useEffect(() => {
      const token = localStorage.getItem('token')
      if (token) {
        try {
          const decoded = jwtDecode(token);
          setUserRole(decoded.role);
          console.log(userRole);
          
        } catch (error) {
          console.error('Error decoding token:', error);
        }
      }
    },[])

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

  // DELETE functionality
  const openDeleteDialog = (orderId) => {
    setOrderIdToDelete(orderId);
    setDeleteDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setOrderIdToDelete(null);
  };


  const confirmDelete = async () => {
    try {
      await axiosInstance.delete(`/expense/${orderIdToDelete}`);
      setOrders(orders.filter(order => order._id !== orderIdToDelete));
      setSnackbar({ open: true, message: "Purchase order deleted successfully!", severity: "success" });
    } catch (error) {
      console.error("Error deleting purchase order:", error);
      setSnackbar({ open: true, message: "Error deleting purchase order. Please try again.", severity: "error" });
    } finally {
      closeDeleteDialog();
    }
  };

  // DELIVERY functionality
  const openDeliveryDialog = (orderId) => {
    setOrderIdToDeliver(orderId);
    setDeliveryDialogOpen(true);
  };

  const closeDeliveryDialog = () => {
    setDeliveryDialogOpen(false);
    setOrderIdToDeliver(null);
  };

  const confirmDelivery = async () => {
    try {
      const response = await axiosInstance.put(`/expense/${orderIdToDeliver}`, { status: "Delivered", paymentMethod:selectedPaymentMethod });
      setOrders(orders.map(order => order._id === orderIdToDeliver ? response.data : order));
      setSnackbar({ open: true, message: "Order marked as Delivered!", severity: "success" });
    } catch (error) {
      if (error.response && error.response.status === 403) {
        setSnackbar({ open: true, message: "User doesn't have permission for this action!", severity: "error" });
      } else {
        setSnackbar({ open: true, message: "Error updating order status. Please try again.", severity: "error" });
      }
      console.error("Error marking as delivered:", error);
    } finally {
      closeDeliveryDialog();
    }
  };
  const openApprovalDialog = (orderId) => {
    setOrderIdToApprove(orderId);
    setApprovalDialogOpen(true);
  };

  const closeApprovalDialogue = () => {
    setApprovalDialogOpen(false);
    setOrderIdToApprove(null);
  };
  const confirmApproval = async () => {
    try {
      const response = await axiosInstance.put(`/expense/${orderIdToApprove}`, { approval: true });
      setOrders(orders.map(order => order._id === orderIdToApprove ? response.data : order));
      setSnackbar({ open: true, message: "Order marked as Approved!", severity: "success" });
    } catch (error) {
      if (error.response && error.response.status === 403) {
        setSnackbar({ open: true, message: "User doesn't have permission for this action!", severity: "error" });
      } else {
        setSnackbar({ open: true, message: "Error approving order . Please try again.", severity: "error" });
      }
      console.error("Error approving order:", error);
    } finally {
      closeApprovalDialogue();
    }
  };

  const handleEdit = (orderId) => {
    setId(orderId);
    setOrderForm(true);
    setOrderList(false);
  };

  // PDF export functionality (uses your previously discussed exportPDF logic)
  const exportPDF = async (order) => {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      // -----------------------------
      // Load and register the Amiri font for Arabic text
      // -----------------------------
      const loadCDNFont = async () => {
        const fontUrl = "https://raw.githubusercontent.com/google/fonts/main/ofl/amiri/Amiri-Regular.ttf";
        const response = await fetch(fontUrl);
        const arrayBuffer = await response.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        let binary = "";
        uint8Array.forEach((byte) => {
          binary += String.fromCharCode(byte);
        });
        return btoa(binary);
      };

      try {
        const amiriFontBase64 = await loadCDNFont();
        doc.addFileToVFS("Amiri.ttf", amiriFontBase64);
        doc.addFont("Amiri.ttf", "Amiri", "normal");
        console.log("Amiri font loaded and registered.");
      } catch (err) {
        console.warn("Failed to load Amiri font; Arabic text may not render correctly.", err);
      }

      // -----------------------------
      // Function to load an image as a promise
      // -----------------------------
      const loadImage = (url) => {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = url;
        });
      };

      // -----------------------------
      // Load and add header images (Logo & Second Logo)
      // -----------------------------
      try {
        const logo = await loadImage(`https://backend.glossm.com${profile.logo}`);
        doc.addImage(logo, "PNG", 10, 10, 50, 20);
        const secondLogo = await loadImage(`https://backend.glossm.com${profile.taxDetails}`);
        doc.addImage(secondLogo, "PNG", pageWidth - 70, 3, 60, 30);
      } catch (error) {
        console.warn("Failed to load header images:", error);
      }

      // -----------------------------
      // Header Section: Heading moved down
      // -----------------------------
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.text("Purchase Order", pageWidth / 2, 40, { align: "center" });
      doc.setLineWidth(0.5);
      doc.line(10, 45, pageWidth - 10, 45);

      // -----------------------------
      // Order Details Section with Arabic translations
      // Each row: [English Label, Value, Arabic Label]
      // Starting at y = 55
      // -----------------------------
      const detailsData = [
        ["Supplier", order.supplier_name, "المورد"],
        ["Order Date", new Date(order.order_date).toLocaleDateString(), "تاريخ الطلب"],
        ["Expected Delivery", new Date(order.expected_delivery_date).toLocaleDateString(), "تاريخ التسليم المتوقع"],
        ["Status", order.status, "الحالة"],
        ["Total Amount", `Rs.${order.total_amount.toFixed(2)}`, "المبلغ الإجمالي"],
      ];

      doc.autoTable({
        head: [],
        body: detailsData,
        startY: 55,
        theme: "grid",
        styles: { fontSize: 10 },
        headStyles: { fillColor: [200, 200, 200], textColor: [0, 0, 0] },
        columnStyles: {
          0: { halign: "left" },
          1: { halign: "center" },
          2: { halign: "right", font: "Amiri" },
        },
        didParseCell: (data) => {
          if (data.column.index === 2) {
            data.cell.styles.font = "Amiri";
          } else {
            data.cell.styles.font = "helvetica";
          }
        },
      });

      // -----------------------------
      // Items Table Section with bilingual headers
      // -----------------------------
      const itemsStartY = (doc.lastAutoTable.finalY || 55) + 10;
      const tableColumns = ["Item Name", "Quantity", "Price", "Total"];
      const tableColumnsArabic = ["اسم العنصر", "الكمية", "السعر", "الإجمالي"];
      const itemsRows = order.items.map((item) => [
        item.name,
        item.quantity.toString(),
        `Rs.${item.price.toFixed(2)}`,
        `Rs.${(item.quantity * item.price).toFixed(2)}`,
      ]);

      doc.autoTable({
        head: [tableColumns, tableColumnsArabic],
        body: itemsRows,
        startY: itemsStartY,
        theme: "grid",
        styles: { fontSize: 10 },
        headStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0] },
        columnStyles: {
          0: { halign: "left" },
          1: { halign: "center" },
          2: { halign: "right" },
          3: { halign: "right" },
        },
        didParseCell: (data) => {
          if (data.section === "head" && data.row.index === 1) {
            data.cell.styles.font = "Amiri";
          } else {
            data.cell.styles.font = "helvetica";
          }
        },
      });

      // -----------------------------
      // Footer Section: Generation date & page numbers, plus footer image
      // -----------------------------
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(10);
        doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, pageHeight - 10);
        doc.text(`Page ${i} of ${pageCount}`, pageWidth - 20, pageHeight - 10, { align: "right" });
      }

      try {
        const footerImage = await loadImage(`https://backend.glossm.com${profile.contactDetails}`);
        const footerImageWidth = pageWidth;
        const footerImageHeight = 40;
        doc.addImage(footerImage, "PNG", 0, pageHeight - footerImageHeight - 3, footerImageWidth, footerImageHeight);
      } catch (error) {
        console.warn("Failed to load footer image:", error);
      }

      doc.save(`PurchaseOrder_${order._id}.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Failed to generate PDF. Please try again.");
    }
  };

  // Filter popover handlers
  const handleFilterClick = (event) => {
    setFilterAnchorEl(event.currentTarget);
  };

  const handleCloseFilter = () => {
    setFilterAnchorEl(null);
  };

  const popoverOpen = Boolean(filterAnchorEl);
  const popoverId = popoverOpen ? 'filter-popover' : undefined;

  return (
    <Box sx={{ width: '100%', p: 2}}>
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between' }}>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={() => setOrderForm(true)}
                  sx={{
                    backgroundColor: "#faa31b",
                    "&:hover": { backgroundColor: "#FCD08A" },
                    color: "#13213C",
                  }}
                >
                  Add New Order
                </Button>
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
      </Box>
      <Popover
        id={popoverId}
        open={popoverOpen}
        anchorEl={filterAnchorEl}
        onClose={handleCloseFilter}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
      >
        <Box p={2} sx={{ display: 'flex', flexDirection: 'column', gap: 2, width: 300 }}>
          <TextField
            label="Start Date"
            type="date"
            InputLabelProps={{ shrink: true }}
            value={filterValues.startDate}
            onChange={(e) => setFilterValues({ ...filterValues, startDate: e.target.value })}
          />
          <TextField
            label="End Date"
            type="date"
            InputLabelProps={{ shrink: true }}
            value={filterValues.endDate}
            onChange={(e) => setFilterValues({ ...filterValues, endDate: e.target.value })}
          />
          <FormControl fullWidth>
            <InputLabel>Status</InputLabel>
            <Select
              label="Status"
              value={filterValues.status}
              onChange={(e) => setFilterValues({ ...filterValues, status: e.target.value })}
            >
              <MenuItem value="">Any</MenuItem>
              <MenuItem value="Pending">Pending</MenuItem>
              <MenuItem value="Delivered">Delivered</MenuItem>
            </Select>
          </FormControl>
                    <FormControl fullWidth>
                      <InputLabel id="payment-method-label">Payment Method</InputLabel>
                      <Select
                        labelId="payment-method-label"
                        id="payment-method"
                        label="Payment Method"
                        value={filterValues.paymentMethod}
                        onChange={(e) =>
                          setFilterValues({ ...filterValues, paymentMethod: e.target.value })
                        }
                      >
                        <MenuItem value="Cash">Cash</MenuItem>
                        {profile.bankAccounts.map((account) => (
                          <MenuItem key={account.iban} value={account.bankName}>
                            {account.bankName} - {account.accountNumber}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
            
                             <FormControl fullWidth>
    <InputLabel id="vat-filter-label">VAT Included</InputLabel>
    <Select
      labelId="vat-filter-label"
      id="vat-filter"
      label="VAT Included"
      value={filterValues.vat_included}
      onChange={(e) => setFilterValues({ ...filterValues, vat_included: e.target.value })}
    >
      <MenuItem value="">Any</MenuItem>
      <MenuItem value="true">Included</MenuItem>
      <MenuItem value="false">Not Included</MenuItem>
    </Select>
  </FormControl>
            
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              variant="outlined"
              onClick={() => setFilterValues(initialFilterValues)}
              sx={{
                color: "#13213C",
                borderColor: "#13213C",
                "&:hover": { borderColor: "#13213C", backgroundColor: "rgba(19, 33, 60, 0.1)" },
              }}
            >
              Reset
            </Button>
            <Button
              variant="contained"
              onClick={handleCloseFilter}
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

      {/* Orders Table */}
      <TableContainer component={Paper} sx={{ width: '100%'}}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell>
                Supplier
              </TableCell>
              <TableCell>  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Typography variant="body1">Order Date</Typography>
                <IconButton size="small" onClick={handleFilterClick}>
                  <FilterAlt fontSize="small" />
                </IconButton>
              </Box></TableCell>
              <TableCell>
                Total
              </TableCell>
              <TableCell>  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Typography variant="body1">Status</Typography>
                <IconButton size="small" onClick={handleFilterClick}>
                  <FilterAlt fontSize="small" />
                </IconButton>
              </Box></TableCell>
              <TableCell>Payment method</TableCell>
              <TableCell>Approval</TableCell>
              <TableCell>Actions</TableCell>
              <TableCell>Export</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order._id}>
                <TableCell onClick={() => navigate(`/singlePurchase/${order._id}`)}>
                  {order.supplier_name}
                </TableCell>
                <TableCell onClick={() => navigate(`/singlePurchase/${order._id}`)}>
                  {order.order_date ? new Date(order.order_date).toLocaleDateString() : ""}
                </TableCell>
                <TableCell onClick={() => navigate(`/singlePurchase/${order._id}`)}>
                  {order.total_amount}
                </TableCell>
                <TableCell
                  sx={{
                    cursor: "pointer",
                    color: order.status === "Delivered" ? "green" : "#faa31b",
                  }}
                >
                  {order.status}
                </TableCell>
                <TableCell onClick={() => navigate(`/singlePurchase/${order._id}`)}>
                  {order.paymentMethod ? order.paymentMethod : '--'}
                </TableCell>
                <TableCell
                  onClick={() => navigate(`/singlePurchase/${order._id}`)}
                  style={{ color: order.approved === true ? 'green' : 'red' }}
                >
                  {order.approved === true ? "Approved" : "Not approved"}
                </TableCell>

                <TableCell>
                   <IconButton onClick={() => handleEdit(order._id)} color="primary">
                    <Edit />
                  </IconButton> { userRole==='admin' &&
                  <IconButton onClick={() => openDeleteDialog(order._id)} color="error">
                    <Delete />
                  </IconButton>}
                  {order.status !== "Delivered" && (
                    <IconButton onClick={() => openDeliveryDialog(order._id)} sx={{ color: 'green' }}>
                      <PriceCheck />
                    </IconButton>
                  )}
                                    {userRole==='admin' && <IconButton onClick={() => openApprovalDialog(order._id)} color="error">
                    <CheckCircle />
                  </IconButton>}
                </TableCell>
              <TableCell >
                <IconButton
                  onClick={() => exportPDF(order)}
                  sx={{
                    backgroundColor: '#faa31b',
                    '&:hover': { backgroundColor: '#FCD08A' },
                    color: '#13213C',
                    width: '36px',
                    height: '36px',
                  }}
                >
                  <FileDownload />
                </IconButton>

              </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={closeDeleteDialog}>
        <DialogTitle>Confirm Deletion</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this purchase order?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDeleteDialog}>Cancel</Button>
          <Button onClick={confirmDelete} color="error">Delete</Button>
        </DialogActions>
      </Dialog>
            {/* Approval Confirmation Dialog */}
            <Dialog open={approvalDialogOpen} onClose={closeApprovalDialogue}>
        <DialogTitle>Confirm Approval</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to approve this purchase order?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeApprovalDialogue}>Cancel</Button>
          <Button onClick={confirmApproval} color="success">Approve</Button>
        </DialogActions>
      </Dialog>

      {/* Delivery Confirmation Dialog */}
      <Dialog open={deliveryDialogOpen} onClose={closeDeliveryDialog}>
        {/* <DialogTitle>Mark as Delivered</DialogTitle> */}
        <DialogContent>
          <DialogContentText>
          Select the payment method and confirm to mark this order as Delivered?
          </DialogContentText>
              <FormControl fullWidth sx={{ mt: 2 }}>
                <InputLabel>Payment Method</InputLabel>
                <Select
                  label="Payment Method"
                  value={selectedPaymentMethod}
                  onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                >
                  <MenuItem value="Cash">Cash</MenuItem>
                  {profile.bankAccounts.map((account) => (
                    <MenuItem key={account.iban} value={account.bankName}>
                      {account.bankName} - {account.accountNumber}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDeliveryDialog}>Cancel</Button>
          <Button onClick={confirmDelivery} color="success">Confirm</Button>
        </DialogActions>
      </Dialog>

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

export default OrdersList;
