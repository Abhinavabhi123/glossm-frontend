import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import {
  Box,
  Drawer,
  Button,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Card,
  CardContent,
  CardMedia,
  Typography,
  Tooltip,
  Collapse,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  AppBar,
  Toolbar,
} from "@mui/material";
import {
  Add,
  AccountCircle,
  ChevronLeft,
  ChevronRight,
  ExpandLess,
  ExpandMore,
  Logout,
} from "@mui/icons-material";
import PeopleOutlineOutlinedIcon from "@mui/icons-material/PeopleOutlineOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
import invoice from "../assets/img/invoice.webp";
import userprofile from "../assets/img/userprofile.jpg";
import clientlist from "../assets/img/clientlist.webp";
import expences from "../assets/img/balance_sheet.webp";
import quotation from "../assets/img/Quote-sample-1-scaled.jpg";
import InvoiceForm from "../components/InvoiceForm";
import QuotationForm from "../components/QuotationForm";
import PurchaseOrderForm from "../components/PurchaseOrderForm";
import ClientForm from "../components/AddClientForm";
import InvoiceList from "../components/InvoiceList";
import ClientsList from "../components/ClientsList";
import OrdersList from "../components/OrderList";
import QuotationList from "../components/QuotationList";
import Profile from "../components/Profile";
import AddEmployeeForm from "../components/AddEmployeeForm";
import logo from "../assets/img/GLOSSM-logo.png";
import GridViewIcon from "@mui/icons-material/GridView";

const Dashboard = () => {
  const [open, setOpen] = useState(false); // controls sidebar expansion
  const [showInvoiceForm, setShowInvoiceForm] = useState(false);
  const [showQuotationForm, setShowQuotationForm] = useState(false);
  const [showPurchaseOrder, setShowPurchaseOrder] = useState(false);
  const [showClientForm, setShowClientForm] = useState(false);
  const [showInvoiceList, setShowInvoiceList] = useState(false);
  const [showClientsList, setShowClientsList] = useState(false);
  const [showOrderList, setShowOrderList] = useState(false);
  const [showQuotationList, setShowQuotationList] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [employeeForm, setEmployeeForm] = useState(false);
  const [invoices, setInvoices] = useState([]);
  const [accountingOpen, setAccountingOpen] = useState(false);
  const [invoiceId, setInvoiceId] = useState("");
  const [orderId, setOrderId] = useState("");
  const [quotationId, setQuotationId] = useState("");
  const [clientId, setClientId] = useState("");
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const loggedIn = localStorage.getItem("token");
    if (!loggedIn) navigate("/login");
  }, [navigate]);
  useEffect(() => {
    if (location.state && location.state.showInvoiceList) {
      setShowInvoiceList(true);
      // Optionally clear the state so the flag doesn’t persist on further navigations:
      window.history.replaceState({}, document.title);
    } else if (location.state && location.state.showClientList) {
      setShowClientsList(true);
      window.history.replaceState({}, document.title);
    } else if (location.state && location.state.showExpenseList) {
      setShowOrderList(true);
      window.history.replaceState({}, document.title);
    } else if (location.state && location.state.showQuotationList) {
      setShowQuotationList(true);
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const confirmLogout = () => {
    setLogoutDialogOpen(true);
  };

  const cancelLogout = () => {
    setLogoutDialogOpen(false);
  };

  const handleCardClick = (formType) => {
    if (formType === "invoice") {
      setShowInvoiceList(true);
    }
    if (formType === "purchaseorder") {
      setShowOrderList(true);
    }
    if (formType === "clientform") {
      setShowClientsList(true);
    }
    if (formType === "quotation") {
      setShowQuotationList(true);
    }
    if (formType === "profile") {
      handleCloseForm();
      setShowProfile(true);
    }
  };

  const handleCloseForm = () => {
    setShowInvoiceForm(false);
    setShowQuotationForm(false);
    setShowPurchaseOrder(false);
    setShowClientForm(false);
    setShowInvoiceList(false);
    setShowClientsList(false);
    setShowOrderList(false);
    setShowQuotationList(false);
    setShowProfile(false);
    setEmployeeForm(false);
  };

  const CloseOtherForms = () => {
    setShowInvoiceForm(false);
    setShowQuotationForm(false);
    setShowPurchaseOrder(false);
    setShowClientForm(false);
    setShowInvoiceList(false);
    setShowClientsList(false);
    setShowOrderList(false);
    setShowProfile(false);
  };

  const handleAddInvoice = (invoice) => {
    setInvoices([...invoices, invoice]);
  };

  // Sidebar menu items (excluding Accounting)
  const menuItems = [
    { text: "Clients&Ventors", icon: <PeopleOutlineOutlinedIcon /> },
    { text: "Profile", icon: <AccountCircleOutlinedIcon /> },
  ];

  const cardData = [
    {
      title: "Invoices",
      image: invoice,
      buttonText: " Invoice List",
      formType: "invoice",
    },
    {
      title: "Work Order",
      image: quotation,
      buttonText: " Work Order List",
      formType: "quotation",
    },
    {
      title: "Expenses",
      image: expences,
      buttonText: "Purchase Order List",
      formType: "purchaseorder",
    },
    {
      title: "Client Management",
      image: clientlist,
      buttonText: "Clients",
      formType: "clientform",
    },
    {
      title: "Company Profile",
      image: userprofile,
      buttonText: "Company Profile",
      formType: "profile",
    },
  ];

  return (
    <>
      {/* AppBar */}
      <Box sx={{ flexGrow: 1, width: "100%" }}>
        <AppBar
          position="fixed"
          sx={{
            left: 0,
            right: 0,
            backgroundColor: "white",
            boxShadow: 0,
            zIndex: 1400,
          }}
        >
          <Toolbar sx={{ justifyContent: "space-between" }}>
            {/* Logo Section */}
            <Box
              onClick={handleCloseForm}
              sx={{ display: "flex", alignItems: "center" }}
            >
              <img
                src={logo}
                alt="Logo"
                style={{
                  width: 120,
                  height: "auto",
                  objectFit: "contain",
                }}
              />
            </Box>

            {/* Mobile Sidebar Content as a horizontal row */}
            <Box
              sx={{
                display: { xs: "flex", md: "none" },
                alignItems: "center",
                gap: 2,
                flexWrap: "wrap",
                marginLeft: 3,
                p: 2,
              }}
            >
              {/* Accounting Parent Item */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  cursor: "pointer",
                }}
                onClick={() => setAccountingOpen((prev) => !prev)}
              >
                <DescriptionOutlinedIcon sx={{ color: "#13213C" }} />
                <Typography variant="body1" sx={{ color: "#13213C", ml: 0.5 }}>
                  Accounting
                </Typography>
                {accountingOpen ? (
                  <ExpandLess sx={{ color: "#13213C", ml: 0.25 }} />
                ) : (
                  <ExpandMore sx={{ color: "#13213C", ml: 0.25 }} />
                )}
              </Box>

              {/* Other Menu Items */}
              {menuItems.map((item, index) => (
                <Box
                  key={index}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    cursor: "pointer",
                  }}
                  onClick={() => {
                    // Replicating sidebar functionality for navigation
                    setShowInvoiceForm(false);
                    setShowQuotationForm(false);
                    setShowPurchaseOrder(false);
                    setShowClientForm(false);
                    setShowInvoiceList(false);
                    setShowClientsList(false);
                    if (item.text === "Clients&Ventors") {
                      setShowClientsList(true);
                    }
                    if (item.text === "Profile") {
                      handleCloseForm();
                      setShowProfile(true);
                    }
                  }}
                >
                  <Box sx={{ "& svg": { fill: "black" } }}>{item.icon}</Box>
                  <Typography
                    variant="body1"
                    sx={{ color: "#13213C", ml: 0.5 }}
                  >
                    {item.text}
                  </Typography>
                </Box>
              ))}

              {/* Logout Option */}
              <Button
                variant="contained"
                startIcon={<Logout />}
                onClick={confirmLogout}
                sx={{
                  backgroundColor: "#faa31b",
                  "&:hover": { backgroundColor: "#FCD08A" },
                  color: "#13213C",
                  textTransform: "none",
                  fontSize: "0.9rem",
                }}
              >
                Logout
              </Button>
            </Box>
          </Toolbar>

          {/* Accounting Sub-Options Row (appears when Accounting is toggled open) */}
          {accountingOpen && (
            <Toolbar
              variant="dense"
              sx={{
                display: { xs: "flex", md: "none" },
                justifyContent: "center",
                gap: 3,
                borderTop: "1px solid #eee",
                backgroundColor: "white",
              }}
            >
              <Box
                sx={{ cursor: "pointer", color: "#13213C" }}
                onClick={() => {
                  handleCloseForm();
                  setShowInvoiceList(true);
                  setAccountingOpen(false);
                }}
              >
                <Typography variant="body2">Invoices</Typography>
              </Box>
              <Box
                sx={{ cursor: "pointer", color: "#13213C" }}
                onClick={() => {
                  CloseOtherForms();
                  setShowQuotationList(true);
                  setAccountingOpen(false);
                }}
              >
                <Typography variant="body2">Work Orders</Typography>
              </Box>
              <Box
                sx={{ cursor: "pointer", color: "#13213C" }}
                onClick={() => {
                  handleCloseForm();
                  setShowOrderList(true);
                  setAccountingOpen(false);
                }}
              >
                <Typography variant="body2">Expenses</Typography>
              </Box>
            </Toolbar>
          )}
        </AppBar>
      </Box>

      {/* Sidebar (Drawer) overlaying main content */}
      <Drawer
        variant="persistent"
        open={true}
        PaperProps={{
          sx: {
            position: "fixed",
            top: 0,
            left: 0,
            height: "100vh",
            width: open ? 200 : 60,
            transition: "width 0.3s ease-in-out",
            backgroundColor: "white",
            color: "#13213C",
            overflow: "visible", // allow toggle to project outside
            zIndex: 1300,
            borderRight: "none",
            display: { xs: "none", md: "block" },
          },
        }}
      >
        {/* Toggle Button positioned on the right center edge */}
        <IconButton
          onClick={() => setOpen((prev) => !prev)}
          disableRipple
          sx={{
            position: "absolute",
            top: "50%",
            right: -14, // projects further outside the sidebar
            transform: "translateY(-50%)",
            backgroundColor: "#faa31b",
            color: "#13213C",
            border: "none",
            boxShadow: 1,
            zIndex: 1400,
            width: 20,
            height: 20,
            borderRadius: 50,
            "&:focus": { outline: "none", border: "none" },
            "&:active": { outline: "none", border: "none" },
          }}
        >
          {open ? <ChevronLeft /> : <ChevronRight />}
        </IconButton>

        <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
          {/* Logo Section */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "64px", // Fixed height for logo container
              p: 2,
            }}
          >
            {/* <img
        src={logo}
        alt="Logo"
        style={{ width: '80%', objectFit: 'contain' }} // Fixed width relative to container
      /> */}
          </Box>

          {/* Menu List */}
          <List sx={{ marginTop: 3, flexGrow: 1 }}>
            {/* Accounting Parent */}
            <ListItem disablePadding>
              <ListItemButton onClick={handleCloseForm}>
                <ListItemIcon sx={{ color: "#13213C" }}>
                  <GridViewIcon />
                </ListItemIcon>
                <ListItemText
                  primary="Dashboard"
                  sx={{
                    opacity: open ? 1 : 0,
                    transition: "opacity 0.3s ease-in-out",
                  }}
                />
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton
                onClick={() => {
                  // For parent items, just toggle submenu
                  if (!open) {
                    setOpen(true);
                    return;
                  }
                  setAccountingOpen(!accountingOpen);
                }}
              >
                <ListItemIcon sx={{ color: "#13213C" }}>
                  <DescriptionOutlinedIcon />
                </ListItemIcon>
                <ListItemText
                  primary="Accounting"
                  sx={{
                    opacity: open ? 1 : 0,
                    transition: "opacity 0.3s ease-in-out",
                  }}
                />
                {open && (accountingOpen ? <ExpandLess /> : <ExpandMore />)}
              </ListItemButton>
            </ListItem>

            {/* Accounting Sub-options */}
            <Collapse in={open && accountingOpen} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                <ListItem disablePadding sx={{ pl: open ? 4 : 0 }}>
                  <ListItemButton
                    onClick={() => {
                      if (!open) {
                        setOpen(true);
                        return;
                      }
                      handleCloseForm();
                      setShowInvoiceList(true);
                      setOpen(false); // close sidebar after clicking
                    }}
                  >
                    <ListItemText
                      primary="Invoices"
                      sx={{
                        opacity: open ? 1 : 0,
                        transition: "opacity 0.3s ease-in-out",
                      }}
                    />
                  </ListItemButton>
                </ListItem>
                <ListItem disablePadding sx={{ pl: open ? 4 : 0 }}>
                  <ListItemButton
                    onClick={() => {
                      if (!open) {
                        setOpen(true);
                        return;
                      }
                      CloseOtherForms();
                      setShowQuotationList(true);
                      setOpen(false);
                    }}
                  >
                    <ListItemText
                      primary="Work Orders"
                      sx={{
                        opacity: open ? 1 : 0,
                        transition: "opacity 0.3s ease-in-out",
                      }}
                    />
                  </ListItemButton>
                </ListItem>
                <ListItem disablePadding sx={{ pl: open ? 4 : 0 }}>
                  <ListItemButton
                    onClick={() => {
                      if (!open) {
                        setOpen(true);
                        return;
                      }
                      handleCloseForm();
                      setShowOrderList(true);
                      setOpen(false);
                    }}
                  >
                    <ListItemText
                      primary="Expenses"
                      sx={{
                        opacity: open ? 1 : 0,
                        transition: "opacity 0.3s ease-in-out",
                      }}
                    />
                  </ListItemButton>
                </ListItem>
              </List>
            </Collapse>

            {/* Other Menu Items */}
            {menuItems.map((item, index) => (
              <Tooltip
                key={index}
                title={!open ? item.text : ""}
                placement="right"
              >
                <ListItem disablePadding>
                  <ListItemButton
                    onClick={() => {
                      if (!open) {
                        setOpen(true);
                        return;
                      }
                      // Perform navigation actions
                      setShowInvoiceForm(false);
                      setShowQuotationForm(false);
                      setShowPurchaseOrder(false);
                      setShowClientForm(false);
                      setShowInvoiceList(false);
                      setShowClientsList(false);
                      if (item.text === "Clients&Ventors") {
                        setShowClientsList(true);
                      }
                      if (item.text === "Profile") {
                        handleCloseForm();
                        setShowProfile(true);
                      }
                      setOpen(false); // close sidebar after clicking
                    }}
                  >
                    <ListItemIcon sx={{ color: "#13213C" }}>
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText
                      primary={item.text}
                      sx={{
                        opacity: open ? 1 : 0,
                        transition: "opacity 0.3s ease-in-out",
                      }}
                    />
                  </ListItemButton>
                </ListItem>
              </Tooltip>
            ))}

            {/* Logout Button */}
            <Box sx={{ p: 2 }}>
              {open ? (
                <Button
                  variant="contained"
                  fullWidth
                  startIcon={<Logout />}
                  onClick={() => {
                    if (!open) {
                      setOpen(true);
                      return;
                    }
                    confirmLogout();
                    setOpen(false);
                  }}
                  sx={{
                    backgroundColor: "#faa31b",
                    "&:hover": { backgroundColor: "#FCD08A" },
                    color: "#13213C",
                  }}
                >
                  Logout
                </Button>
              ) : (
                <IconButton
                  onClick={() => {
                    if (!open) {
                      setOpen(true);
                      return;
                    }
                    confirmLogout();
                    setOpen(false);
                  }}
                  size="small"
                  sx={{
                    backgroundColor: "#faa31b",
                    "&:hover": { backgroundColor: "#FCD08A" },
                    color: "#13213C",
                    width: 36,
                    height: 36,
                    mx: "auto",
                  }}
                >
                  <Logout fontSize="small" />
                </IconButton>
              )}
            </Box>
          </List>
        </Box>
      </Drawer>

      {/* Main Content  */}
      <Box sx={{ p: "94px 30px 30px 110px" }}>
        <Typography
          variant="h2"
          sx={{
            color: "#13213C",
            fontFamily: "Rajdhani",
            fontWeight: "600",
            textTransform: "uppercase",
          }}
        >
          {showInvoiceForm
            ? "Invoices"
            : showQuotationForm
            ? "Work Order"
            : showPurchaseOrder
            ? "Purchase Order"
            : showClientForm
            ? "Clients"
            : showInvoiceList
            ? "Invoice List"
            : showClientsList
            ? "Clients"
            : showOrderList
            ? "Expenses"
            : showQuotationList
            ? "Work Orders"
            : showProfile
            ? " "
            : "Dashboard"}
        </Typography>

        {/* Cards Section (visible when no forms are active) */}
        {!showInvoiceForm &&
          !showQuotationForm &&
          !showPurchaseOrder &&
          !showClientForm &&
          !showInvoiceList &&
          !showClientsList &&
          !showOrderList &&
          !showQuotationList &&
          !showProfile && (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "repeat(1, 1fr)",
                  sm: "repeat(2, 1fr)",
                  md: "repeat(3, 1fr)",
                },
                gap: 2,
                m: "0 auto",
                maxWidth: "930px",
              }}
            >
              {cardData.map((card, index) => (
                <Card
                  key={index}
                  sx={{
                    maxWidth: 300,
                    backgroundColor: "#f7f3e7",
                    boxShadow: "-moz-initial",
                  }}
                >
                  <CardMedia
                    component="img"
                    height="140"
                    image={card.image}
                    alt={card.title}
                  />
                  <CardContent>
                    <Typography
                      gutterBottom
                      variant="h6"
                      sx={{ color: "#13213C" }}
                    >
                      {card.title}
                    </Typography>
                    <Button
                      variant="contained"
                      startIcon={
                        card.title === "Company Profile" ? (
                          <AccountCircle />
                        ) : (
                          <Add />
                        )
                      }
                      sx={{
                        backgroundColor: "#faa31b",
                        "&:hover": { backgroundColor: "#FCD08A" },
                      }}
                      onClick={() => handleCardClick(card.formType)}
                    >
                      {card.buttonText}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}

        {/* Conditional Forms Rendering */}
        {showInvoiceForm && (
          <InvoiceForm
            onClose={handleCloseForm}
            addInvoice={handleAddInvoice}
            invoices={invoices}
            invoiceId={invoiceId}
          />
        )}
        {!showInvoiceList && showQuotationForm && (
          <QuotationForm onClose={handleCloseForm} quotationId={quotationId} />
        )}
        {!showInvoiceList && showPurchaseOrder && !showQuotationForm && (
          <PurchaseOrderForm onClose={handleCloseForm} orderId={orderId} />
        )}
        {!showInvoiceList && showClientForm && (
          <ClientForm onClose={handleCloseForm} clientId={clientId} />
        )}
        {!showInvoiceForm && !showProfile && showInvoiceList && (
          <InvoiceList
            setId={setInvoiceId}
            setInvoiceForm={setShowInvoiceForm}
            setInvoiceList={setShowInvoiceList}
          />
        )}
        {!showInvoiceList &&
          !showQuotationForm &&
          showClientsList &&
          !showClientForm && (
            <ClientsList
              setForm={setShowClientForm}
              setId={setClientId}
              setList={setShowClientsList}
            />
          )}
        {!showPurchaseOrder &&
          showOrderList &&
          !showClientsList &&
          !showInvoiceList && (
            <OrdersList
              setId={setOrderId}
              setOrderForm={setShowPurchaseOrder}
              setOrderList={setShowOrderList}
            />
          )}
        {!showInvoiceList &&
          !showQuotationForm &&
          showQuotationList &&
          !showClientsList && (
            <QuotationList
              setId={setQuotationId}
              setQuotationForm={setShowQuotationForm}
              setQuotationList={setShowQuotationList}
              onClose={handleCloseForm}
            />
          )}
        {!showQuotationList &&
          !showClientsList &&
          !showOrderList &&
          showProfile &&
          !showClientForm &&
          !employeeForm && (
            <Profile
              setClientForm={setShowClientForm}
              setEmployeeForm={setEmployeeForm}
            />
          )}
        {employeeForm && <AddEmployeeForm />}
      </Box>

      {/* Logout Confirmation Dialog */}
      <Dialog
        open={logoutDialogOpen}
        onClose={cancelLogout}
        aria-labelledby="logout-dialog-title"
      >
        <DialogTitle id="logout-dialog-title">Confirm Logout</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to logout?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={cancelLogout} sx={{ color: "#13213C" }}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              setLogoutDialogOpen(false);
              handleLogout();
            }}
            sx={{ color: "#faa31b" }}
          >
            Logout
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default Dashboard;
