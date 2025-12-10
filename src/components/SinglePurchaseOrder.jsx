import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
} from "@mui/material";
import axiosInstance from "../../Api/api";
import logoPath from '../assets/img/GLOSSM-logo.png';
import secondLogoPath from '../assets/img/ss.png';
import footerImagePath from '../assets/img/footer.png';

const SinglePurchaseOrderDetails = () => {
  const { id } = useParams(); // The purchase order ID from the URL
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
      const [profile, setProfile] = useState({
        logo: '',
        taxDetails: '',
        contactDetails: '',
        bankAccounts: [],
      });

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await axiosInstance.get(`/expense/${id}`);
        setOrder(response.data);
      } catch (err) {
        console.error("Error fetching purchase order:", err);
        setError("Error fetching purchase order details.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);
  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await axiosInstance.get('/profile');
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

  if (loading) {
    return <Typography variant="h6">Loading purchase order details...</Typography>;
  }

  if (error) {
    return <Typography variant="h6" color="error">{error}</Typography>;
  }

  if (!order) {
    return <Typography variant="h6">Purchase order not found.</Typography>;
  }

  // Format dates
  const formattedOrderDate = order.order_date ? new Date(order.order_date).toLocaleDateString() : "N/A";
  const formattedExpectedDelivery = order.expected_delivery_date
    ? new Date(order.expected_delivery_date).toLocaleDateString()
    : "N/A";

  // Bilingual order details data
  const detailsData = [
    { label: "Supplier", value: order.supplier_name, arabic: "المورد" },
    { label: "Order Date", value: formattedOrderDate, arabic: "تاريخ الطلب" },
    { label: "Expected Delivery", value: formattedExpectedDelivery, arabic: "تاريخ التسليم المتوقع" },
    { label: "Status", value: order.status, arabic: "الحالة" },
    { label: "Total Amount", value: `Rs.${order.total_amount.toFixed(2)}`, arabic: "المبلغ الإجمالي" },
  ];

  // Items table headers (bilingual)
  const itemsHeadersEnglish = ["Item Name", "Quantity", "Price", "Total"];
  const itemsHeadersArabic = ["اسم العنصر", "الكمية", "السعر", "الإجمالي"];

  return (
    <Box sx={{ p: 3, backgroundColor: "#e0e0e0", minHeight: "100vh" }}>
      {/* Main white container mimicking the PDF document */}
      <Paper sx={{ p: 3, maxWidth: "1000px", margin: "0 auto", backgroundColor: "white" }}>
        {/* Header: Logos and Title */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Box>
            <img src={`https://backend.glossm.com${profile.logo}`} alt="Logo" style={{ width: 200, height: "auto" }} />
          </Box>
          <Box textAlign="center">
            <Typography variant="h5" sx={{ fontWeight: "bold" }}>
              Purchase Order
            </Typography>
            <Box sx={{ width: "100%", height: "1px", backgroundColor: "#000", mt: 1 }} />
          </Box>
          <Box>
            <img src={`https://backend.glossm.com${profile.taxDetails}`} alt="Second Logo" style={{ width: 250, height: "auto" }} />
          </Box>
        </Box>

        {/* Order Details Table */}
        <Box sx={{ mt: 3 }}>
          <TableContainer>
            <Table size="small">
              <TableBody>
                {detailsData.map((row, idx) => (
                  <TableRow key={idx}>
                    <TableCell sx={{ fontWeight: "bold", border: "1px solid #ccc" }}>
                      {row.label}
                    </TableCell>
                    <TableCell align="center" sx={{ border: "1px solid #ccc" }}>
                      {row.value}
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        fontWeight: "bold",
                        border: "1px solid #ccc",
                        fontFamily: "Amiri",
                        direction: "rtl",
                      }}
                    >
                      {row.arabic}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>

        {/* Items Table with Bilingual Headers */}
        <Box sx={{ mt: 3 }}>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  {itemsHeadersEnglish.map((header, idx) => (
                    <TableCell
                      key={idx}
                      align={idx === 0 ? "left" : "center"}
                      sx={{ fontWeight: "bold", border: "1px solid #ccc" }}
                    >
                      {header}
                    </TableCell>
                  ))}
                </TableRow>
                <TableRow>
                  {itemsHeadersArabic.map((header, idx) => (
                    <TableCell
                      key={idx}
                      align={idx === 0 ? "left" : "center"}
                      sx={{
                        fontWeight: "bold",
                        border: "1px solid #ccc",
                        fontFamily: "Amiri",
                        direction: "rtl",
                      }}
                    >
                      {header}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {order.items && order.items.length > 0 ? (
                  order.items.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell sx={{ border: "1px solid #ccc" }}>{item.name}</TableCell>
                      <TableCell align="center" sx={{ border: "1px solid #ccc" }}>
                        {item.quantity}
                      </TableCell>
                      <TableCell align="center" sx={{ border: "1px solid #ccc" }}>
                        Rs.{item.price.toFixed(2)}
                      </TableCell>
                      <TableCell align="center" sx={{ border: "1px solid #ccc" }}>
                        Rs.{(item.quantity * item.price).toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ border: "1px solid #ccc" }}>
                      No items available / لا توجد عناصر
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>

        {/* Optional Footer Image */}
        {profile.contactDetails && (
          <Box sx={{ mt: 3, textAlign: "center" }}>
            <img
              src={`https://backend.glossm.com${profile.contactDetails}`}
              alt="Footer"
              style={{ width: "100%", objectFit: "cover" }}
            />
          </Box>
        )}
      </Paper>

      {/* Back Button */}
      <Box sx={{ mt: 3, textAlign: "center" }}>
        <Button
          variant="contained"
          onClick={() => navigate('/', { state: { showExpenseList: true } })}
          sx={{
            backgroundColor: "#faa31b",
            "&:hover": { backgroundColor: "#FCD08A" },
            color: "#13213C",
          }}
        >
          Back
        </Button>
      </Box>
    </Box>
  );
};

export default SinglePurchaseOrderDetails;
