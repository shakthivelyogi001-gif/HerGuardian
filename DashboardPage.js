import React, { useState, useEffect } from 'react';
import { Box, Card, CardContent, Grid, Typography, CircularProgress, Alert } from '@mui/material';
import { dashboardApi } from '../services/apiService';

const DashboardPage = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeSOS: 0,
    resolvedAlerts: 0,
    incidents: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Mock data for demonstration
      setStats({
        totalUsers: 1234,
        activeSOS: 5,
        resolvedAlerts: 847,
        incidents: 92,
      });
    } catch (err) {
      setError('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" sx={{ mb: 3, fontWeight: 'bold' }}>
        Dashboard Overview
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Users
              </Typography>
              <Typography variant="h5">{stats.totalUsers}</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ backgroundColor: '#FFE5E5' }}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Active SOS Alerts
              </Typography>
              <Typography variant="h5" sx={{ color: '#FF4757' }}>
                {stats.activeSOS}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ backgroundColor: '#E8F5E9' }}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Resolved Alerts
              </Typography>
              <Typography variant="h5" sx={{ color: '#00A651' }}>
                {stats.resolvedAlerts}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ backgroundColor: '#FFF3E0' }}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Reported Incidents
              </Typography>
              <Typography variant="h5" sx={{ color: '#FF9800' }}>
                {stats.incidents}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DashboardPage;
