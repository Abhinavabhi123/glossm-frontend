import "./App.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import theme from "./theme";
import { ThemeProvider } from "@mui/material";
import Dashboard from "./Pages/Dashboard";
import SingleInvoiceDetails from "./components/SingleInvoice";
import SinglePurchaseOrderDetails from "./components/SinglePurchaseOrder";
import ClientDetails from "./components/singleClient";
import QuotationDetails from "./components/SingleQuotation";
import Login from "./components/Login";
function App() {
  return (
    <ThemeProvider theme={theme}>
      <Router>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/singleInvoice/:id" element={<SingleInvoiceDetails />} />
          <Route
            path="/singlePurchase/:id"
            element={<SinglePurchaseOrderDetails />}
          />
          <Route path="/singleClient/:id" element={<ClientDetails />} />
          <Route path="/singleQuotation/:id" element={<QuotationDetails />} />
          <Route path="/login" element={<Login />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
