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

const SingleInvoiceDetails = ({ setList }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
    const [profile, setProfile] = useState({
      logo: '',
      taxDetails: '',
      contactDetails: '',
      bankAccounts: [],
    });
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

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const response = await axiosInstance.get(`/invoice/${id}`);
        
        setInvoice(response.data);
      } catch (err) {
        console.error("Error fetching invoice:", err);
        setError("Error fetching invoice details");
      } finally {
        setLoading(false);
      }
    };

    fetchInvoice();
  }, [id]);
  

  if (loading) {
    return <Typography variant="h6">Loading invoice details...</Typography>;
  }

  if (error) {
    return <Typography variant="h6" color="error">{error}</Typography>;
  }

  if (!invoice) {
    return <Typography variant="h6">No invoice found</Typography>;
  }

  // Prepare bilingual invoice details.
  const invoiceDetails = [
    ["Invoice No", invoice.invoiceNo, "رقم الفاتورة"],
    [
      "Invoice Date",
      new Date(invoice.invoiceDate).toLocaleDateString(),
      "تاريخ الفاتورة",
    ],
    [
      "Due Date",
      invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : "N/A",
      "تاريخ الاستحقاق",
    ],
    ["Invoice To", invoice.client?.clientName, "العميل"],
    ["Customer VAT", invoice.client?.customerVAT, "الرقم الضريبي للعميل"],
    ["Customer CR", invoice.client?.customerCR, "السجل التجاري للعميل"],
    ["Address", invoice.client?.address, "العنوان"],
    ["Contact No", invoice.client?.phoneNumber, "رقم الاتصال"],
    ["Email ID", invoice.client?.email, "البريد الإلكتروني"],
  ];

  // Define headers for the products table.
  const itemHeadersEnglish = ["Description", "Unit", "Qty", "Price", "Total"];
  const itemHeadersArabic = ["الوصف", "الوحدة", "الكمية", "السعر", "الإجمالي"];

  // Totals data.
  const totalsData = [
    ["Total Before VAT", invoice.totals.totalBeforeVAT, "الإجمالي قبل الضريبة"],
    ["VAT Amount (15%)", invoice.totals.vatAmount, "قيمة الضريبة (15%)"],
    ["Discount Amount", invoice.totals.discountAmount, "قيمة الخصم"],
    ["Total After VAT", invoice.totals.totalAfterVAT, "الإجمالي بعد الضريبة"],
  ];

  // Bank Information (static data as per your PDF export)
  const bankInfo = [
    ["Bank Name", "ALINMA BANK", "اسم البنك"],
    ["Account No", "68203808248000", "رقم الحساب"],
    ["IBAN", "SA2405000068203808248000", "رقم الآيبان"],
    ["Account Name", "GLOBAL SMART LIFTERS CO. LTD", "اسم الحساب"],
  ];

  return (
    // Outer container (optional background color)
    <Box sx={{ p: 3, backgroundColor: "#e0e0e0" }}>
      {/* Main white container that mimics the PDF document */}
      <Paper
        sx={{
          p: 3,
          backgroundColor: "white",
          maxWidth: "1000px",
          margin: "0 auto",
        }}
      >
        {/* Header: Logos and Dual Titles */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <img src={`https://backend.glossm.com${profile.logo}`} alt="Logo" style={{ width: 200, height: "auto" }} />
          {/* <Box textAlign="center">
            <Typography variant="h4" sx={{ fontWeight: "bold" }}>
              Tax Invoice
            </Typography>
            <Typography
              variant="h5"
              sx={{ fontFamily: "Amiri", direction: "rtl", mt: 1 }}
            >
              فاتورة ضريبية
            </Typography>
          </Box> */}
          <img
            src={`https://backend.glossm.com${profile.taxDetails}`}
            alt="Second Logo"
            style={{ width: 250, height: "auto" }}
          />
        </Box>

        {/* Invoice Details */}
        <Box sx={{ mt: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: "bold", mb: 1 }}>
            Invoice Details / تفاصيل الفاتورة
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableBody>
                {invoiceDetails.map((row, idx) => (
                  <TableRow key={idx}>
                    <TableCell sx={{ fontWeight: "bold" }}>
                      {row[0]}
                    </TableCell>
                    <TableCell align="center">{row[1]}</TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        fontFamily: "Amiri",
                        direction: "rtl",
                        fontWeight: "bold",
                      }}
                    >
                      {row[2]}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>

        {/* Products Table with Dual Header Rows */}
        <Box sx={{ mt: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: "bold", mb: 1 }}>
            Products / المنتجات
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  {itemHeadersEnglish.map((header, idx) => (
                    <TableCell
                      key={idx}
                      align={idx === 0 ? "left" : "center"}
                      sx={{ fontWeight: "bold" }}
                    >
                      {header}
                    </TableCell>
                  ))}
                </TableRow>
                <TableRow>
                  {itemHeadersArabic.map((header, idx) => (
                    <TableCell
                      key={idx}
                      align={idx === 0 ? "left" : "center"}
                      sx={{
                        fontFamily: "Amiri",
                        direction: "rtl",
                        fontWeight: "bold",
                      }}
                    >
                      {header}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {invoice.products && invoice.products.length > 0 ? (
                  invoice.products.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell align="left">
                        {item.description}
                      </TableCell>
                      <TableCell align="center">{item.unit}</TableCell>
                      <TableCell align="center">{item.qty}</TableCell>
                      <TableCell align="center">
                        Rs. {parseFloat(item.price).toFixed(2)}
                      </TableCell>
                      <TableCell align="center">
                        Rs. {(parseFloat(item.price) * item.qty).toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      No products found / لا توجد منتجات
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>

        {/* Totals */}
        <Box sx={{ mt: 3 }}>
  <Typography variant="h6" sx={{ fontWeight: "bold", mb: 1 }}>
    Totals / الإجماليات
  </Typography>
  <TableContainer>
    <Table size="small">
      <TableBody>
        {totalsData.vatAmount > 0 ? (
          // If vatAmount > 0, display all totals
          <>
            <TableRow>
              <TableCell sx={{ fontWeight: "bold" }}>Total Before VAT</TableCell>
              <TableCell align="center">
                {parseFloat(totalsData.totalBeforeVAT || 0).toFixed(2)}
              </TableCell>
              <TableCell
                align="right"
                sx={{
                  fontFamily: "Amiri",
                  direction: "rtl",
                  fontWeight: "bold",
                }}
              >
                {/* Add Currency here if needed */}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ fontWeight: "bold" }}>Discount Amount</TableCell>
              <TableCell align="center">
                {parseFloat(totalsData.discountAmount || 0).toFixed(2)}
              </TableCell>
              <TableCell
                align="right"
                sx={{
                  fontFamily: "Amiri",
                  direction: "rtl",
                  fontWeight: "bold",
                }}
              >
                {/* Add Currency here if needed */}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ fontWeight: "bold" }}>VAT Amount</TableCell>
              <TableCell align="center">
                {parseFloat(totalsData.vatAmount || 0).toFixed(2)}
              </TableCell>
              <TableCell
                align="right"
                sx={{
                  fontFamily: "Amiri",
                  direction: "rtl",
                  fontWeight: "bold",
                }}
              >
                {/* Add Currency here if needed */}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ fontWeight: "bold" }}>Total After VAT</TableCell>
              <TableCell align="center">
                {parseFloat(totalsData.totalAfterVAT || 0).toFixed(2)}
              </TableCell>
              <TableCell
                align="right"
                sx={{
                  fontFamily: "Amiri",
                  direction: "rtl",
                  fontWeight: "bold",
                }}
              >
                {/* Add Currency here if needed */}
              </TableCell>
            </TableRow>
          </>
        ) : (
          // If vatAmount <= 0, only show Discount and Grand Total
          <>
          <TableRow>
            <TableCell sx={{ fontWeight: "bold" }}>Discount</TableCell>
            <TableCell align="center">
              {parseFloat(totalsData[2][1] || 0).toFixed(2)}
            </TableCell>
            <TableCell
              align="right"
              sx={{
                fontFamily: "Amiri",
                direction: "rtl",
                fontWeight: "bold",
              }}
            >
              {/* Add Currency here if needed */}
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell sx={{ fontWeight: "bold" }}>Grand Total</TableCell>
            <TableCell align="center">
              {parseFloat(totalsData[3][1] || 0).toFixed(2)}
            </TableCell>
            <TableCell
              align="right"
              sx={{
                fontFamily: "Amiri",
                direction: "rtl",
                fontWeight: "bold",
              }}
            >
              {/* Add Currency here if needed */}
            </TableCell>
          </TableRow>
        </>
        )}
      </TableBody>
    </Table>
  </TableContainer>
</Box>



        {/* Bank Information */}
        <Box sx={{ mt: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: "bold", mb: 1 }}>
            Bank Information / معلومات البنك
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableBody>
                {bankInfo.map((row, idx) => (
                  <TableRow key={idx}>
                    <TableCell sx={{ fontWeight: "bold" }}>
                      {row[0]}
                    </TableCell>
                    <TableCell align="center">{row[1]}</TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        fontFamily: "Amiri",
                        direction: "rtl",
                        fontWeight: "bold",
                      }}
                    >
                      {row[2]}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>

        {/* Footer with Received By and Issued By */}
        <Box sx={{ mt: 3, pt: 2, borderTop: "1px solid #ccc" }}>
          <Grid container justifyContent="space-between">
            <Grid item xs={6}>
              <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                Received By
              </Typography>
              <Typography
                variant="subtitle2"
                sx={{
                  fontFamily: "Amiri",
                  direction: "rtl",
                  fontWeight: "bold",
                }}
              >
                تم الاستلام بواسطة
              </Typography>
            </Grid>
            <Grid item xs={6} textAlign="right">
              <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                Issued By
              </Typography>
              <Typography
                variant="subtitle2"
                sx={{
                  fontFamily: "Amiri",
                  direction: "rtl",
                  fontWeight: "bold",
                }}
              >
                تم الإصدار بواسطة
              </Typography>
            </Grid>
          </Grid>
          {/* Optional Footer Image */}
          <Box sx={{ mt: 2, textAlign: "center" }}>
            <img
              src={`https://backend.glossm.com${profile.contactDetails}`}
              alt="Footer"
              style={{
                width: "100%",
                objectFit: "cover",
              }}
            />
          </Box>
        </Box>

        {/* Back Button */}
        <Button
          variant="contained"
          onClick={() => navigate('/', { state: { showInvoiceList: true } })}
          sx={{
            backgroundColor: "#faa31b",
            "&:hover": { backgroundColor: "#FCD08A" },
            color: "#13213C",
            mt: 3,
          }}
        >
          Back
        </Button>
      </Paper>
    </Box>
  );
};

export default SingleInvoiceDetails;
