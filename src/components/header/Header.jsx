import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import { logOut } from "../../services/authenticationService";

import {
  AppBar,
  Toolbar,
  InputBase,
  MenuItem,
  Menu,
  Box,
  Button,
  alpha,
  styled,
} from "@mui/material";

import { Search as SearchIcon } from "@mui/icons-material";

// Styled components
const Search = styled("div")(({ theme }) => ({
  position: "relative",
  borderRadius: 30,
  backgroundColor: alpha(theme.palette.primary.main, 0.08),
  "&:hover": {
    backgroundColor: alpha(theme.palette.primary.main, 0.15),
  },
  marginLeft: theme.spacing(3),
  width: "100%",
  maxWidth: 350,
  transition: "all 0.3s ease",
}));

const SearchIconWrapper = styled("div")(({ theme }) => ({
  padding: theme.spacing(0, 2),
  height: "100%",
  position: "absolute",
  pointerEvents: "none",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  color: "inherit",
  width: "100%",
  "& .MuiInputBase-input": {
    padding: theme.spacing(1.2, 1, 1.2, 0),
    paddingLeft: `calc(1em + ${theme.spacing(4)})`,
  },
}));

export default function Header() {
  const [anchorEl, setAnchorEl] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isUser, setIsUser] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();

  // Check token
  useEffect(() => {
    const token = sessionStorage.getItem("accessToken");
    if (token) {
      setIsLoggedIn(true);
      try {
        const decoded = jwtDecode(token);
        const scope = decoded.scope || "";

        // ROLE_ADMIN → Admin
        setIsAdmin(scope.includes("ROLE_ADMIN"));

        // Không phải admin → User
        setIsUser(!scope.includes("ROLE_ADMIN"));

      } catch (err) {
        console.error("Invalid token", err);
      }
    } else {
      setIsLoggedIn(false);
    }
  }, []);

  const handleMenuClose = () => setAnchorEl(null);

  const handleAdminPage = () => navigate("/admin");
  const handlePatients = () => navigate("/patients");
  const handleLogin = () => navigate("/login");
  const handleLogout = async () => {
    await logOut();
    navigate("/login");
  };

  const renderMenu = (
    <Menu
      anchorEl={anchorEl}
      open={Boolean(anchorEl)}
      onClose={handleMenuClose}
      PaperProps={{ elevation: 3, sx: { borderRadius: 2, mt: 1 } }}
      transformOrigin={{ horizontal: "right", vertical: "top" }}
      anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
    >
      {isAdmin && <MenuItem onClick={handleAdminPage}>Admin Page</MenuItem>}
      <MenuItem onClick={handleLogout}>Log out</MenuItem>
    </Menu>
  );

  return (
    <AppBar
      position="fixed"
      elevation={3}
      sx={{ backgroundColor: "#fff", color: "#333", borderBottom: "1px solid #eee" }}
    >
      <Toolbar sx={{ px: 3 }}>
        {/* Logo */}
        <Box
          onClick={() => navigate("/")}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.2,
            cursor: "pointer",
            "&:hover": { opacity: 0.8 },
            transition: "opacity 0.2s ease",
          }}
        >
          <Box
            component="img"
            src="/logo/laboratory.png"
            alt="logo"
            sx={{ width: 40, height: 40, borderRadius: 1 }}
          />
          <Box
            sx={{
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: 1,
              color: "primary.main",
            }}
          >
            LABORATORY
          </Box>
        </Box>

        {/* Search */}
        <Search sx={{ mx: 3 }}>
          <SearchIconWrapper>
            <SearchIcon sx={{ color: "primary.main" }} />
          </SearchIconWrapper>
          <StyledInputBase placeholder="Search..." />
        </Search>

        <Box sx={{ flexGrow: 1 }} />

        {/* Navigation buttons */}
        {isLoggedIn ? (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>

              {/* 🔹 USER mới được vào PATIENTS */}
            {isUser && (
              <Button
                variant="text"
                onClick={handlePatients}
                sx={{ textTransform: "none", fontWeight: 500, color: "#000" }}
              >
                Patients
              </Button>
            )}

            {/* 🔹 Chỉ ADMIN mới thấy Admin Page */}
            {isAdmin && (
              <Button
                variant="text"
                onClick={handleAdminPage}
                sx={{ textTransform: "none", fontWeight: 500, color: "#000" }}
              >
                Admin Page
              </Button>
            )}

            {/* 🔹 Logout */}
            <Button
              variant="text"
              onClick={handleLogout}
              sx={{ textTransform: "none", fontWeight: 500, color: "#000" }}
            >
              Logout
            </Button>
          </Box>
        ) : (
          <Button
            variant="outlined"
            sx={{
              textTransform: "none",
              borderRadius: 2,
              fontWeight: 500,
              color: "#1976d2",
              borderColor: "#1976d2",
              px: 2,
              "&:hover": {
                backgroundColor: "rgba(25, 118, 210, 0.08)",
                borderColor: "#115293",
              },
            }}
            onClick={handleLogin}
          >
            Login
          </Button>
        )}

      </Toolbar>

      {renderMenu}
    </AppBar>
  );
}
