import React from "react";
import {
    Box,
    Typography,
    Button,
    Grid,
    Card,
    CardContent,
    CardActions,
} from "@mui/material";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";

export default function HomePage() {
    const experiments = [
        { id: 1, name: "Experiment A", description: "Description of experiment A" },
        { id: 2, name: "Experiment B", description: "Description of experiment B" },
        { id: 3, name: "Experiment C", description: "Description of experiment C" },
    ];

    const reports = [
        { id: 1, title: "Report 1", date: "2025-11-12" },
        { id: 2, title: "Report 2", date: "2025-11-10" },
    ];

    return (
        <Box sx={{ bgcolor: "#f4f6f8", minHeight: "100vh" }}>
            {/* Header dùng chung */}
            <Header />

            {/* Hero Section */}
            <Box sx={{ textAlign: "center", py: 6, px: 2, bgcolor: "#ede7f6", mt: 8 }}>
                <Typography variant="h3" sx={{ fontWeight: 700, mb: 2 }}>
                    Welcome to the Laboratory Portal
                </Typography>
                <Typography variant="h6" sx={{ mb: 3 }}>
                    Explore experiments, submit reports, and track your progress easily.
                </Typography>
                <Button
                    variant="contained"
                    sx={{
                        px: 4,
                        py: 1.5,
                        fontWeight: 600,
                        background: "linear-gradient(90deg, #6a11cb, #2575fc)",
                        "&:hover": {
                            background: "linear-gradient(90deg, #5b0fc4, #1e6de3)",
                        },
                    }}
                >
                    Get Started
                </Button>
            </Box>

            {/* Main Content */}
            <Box sx={{ p: 4 }}>
                {/* Experiments Section */}
                <Typography
                    variant="h4"
                    sx={{ mb: 3, fontWeight: 700, color: "#673ab7" }}
                >
                    Available Experiments
                </Typography>
                <Grid container spacing={3} sx={{ mb: 6 }}>
                    {experiments.map((exp) => (
                        <Grid item xs={12} sm={6} md={4} key={exp.id}>
                            <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
                                <CardContent>
                                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                        {exp.name}
                                    </Typography>
                                    <Typography variant="body2" sx={{ mt: 1 }}>
                                        {exp.description}
                                    </Typography>
                                </CardContent>
                                <CardActions>
                                    <Button
                                        size="small"
                                        variant="contained"
                                        sx={{
                                            textTransform: "none",
                                            background: "#6a11cb",
                                            "&:hover": { background: "#5b0fc4" },
                                        }}
                                    >
                                        View
                                    </Button>
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        sx={{
                                            textTransform: "none",
                                            borderColor: "#6a11cb",
                                            color: "#6a11cb",
                                        }}
                                    >
                                        Start
                                    </Button>
                                </CardActions>
                            </Card>
                        </Grid>
                    ))}
                </Grid>

                {/* Reports Section */}
                <Typography
                    variant="h4"
                    sx={{ mb: 3, fontWeight: 700, color: "#673ab7" }}
                >
                    Recent Reports
                </Typography>
                <Grid container spacing={2}>
                    {reports.map((r) => (
                        <Grid item xs={12} sm={6} md={4} key={r.id}>
                            <Card sx={{ borderRadius: 3, boxShadow: 1 }}>
                                <CardContent>
                                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                        {r.title}
                                    </Typography>
                                    <Typography variant="body2" sx={{ mt: 1 }}>
                                        Date: {r.date}
                                    </Typography>
                                </CardContent>
                                <CardActions>
                                    <Button
                                        size="small"
                                        variant="contained"
                                        sx={{
                                            textTransform: "none",
                                            background: "#2575fc",
                                            "&:hover": { background: "#1e6de3" },
                                        }}
                                    >
                                        View Report
                                    </Button>
                                </CardActions>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            </Box>

            {/* Footer dùng chung */}
            <Footer />
        </Box>
    );
}
