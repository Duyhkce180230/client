// src/components/Footer.jsx
import React from "react";
import { Box, Typography, Link } from "@mui/material";

export default function Footer() {
    return (
        <Box
            sx={{
                bgcolor: "#673ab7",
                color: "#fff",
                py: 3,
                textAlign: "center",
                mt: 6,
                boxShadow: "0 -2px 10px rgba(0,0,0,0.1)",
            }}
        >
            <Typography variant="body1" sx={{ fontWeight: 600 }}>
                © 2025 Laboratory Portal
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5 }}>
                Designed by <Link href="#" sx={{ color: "#ffeb3b", textDecoration: "none" }}>HKDuy</Link> ✨
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5 }}>
                Contact: <Link href="mailto:lab@example.com" sx={{ color: "#fff" }}>lab@example.com</Link> | +84 123 456 789
            </Typography>
        </Box>
    );
}
