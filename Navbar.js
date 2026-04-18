import React, { useState } from 'react';
import { AppBar, Toolbar, IconButton, Typography, Button, CircularProgress } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import LogoutIcon from '@mui/icons-material/Logout';
import WarningIcon from '@mui/icons-material/Warning';
import { dashboardApi } from '../services/apiService';

const Navbar = ({ onMenuClick }) => {
  const [isEmergencyLoading, setIsEmergencyLoading] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    window.location.href = '/login';
  };

  const handleEmergencySOS = async () => {
    if (isEmergencyLoading) return;

    setIsEmergencyLoading(true);
    try {
      if (!navigator.geolocation) {
        alert('Geolocation is not supported in this browser.');
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const response = await dashboardApi.triggerEmergencySOS({
              latitude: Number(position.coords.latitude),
              longitude: Number(position.coords.longitude),
              accuracy: Number(position.coords.accuracy || 0),
              address: 'Dashboard emergency trigger',
            });

            alert(
              `Emergency sent. Family notified: ${response.data.familyContactsNotified || 0}, Police notified: ${response.data.policeNotified ? 'Yes' : 'No'}`
            );
          } catch (error) {
            alert(error.response?.data?.error || 'Failed to send emergency SOS');
          } finally {
            setIsEmergencyLoading(false);
          }
        },
        (error) => {
          alert(`Unable to get location: ${error.message}`);
          setIsEmergencyLoading(false);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 2000 }
      );
    } catch (error) {
      alert('Failed to start emergency request');
      setIsEmergencyLoading(false);
    }
  };

  return (
    <AppBar position="static" sx={{ backgroundColor: '#FF4757' }}>
      <Toolbar>
        <IconButton
          edge="start"
          color="inherit"
          aria-label="menu"
          onClick={onMenuClick}
          sx={{ mr: 2 }}
        >
          <MenuIcon />
        </IconButton>
        <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
          🛡️ Women Safety Dashboard
        </Typography>
        <Button
          variant="contained"
          color="error"
          startIcon={isEmergencyLoading ? <CircularProgress size={16} color="inherit" /> : <WarningIcon />}
          onClick={handleEmergencySOS}
          disabled={isEmergencyLoading}
          sx={{
            mr: 1.5,
            bgcolor: '#C62828',
            '&:hover': { bgcolor: '#B71C1C' },
            fontWeight: 700,
          }}
        >
          {isEmergencyLoading ? 'Sending...' : 'Emergency SOS'}
        </Button>
        <IconButton color="inherit" onClick={handleLogout}>
          <LogoutIcon />
        </IconButton>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
