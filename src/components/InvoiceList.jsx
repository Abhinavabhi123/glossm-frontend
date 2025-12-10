import React, { useEffect, useState } from 'react';
import {
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Button,
  IconButton,
  Box,
  Snackbar,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Popover,
  Typography,
  FormControlLabel,
  Checkbox,
  Paper,
  TableContainer
} from '@mui/material';
import { jsPDF } from 'jspdf';
import "jspdf-autotable";
import axiosInstance from '../../Api/api'; 
import logoPath from '../assets/img/GLOSSM-logo.png';
import secondLogoPath from '../assets/img/ss.png';
import footerImagePath from '../assets/img/footer.png';
import { Edit, Delete, PriceCheck, FilterAlt, Add, FileDownload } from "@mui/icons-material";
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

const initialFilterValues = {
  startDate: '',
  endDate: '',
  status: '',
  client: '',
  minAmount: '',
  maxAmount: '',
  vatFilter: "all",
  paymentMethod:'',
  customerVAT:''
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

const InvoiceList = ({ setId, setInvoiceForm, setInvoiceList }) => {
  const [invoices, setInvoices] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [invoiceIdToDelete, setInvoiceIdToDelete] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const [openStatusDialogue, setOpenStatusDialogue] = useState(false);
  const [invoiceId, setInvoiceId] = useState(''); // Invoice id to mark as paid
  const [clients, setClients] = useState([]);
    const [profile, setProfile] = useState({
      logo: '',
      taxDetails: '',
      contactDetails: '',
      bankAccounts: [],
    });

  // Popover for filter inputs
  const [filterAnchorEl, setFilterAnchorEl] = useState(null);
  const [filterValues, setFilterValues] = useState(initialFilterValues);
  const [bankAccounts] = useState(hardcodedBankAccounts); 
const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("");
const [userRole, setUserRole] = useState('')

  const navigate = useNavigate();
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

  // Fetch invoices from the backend
  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        // Build a params object with the filter values
        const params = {};
        if (filterValues.startDate) params.startDate = filterValues.startDate;
        if (filterValues.endDate) params.endDate = filterValues.endDate;
        if (filterValues.status) params.status = filterValues.status;
        if (filterValues.client) params.client = filterValues.client;
        if (filterValues.minAmount) params.minAmount = filterValues.minAmount;
        if (filterValues.maxAmount) params.maxAmount = filterValues.maxAmount;
        if(filterValues.vatFilter) params.vatAmount = filterValues.vatFilter
        if(filterValues.paymentMethod) params.paymentMethod = filterValues.paymentMethod
        if(filterValues.customerVAT) params.customerVAT = filterValues.customerVAT
        // Axios will attach these as query string parameters in the URL
        const response = await axiosInstance.get('/invoice', { params });
        
        setInvoices(response.data);
      } catch (error) {
        console.error('Error fetching invoices:', error);
      }
    };
    

    fetchInvoices();
  }, [filterValues]);

  // Fetch clients from backend on component mount
  useEffect(() => {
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

  const handleEdit = (invoiceId) => {
    setId(invoiceId);
    setInvoiceForm(true);
    setInvoiceList(false);
  };

  const openDeleteDialog = (invoiceId) => {
    setInvoiceIdToDelete(invoiceId);
    setDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    setDialogOpen(false);
    setInvoiceIdToDelete(null);
  };

  const confirmDelete = async () => {
    try {
      await axiosInstance.delete(`/invoice/${invoiceIdToDelete}`);
      setInvoices(invoices.filter((invoice) => invoice._id !== invoiceIdToDelete));
      setSnackbar({ open: true, message: "Invoice deleted successfully!", severity: "success" });
    } catch (error) {
      console.error("Error deleting invoice:", error);
      setSnackbar({ open: true, message: "Error deleting invoice. Please try again.", severity: "error" });
    } finally {
      closeDeleteDialog();
    }
  };

  const statusDialogueOpen = (invoice) => {
    setInvoiceId(invoice);
    setOpenStatusDialogue(true);
  };

  const closeStatusDialog = () => {
    setOpenStatusDialogue(false);
    setInvoiceId(null);
  };

  const confirmPayment = async () => {
    await markAsPaid(invoiceId);
    closeStatusDialog();
  };

  const markAsPaid = async (invoice) => {
    try {
      const invoiceToUpdate = invoices.find(x => x._id === invoice);
      const payload = {
        ...invoiceToUpdate,
        status: "Paid",
        paymentDate: Date.now(),
        paymentWay: selectedPaymentMethod,
      };
      const response = await axiosInstance.put(`/invoice/${invoice}`, payload);
      setInvoices(invoices.map(x => x._id === invoice ? response.data : x));
      setSnackbar({
        open: true,
        message: "Invoice marked as Paid!",
        severity: "success",
      });
    } catch (error) {
      console.error("Error updating invoice:", error);
      setSnackbar({
        open: true,
        message: "Error updating invoice. Please try again.",
        severity: "error",
      });
    }
  };
  const exportTableView = async () => {
    try {
      const doc = new jsPDF();
      const loadImage = (url) => {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = "Anonymous";
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = url;
        });
      };
      const headers = [
        ["Date", "Billed To", "Invoice No", "Invoice Email", "Amount", "Status", "Payment Date", "Payment Method"]
      ];
      try {
        const logo = await loadImage(`https://backend.glossm.com${profile.logo}`);
        
        doc.addImage(logo, "PNG", 10, 10, 50, 20);
        const taxImage = await loadImage(`https://backend.glossm.com${profile.taxDetails}`);
      doc.addImage(taxImage, "PNG", doc.internal.pageSize.width - 70, 3, 60, 30);
      } catch (error) {
        console.warn("Failed to load images:", error);
      }
      const data = filteredInvoices.map(invoice => [
        new Date(invoice.invoiceDate).toLocaleDateString(),
        invoice.customerName,
        invoice.invoiceNo,
        invoice.email,
        `Rs.${invoice.totals.totalAfterVAT}`,
        invoice.status,
        invoice.paymentDate ? new Date(invoice.paymentDate).toLocaleDateString() : '--',
        invoice.paymentWay ? invoice.paymentWay : '--'
      ]);
      
      doc.autoTable({
        head: headers,
        body: data,
        startY: 50,
        headStyles: { fillColor: [128, 128, 128] } 
      });
      try {
        const footerImage = await loadImage(`https://backend.glossm.com${profile.contactDetails}`); // Your footer image path
        const footerImageWidth = doc.internal.pageSize.width; // Full page width
        const footerImageHeight = 40; // Adjust height as needed
        
        // Position the footer image at the bottom of the page
        doc.addImage(footerImage, "PNG", 0, doc.internal.pageSize.height - footerImageHeight - 3, footerImageWidth, footerImageHeight);
      } catch (error) {
        console.warn("Failed to load footer image:", error);
      }
      doc.save('invoice_table.pdf');
    } catch (error) {
      console.error("Error exporting table view:", error);
      alert("Failed to export table view. Please try again.");
    }
  };

  const exportPDF = async (invoice) => {
    try {
      const doc = new jsPDF();
  
      // Set English font (Helvetica) as default.
      doc.setFont("helvetica", "normal");
  
      // Function to load an image as a promise.
      const loadImage = (url) => {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = "Anonymous";
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = url;
        });
      };
  
      // -------------------------
      // Dynamically load the Amiri font from GitHub.
      // -------------------------
      const loadCDNFont = async () => {
        // URL for the Amiri-Regular TTF file.
        const fontUrl = "https://raw.githubusercontent.com/google/fonts/main/ofl/amiri/Amiri-Regular.ttf";
        const response = await fetch(fontUrl);
        const arrayBuffer = await response.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        let binary = "";
        uint8Array.forEach((byte) => {
          binary += String.fromCharCode(byte);
        });
        // Convert the binary string to Base64.
        return btoa(binary);
      };
  
      // Load and register the Amiri font.
      try {
        const amiriFontBase64 = await loadCDNFont();
        doc.addFileToVFS("Amiri.ttf", amiriFontBase64);
        doc.addFont("Amiri.ttf", "Amiri", "normal");
        console.log("Amiri font loaded and registered.");
      } catch (err) {
        console.warn("Failed to load Amiri font; Arabic text may not render correctly.", err);
      }
  
      // -------------------------
      // Load images (logos)
      // -------------------------
      try {
        const logo = await loadImage(`https://backend.glossm.com${profile.logo}`);
        
        doc.addImage(logo, "PNG", 10, 10, 50, 20);
        const taxImage = await loadImage(`https://backend.glossm.com${profile.taxDetails}`);
      doc.addImage(taxImage, "PNG", doc.internal.pageSize.width - 70, 3, 60, 30);
      } catch (error) {
        console.warn("Failed to load images:", error);
      }
  
      // -------------------------
      // Titles (drawn separately)
      // -------------------------
      // English Title using Helvetica.
      // doc.setFont("helvetica", "normal");
      // doc.setFontSize(20);
      // doc.text("Tax Invoice", 15, 40);
      // Arabic Title using Amiri (right-aligned).
      // doc.setFont("Amiri", "normal");
      // doc.text("فاتورة ضريبية", doc.internal.pageSize.width - 15, 40, { align: "right" });
  
      // -------------------------
      // Invoice Details Table Section (No header)
      // -------------------------
      const invoiceDetails = [
        ["Invoice No", invoice.invoiceNo, "رقم الفاتورة"],
        ["Invoice Date", new Date(invoice.invoiceDate).toLocaleDateString(), "تاريخ الفاتورة"],
        ["Due Date", new Date(invoice.dueDate).toLocaleDateString(), "تاريخ الاستحقاق"],
        ["Invoice To", invoice.customerName, "العميل"],
        ["Customer VAT", invoice.customerVAT || "", "الرقم الضريبي للعميل"],
        ["Customer CR", invoice.customerCR || "", "السجل التجاري للعميل"],
        ["Address", invoice.address || "", "العنوان"],
        ["Contact No", invoice.phoneNumber || "", "رقم الاتصال"],
        ["Email ID", invoice.email || "", "البريد الإلكتروني"],
      ];
      let startY = 50;
      doc.autoTable({
        // No head is provided.
        body: invoiceDetails,
        startY: startY,
        theme: "grid",
        styles: { fontSize: 10 },
        headStyles: { fillColor: [200, 200, 200], textColor: [0, 0, 0] },
        columnStyles: {
          0: { halign: "left" },
          1: { halign: "center" },
          2: { halign: "right" },
        },
        didParseCell: (data) => {
          if (data.section === "body") {
            // Column 0 and Column 1 use Helvetica; Column 2 uses Amiri.
            if (data.column.index === 0 || data.column.index === 1) {
              data.cell.styles.font = "helvetica";
            }
            if (data.column.index === 2) {
              data.cell.styles.font = "Amiri";
            }
          }
        },
      });
  
      // -------------------------
      // Items Table Section (Dual Headers without "#")
      // -------------------------
      // Remove the first element (#) from both header arrays.
      const tableColumn = ["Description", "Unit", "Qty", "Price", "Total"];
      const tableColumnArabic = ["الوصف", "الوحدة", "الكمية", "السعر", "الإجمالي"];
      const tableRows = invoice.products.map((item, index) => [
        item.description,
        item.unit,
        item.qty,
        item.price.toFixed(2),
        (item.qty * item.price).toFixed(2),
      ]);
      doc.autoTable({
        head: [tableColumn, tableColumnArabic],
        body: tableRows,
        startY: doc.lastAutoTable.finalY + 10,
        theme: "grid",
        styles: { fontSize: 8 },
        headStyles: { fillColor: [200, 200, 200], textColor: [0, 0, 0] },
        columnStyles: {
          0: { halign: "left" },
          1: { halign: "left" },
          2: { halign: "center" },
          3: { halign: "center" },
          4: { halign: "center" },
        },
        didParseCell: (data) => {
          if (data.section === "head") {
            data.cell.styles.font = "Amiri";
          }
        },
      });
      
  
      // -------------------------
      // Totals Table Section (No header)
      // -------------------------
      const totalsData = [
        ["Total Before VAT", invoice.totals.totalBeforeVAT.toFixed(2), "الإجمالي قبل الضريبة"],
        ["VAT Amount (15%)", invoice.totals.vatAmount.toFixed(2), "قيمة الضريبة (15%)"],
        ["Discount Amount", invoice.totals.discountAmount.toFixed(2), "قيمة الخصم"],
        ["Total After VAT", invoice.totals.totalAfterVAT.toFixed(2), "الإجمالي بعد الضريبة"],
      ];
      doc.autoTable({
        // No head provided.
        body: totalsData,
        startY: doc.lastAutoTable.finalY + 10,
        theme: "grid",
        styles: { fontSize: 8 },
        columnStyles: {
          0: { halign: "left" },
          1: { halign: "center" },
          2: { halign: "right" },
        },
        didParseCell: (data) => {
          if (data.section === "body") {
            if (data.column.index === 0 || data.column.index === 1) {
              data.cell.styles.font = "helvetica";
            }
            if (data.column.index === 2) {
              data.cell.styles.font = "Amiri";
            }
          }
        },
      });
  
      // -------------------------
      // Bank Information Table Section (No header)
      // -------------------------
      const bankInfo = [
        ["Bank Name", "ALINMA BANK", "اسم البنك"],
        ["Account No", "68203808248000", "رقم الحساب"],
        ["IBAN", "SA2405000068203808248000", "رقم الآيبان"],
        ["Account Name", "GLOBAL SMART LIFTERS CO. LTD", "اسم الحساب"],
      ];
      doc.autoTable({
        // No head provided.
        body: bankInfo,
        startY: doc.lastAutoTable.finalY + 10,
        theme: "grid",
        styles: { fontSize: 8 },
        columnStyles: {
          0: { halign: "left" },
          1: { halign: "center" },
          2: { halign: "right" },
        },
        didParseCell: (data) => {
          if (data.section === "body") {
            if (data.column.index === 0 || data.column.index === 1) {
              data.cell.styles.font = "helvetica";
            }
            if (data.column.index === 2) {
              data.cell.styles.font = "Amiri";
            }
          }
        },
      });
  
      // -------------------------
      // Footer: "Received By" and "Issued By"
      // -------------------------
      const pageWidth = doc.internal.pageSize.width;
      const finalY = doc.lastAutoTable.finalY + 15;
      doc.setFontSize(12);
      // Left side: English "Received By"
      doc.setFont("helvetica", "normal");
      doc.text("Received By", 15, finalY);
      // Left side: Arabic "Received By"
      doc.setFont("Amiri", "normal");
      doc.text("تم الاستلام بواسطة", 15, finalY + 10, { align: "left" });
      // Right side: English "Issued By"
      doc.setFont("helvetica", "normal");
      doc.text("Issued By", pageWidth - 45, finalY);
      // Right side: Arabic "Issued By"
      doc.setFont("Amiri", "normal");
      doc.text("تم الإصدار بواسطة", pageWidth - 25, finalY + 10, { align: "right" });
      try {
        const footerImage = await loadImage(`https://backend.glossm.com${profile.contactDetails}`); // Your footer image path
        const footerImageWidth = doc.internal.pageSize.width; // Full page width
        const footerImageHeight = 40; // Adjust height as needed
        
        // Position the footer image at the bottom of the page
        doc.addImage(footerImage, "PNG", 0, doc.internal.pageSize.height - footerImageHeight - 3, footerImageWidth, footerImageHeight);
      } catch (error) {
        console.warn("Failed to load footer image:", error);
      }
  
      // -------------------------
      // Save the PDF
      // -------------------------
      doc.save(`invoice_${invoice.customerName}.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Failed to generate PDF. Please try again.");
    }
  };

  // Filtering logic: compute filteredInvoices based on filterValues
  const filteredInvoices = invoices.filter((invoice) => {
    const invoiceDate = new Date(invoice.invoiceDate);
    if (filterValues.startDate && invoiceDate < new Date(filterValues.startDate)) return false;
    if (filterValues.endDate && invoiceDate > new Date(filterValues.endDate)) return false;
    if (filterValues.status && invoice.status !== filterValues.status) return false;
    if (filterValues.client && invoice.client._id !== filterValues.client) return false;
    if (filterValues.minAmount && invoice.totals.totalAfterVAT < Number(filterValues.minAmount)) return false;
    if (filterValues.maxAmount && invoice.totals.totalAfterVAT > Number(filterValues.maxAmount)) return false;
    if (filterValues.vatAmount && invoice.totals.vatAmount !== 0) return false;
    if(filterValues.customerVAT && invoice.customerVAT !== filterValues.customerVAT) return false
    return true;
  });

  // Popover handlers
  const handleFilterClick = (event) => {
    setFilterAnchorEl(event.currentTarget);
  };

  const handleCloseFilter = () => {
    setFilterAnchorEl(null);
  };

  const popoverOpen = Boolean(filterAnchorEl);
  const popoverId = popoverOpen ? 'filter-popover' : undefined;

  return (
    <Box sx={{
      p: 3,
      boxShadow: "0px 4px 10px rgba(0, 0, 0, 0.2)",
      borderRadius: "5px",
      backgroundColor: "white",
    }}>
      {/* Button to open filter popover */}
      <Box
        mb={2}
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          alignItems: "center",
          gap: 2, 
        }}
      >
        <Button
          variant="contained"
          startIcon={<Add/>}
          onClick={() => setInvoiceForm(true)}
          sx={{
            backgroundColor: "#faa31b",
            "&:hover": { backgroundColor: "#FCD08A" },
            color: "#13213C",
          }}
        >
          Add New Invoice
        </Button>
        <Button
          variant="contained"
          startIcon={<FilterAlt />}
          onClick={handleFilterClick}
          sx={{
            backgroundColor: "#faa31b",
            "&:hover": { backgroundColor: "#FCD08A" },
            color: "#13213C",
          }}
        >
          Filters
        </Button>
        <Button
          variant="contained"
          startIcon={<FileDownload />}
          onClick={exportTableView}
          sx={{
            backgroundColor: "#faa31b",
            "&:hover": { backgroundColor: "#FCD08A" },
            color: "#13213C",
          }}
        >
          Export Table
        </Button>
      </Box>


      {/* Invoice Table */}
      <TableContainer component={Paper}>
      <Table stickyHeader>
        <TableHead>
          <TableRow>
          <TableCell>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Typography variant="body1">Date</Typography>
                <IconButton size="small" onClick={handleFilterClick}>
                  <FilterAlt fontSize="small" />
                </IconButton>
              </Box>
            </TableCell>

            <TableCell sx={{ whiteSpace: 'nowrap' }}>  <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Typography variant="body1">Billed To</Typography>
              <IconButton size="small" onClick={handleFilterClick}>
                <FilterAlt fontSize="small" />
              </IconButton>
            </Box></TableCell>
            <TableCell><Typography variant="body1">Invoice No</Typography></TableCell>
            <TableCell><Typography variant="body1">Invoice Email</Typography></TableCell>
            <TableCell sx={{ whiteSpace: 'nowrap' }}><Box sx={{ display: 'flex', alignItems: 'center' }}><Typography variant="body1">Cusotmer VAT</Typography><IconButton size="small" onClick={handleFilterClick}>
                <FilterAlt fontSize="small" />
              </IconButton></Box></TableCell>
            <TableCell>  <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Typography variant="body1">Amount</Typography>
              <IconButton size="small" onClick={handleFilterClick}>
                <FilterAlt fontSize="small" />
              </IconButton>
            </Box></TableCell>
            <TableCell>  <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Typography variant="body1">Status</Typography>
              <IconButton size="small" onClick={handleFilterClick}>
                <FilterAlt fontSize="small" />
              </IconButton>
            </Box></TableCell>
            <TableCell><Typography variant="body1">Payment Date</Typography></TableCell>
            <TableCell>  <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Typography variant="body1">Payment Method</Typography>
              <IconButton size="small" onClick={handleFilterClick}>
                <FilterAlt fontSize="small" />
              </IconButton>
            </Box></TableCell>
            <TableCell><Typography variant="body1">Export</Typography></TableCell>
            <TableCell><Typography variant="body1">Actions</Typography></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {filteredInvoices.map((invoice, index) => (
            <TableRow key={index}>
              <TableCell onClick={() => navigate(`/singleInvoice/${invoice._id}`, { state: { fromInvoiceList: true } })}>
                {new Date(invoice.invoiceDate).toLocaleDateString()}
              </TableCell>
              <TableCell onClick={() => navigate(`/singleInvoice/${invoice._id}`, { state: { fromInvoiceList: true } })}>
                {invoice.customerName}
              </TableCell>
              <TableCell onClick={() => navigate(`/singleInvoice/${invoice._id}`, { state: { fromInvoiceList: true } })}>
                {invoice.invoiceNo}
              </TableCell>
              <TableCell onClick={() => navigate(`/singleInvoice/${invoice._id}`, { state: { fromInvoiceList: true }})}>
                {invoice.email}
              </TableCell>
              <TableCell onClick={() => navigate(`/singleInvoice/${invoice._id}`, { state: { fromInvoiceList: true }})}>
                {invoice.customerVAT}
              </TableCell>
              <TableCell onClick={() => navigate(`/singleInvoice/${invoice._id}`, { state: { fromInvoiceList: true }})}>
                Rs.{invoice.totals.totalAfterVAT}
              </TableCell>
              <TableCell 
                onClick={() => navigate(`/singleInvoice/${invoice._id}`, { state: { fromInvoiceList: true }})} 
                sx={{ color: invoice.status === 'Unpaid' ? 'red' : 'green' }}
              >
                {invoice.status}
              </TableCell>
              <TableCell onClick={() => navigate(`/singleInvoice/${invoice._id}`, { state: { fromInvoiceList: true,}})}>
                {invoice.paymentDate ? new Date(invoice.paymentDate).toLocaleDateString() : '--'}
              </TableCell>
              <TableCell onClick={() => navigate(`/singleInvoice/${invoice._id}`, { state: { fromInvoiceList: true }})}>
                {invoice.paymentWay ? invoice.paymentWay : '--'}
              </TableCell>
              <TableCell >
                <IconButton
                  onClick={() => exportPDF(invoice)}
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
              <TableCell sx={{ whiteSpace: 'nowrap' }}> 
                <IconButton onClick={() => handleEdit(invoice._id)} color="primary">
                  <Edit />
                </IconButton> { userRole === 'admin' &&
                <IconButton onClick={() => openDeleteDialog(invoice._id)} color="error">
                  <Delete />
                </IconButton> }
                
                <IconButton onClick={() => statusDialogueOpen(invoice._id)} sx={{ color: 'green' }}>
                  <PriceCheck />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      </TableContainer>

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

      {/* Payment Confirmation Dialog */}
      <Dialog
  open={openStatusDialogue}
  onClose={closeStatusDialog}
  aria-labelledby="payment-dialog-title"
  aria-describedby="payment-dialog-description"
>
  <DialogTitle id="payment-dialog-title">Mark as Paid</DialogTitle>
  <DialogContent>
    <DialogContentText id="payment-dialog-description">
      Select the payment method and confirm to mark this invoice as paid.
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
    <Button onClick={closeStatusDialog} color="primary">
      Cancel
    </Button>
    <Button onClick={confirmPayment} color="success" autoFocus>
      Confirm Payment
    </Button>
  </DialogActions>
</Dialog>


      {/* Filter Popover */}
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
  sx={{ position:'fixed', zIndex:1500 }}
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
        <MenuItem value="Paid">Paid</MenuItem>
        <MenuItem value="Unpaid">Unpaid</MenuItem>
      </Select>
    </FormControl>
    <FormControl fullWidth>
      <InputLabel>Billed To</InputLabel>
      <Select
        label="Billed To"
        value={filterValues.client}
        onChange={(e) => setFilterValues({ ...filterValues, client: e.target.value })}
      >
        <MenuItem value="">Any</MenuItem>
        {clients?.map((client) => (
          <MenuItem key={client._id} value={client._id}>
            {client?.clientName}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
    <TextField
      label="Min Amount"
      type="number"
      value={filterValues.minAmount}
      onChange={(e) => setFilterValues({ ...filterValues, minAmount: e.target.value })}
    />
    <TextField
      label="Max Amount"
      type="number"
      value={filterValues.maxAmount}
      onChange={(e) => setFilterValues({ ...filterValues, maxAmount: e.target.value })}
    />
        <TextField
      label="Customer VAT"
      value={filterValues.customerVAT}
      onChange={(e) => setFilterValues({ ...filterValues, customerVAT: e.target.value })}
    />
    {/* New VAT Filter Select */}
    <FormControl fullWidth>
      <InputLabel>VAT Filter</InputLabel>
      <Select
        label="VAT Filter"
        value={filterValues.vatFilter}
        onChange={(e) => setFilterValues({ ...filterValues, vatFilter: e.target.value })}
      >
        <MenuItem value="all">All</MenuItem>
        <MenuItem value="with">With VAT</MenuItem>
        <MenuItem value="without">Without VAT</MenuItem>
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


      {/* Snackbar for messages */}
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

export default InvoiceList;
