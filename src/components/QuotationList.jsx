import React, { useEffect, useState } from "react";
import axiosInstance from "../../Api/api";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Typography,
  Box,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  Snackbar,
  Alert,
} from "@mui/material";
import { Edit, Delete, Add, FileDownload } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import { jwtDecode } from "jwt-decode";
import FileCopyIcon from "@mui/icons-material/FileCopy";

const QuotationList = ({
  setId,
  setQuotationForm,
  setQuotationList,
  onClose,
}) => {
  const [quotations, setQuotations] = useState([]);
  // State to control deletion confirmation dialog
  const [dialogOpen, setDialogOpen] = useState(false);
  const [quotationIdToDelete, setQuotationIdToDelete] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const [profile, setProfile] = useState({
    logo: "",
    taxDetails: "",
    contactDetails: "",
    bankAccounts: [],
  });
  const [userRole, setUserRole] = useState("");
  const [invoices, setInvoices] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setUserRole(decoded.role);
        console.log(userRole);
      } catch (error) {
        console.error("Error decoding token:", error);
      }
    }
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await axiosInstance.get("/profile");

      setProfile(
        response.data.profile || {
          logo: "",
          taxDetails: "",
          contactDetails: "",
          bankAccounts: [],
        }
      );
    } catch (error) {
      console.error("Error fetching profile:", error);
    }
  };
  useEffect(() => {
    fetchQuotations();
  }, []);

  const fetchQuotations = async () => {
    try {
      const response = await axiosInstance.get("/quotation");
      setQuotations(response.data || []);
    } catch (error) {
      console.error("Error fetching quotations:", error);
    }
  };

  const openDeleteDialog = (id) => {
    setQuotationIdToDelete(id);
    setDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    setDialogOpen(false);
    setQuotationIdToDelete(null);
  };

  const confirmDelete = async () => {
    try {
      await axiosInstance.delete(`/quotation/${quotationIdToDelete}`);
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
    } finally {
      closeDeleteDialog();
    }
  };
  const handleEdit = (quotationId) => {
    setId(quotationId);
    setQuotationForm(true);
    setQuotationList(false);
  };
  const exportPDF = async (quotation) => {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      // -----------------------------
      // Load and register the Amiri font for Arabic text
      // -----------------------------
      const loadCDNFont = async () => {
        const fontUrl =
          "https://raw.githubusercontent.com/google/fonts/main/ofl/amiri/Amiri-Regular.ttf";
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
        console.warn(
          "Failed to load Amiri font; Arabic text may not render correctly.",
          err
        );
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
        const logo = await loadImage(
          `https://backend.glossm.com${profile.logo}`
        );
        doc.addImage(logo, "PNG", 10, 10, 50, 20);
        const secondLogo = await loadImage(
          `https://backend.glossm.com${profile.taxDetails}`
        );
        doc.addImage(secondLogo, "PNG", pageWidth - 70, 3, 60, 30);
      } catch (error) {
        console.warn("Failed to load header images:", error);
      }

      // -----------------------------
      // Header Section: Heading moved down
      // -----------------------------
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.text("Work Order", pageWidth / 2, 40, { align: "center" });
      doc.setLineWidth(0.5);
      doc.line(10, 45, pageWidth - 10, 45);

      // -----------------------------
      // Order Details Section with Arabic translations
      // Each row: [English Label, Value, Arabic Label]
      // Starting at y = 55
      // -----------------------------
      const detailsData = [
        ["Worl Order No.", quotation.workOrderNo, "رقم أمر العمل"],
        ["Customer Name", quotation.customerName, "اسم العميل"],
        [
          "Date",
          new Date(quotation.quotationDate).toLocaleDateString(),
          "تاريخ",
        ],
        ["Invoice Issued", quotation.invoiceNo, "رقم الفاتورة"],
        ["Work Location", quotation.workingLocation, "مكان العمل"],
        [
          "Start Date",
          new Date(quotation.startDate).toLocaleDateString(),
          "تاريخ البدء",
        ],
        [
          "Finish Date",
          new Date(quotation.finishDate).toLocaleDateString(),
          "تاريخ الانتهاء",
        ],
        ["Start Time", quotation.startTime, "وقت البدء"],
        ["Finish Time", quotation.finishTime, "وقت الانتهاء"],
        ["Work Equipment", quotation.equipment, "معدات"],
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
      // const itemsStartY = (doc.lastAutoTable.finalY || 55) + 10;
      // const tableColumns = ["Item Name", "Quantity", "Price", "Total"];
      // const tableColumnsArabic = ["اسم العنصر", "الكمية", "السعر", "الإجمالي"];
      // const itemsRows = order.items.map((item) => [
      //   item.name,
      //   item.quantity.toString(),
      //   `Rs.${item.price.toFixed(2)}`,
      //   `Rs.${(item.quantity * item.price).toFixed(2)}`,
      // ]);

      // doc.autoTable({
      //   head: [tableColumns, tableColumnsArabic],
      //   body: itemsRows,
      //   startY: itemsStartY,
      //   theme: "grid",
      //   styles: { fontSize: 10 },
      //   headStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0] },
      //   columnStyles: {
      //     0: { halign: "left" },
      //     1: { halign: "center" },
      //     2: { halign: "right" },
      //     3: { halign: "right" },
      //   },
      //   didParseCell: (data) => {
      //     if (data.section === "head" && data.row.index === 1) {
      //       data.cell.styles.font = "Amiri";
      //     } else {
      //       data.cell.styles.font = "helvetica";
      //     }
      //   },
      // });

      // -----------------------------
      // Footer Section: Generation date & page numbers, plus footer image
      // -----------------------------
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(10);
        doc.text(
          `Generated on: ${new Date().toLocaleDateString()}`,
          14,
          pageHeight - 10
        );
        doc.text(`Page ${i} of ${pageCount}`, pageWidth - 20, pageHeight - 10, {
          align: "right",
        });
      }
      // const pageWidth = doc.internal.pageSize.width;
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
      doc.text("تم الإصدار بواسطة", pageWidth - 25, finalY + 10, {
        align: "right",
      });

      try {
        const footerImage = await loadImage(
          `https://backend.glossm.com${profile.contactDetails}`
        );
        const footerImageWidth = pageWidth;
        const footerImageHeight = 40;
        doc.addImage(
          footerImage,
          "PNG",
          0,
          pageHeight - footerImageHeight - 3,
          footerImageWidth,
          footerImageHeight
        );
      } catch (error) {
        console.warn("Failed to load footer image:", error);
      }

      doc.save(`WorkOrder_${quotation._id}.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Failed to generate PDF. Please try again.");
    }
  };

  const downloadOrdersPDF = (orders) => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("All Orders Summary", 14, 15);
    doc.setFontSize(10);

    let y = 25;

    if (!orders || orders.length === 0) {
      doc.text("No orders available.", 14, y);
      doc.save("orders.pdf");
      return;
    }

    orders.forEach((order, index) => {
      if (y > 260) {
        doc.addPage();
        y = 20;
      }

      doc.setFont(undefined, "bold");
      doc.text(`Order #${index + 1}`, 14, y);
      doc.setFont(undefined, "normal");
      y += 6;

      const lineData = [
        `Customer Name: ${order.customerName || "-"}`,
        `Invoice No: ${order.invoiceNo || "-"}`,
        `Quotation Date: ${formatDate(order.quotationDate)}`,
        `Start Date: ${formatDate(order.startDate)}    Start Time: ${
          order.startTime || "-"
        }`,
        `Finish Date: ${formatDate(order.finishDate)}    Finish Time: ${
          order.finishTime || "-"
        }`,
        `Working Location: ${order.workingLocation || "-"}`,
        `Equipment: ${order.equipment || "-"}`,
        `Description: ${order.description || "-"}`,
        `Discount: ${order.discount || 0}    Tax: ${order.tax || 0}`,
        `Status: ${order.status || "-"}    Is Order Closed: ${
          order.isOrderClosed ? "Yes" : "No"
        }`,
        `Created At: ${formatDate(order.createdAt)}`,
      ];

      lineData.forEach((line) => {
        const lines = doc.splitTextToSize(line, 180);
        lines.forEach((l) => {
          doc.text(l, 14, y);
          y += 5;
        });
      });

      // Items
      if (order.items && order.items.length > 0) {
        doc.setFont(undefined, "bold");
        doc.text("Items:", 14, y);
        y += 5;
        doc.setFont(undefined, "normal");

        order.items.forEach((item, i) => {
          const line = `- ${item.name || "Unnamed"} | Qty: ${
            item.quantity
          } | Price: ₹${item.price}`;
          doc.text(line, 18, y);
          y += 5;
        });
      }

      y += 10;
    });

    doc.save("All_Orders_Summary.pdf");
  };

  const formatDate = (date) => (date ? new Date(date).toLocaleString() : "-");

  return (
    <Grid item xs={12} md={6}>
      <Box
        sx={{
          p: 3,
          boxShadow: "0px 4px 10px rgba(0, 0, 0, 0.2)",
          borderRadius: "5px",
          backgroundColor: "white",
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 2,
          }}
        >
          <Typography variant="h6" gutterBottom>
            Quotation List
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <Button
              variant="contained"
              startIcon={<FileCopyIcon sx={{ color: "#ffffff" }} />}
              onClick={() => downloadOrdersPDF(quotations)}
              sx={{
                backgroundColor: "#faa31b",
                "&:hover": { backgroundColor: "#FCD08A" },
                color: "#ffffff",
              }}
            >
              Summery
            </Button>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => {
                setQuotationForm(true);
              }}
              sx={{
                backgroundColor: "#faa31b",
                "&:hover": { backgroundColor: "#FCD08A" },
                color: "#13213C",
              }}
            >
              New Work Order
            </Button>
          </Box>
        </Box>
        <TableContainer component={Paper} sx={{ width: "100%" }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell> Work order No.</TableCell>
                <TableCell>Customer Name</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Invoice No.</TableCell>
                <TableCell>Work Location</TableCell>
                <TableCell>Start Date</TableCell>
                <TableCell>Finish Date</TableCell>
                <TableCell>Start Time</TableCell>
                <TableCell>Finish Time</TableCell>
                <TableCell>Equipment</TableCell>
                <TableCell>Actions</TableCell>
                <TableCell>Export</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {quotations?.length > 0 ? (
                quotations.map((quotation) => (
                  <TableRow key={quotation._id}>
                    <TableCell
                      onClick={() =>
                        navigate(`/singleQuotation/${quotation._id}`)
                      }
                    >
                      {quotation.workOrderNo}
                    </TableCell>
                    <TableCell
                      onClick={() =>
                        navigate(`/singleQuotation/${quotation._id}`)
                      }
                    >
                      {quotation.customerName}
                    </TableCell>
                    <TableCell
                      onClick={() =>
                        navigate(`/singleQuotation/${quotation._id}`)
                      }
                    >
                      {new Date(quotation.quotationDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell
                      onClick={() =>
                        navigate(`/singleQuotation/${quotation._id}`)
                      }
                    >
                      {quotation.invoiceNo}
                    </TableCell>
                    <TableCell
                      onClick={() =>
                        navigate(`/singleQuotation/${quotation._id}`)
                      }
                    >
                      {quotation.workingLocation}
                    </TableCell>
                    <TableCell
                      onClick={() =>
                        navigate(`/singleQuotation/${quotation._id}`)
                      }
                    >
                      {new Date(quotation.startDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell
                      onClick={() =>
                        navigate(`/singleQuotation/${quotation._id}`)
                      }
                    >
                      {new Date(quotation.finishDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell
                      onClick={() =>
                        navigate(`/singleQuotation/${quotation._id}`)
                      }
                    >
                      {quotation.startTime}
                    </TableCell>
                    <TableCell
                      onClick={() =>
                        navigate(`/singleQuotation/${quotation._id}`)
                      }
                    >
                      {quotation.finishTime}
                    </TableCell>
                    <TableCell
                      onClick={() =>
                        navigate(`/singleQuotation/${quotation._id}`)
                      }
                    >
                      {quotation.equipment}
                    </TableCell>
                    <TableCell>
                      <IconButton
                        color="primary"
                        onClick={() => handleEdit(quotation._id)}
                      >
                        <Edit />
                      </IconButton>
                      {userRole === "admin" && (
                        <IconButton
                          color="error"
                          onClick={() => openDeleteDialog(quotation._id)}
                        >
                          <Delete />
                        </IconButton>
                      )}
                    </TableCell>
                    <TableCell>
                      <IconButton
                        onClick={() => exportPDF(quotation)}
                        sx={{
                          backgroundColor: "#faa31b",
                          "&:hover": { backgroundColor: "#FCD08A" },
                          color: "#13213C",
                          width: "36px",
                          height: "36px",
                        }}
                      >
                        <FileDownload />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} align="center">
                    No quotations found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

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
            Are you sure you want to delete this quotation?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDeleteDialog}>Cancel</Button>
          <Button onClick={confirmDelete} color="error" autoFocus>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );
};

export default QuotationList;
