import React from 'react';
import { Box, List, ListItem, ListItemIcon, ListItemText, Divider } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import DashboardIcon from '@mui/icons-material/Dashboard';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import HistoryIcon from '@mui/icons-material/History';

const Sidebar = ({ isOpen }) => {
  const navigate = useNavigate();

  const menuItems = [
    { label: 'Dashboard', icon: <DashboardIcon />, path: '/' },
    { label: 'Live Map', icon: <LocationOnIcon />, path: '/location-map' },
    { label: 'Incidents', icon: <WarningAmberIcon />, path: '/incidents' },
    { label: 'SOS History', icon: <HistoryIcon />, path: '/sos-history' },
  ];

  return (
    <Box
      sx={{
        width: isOpen ? 250 : 0,
        overflow: 'hidden',
        backgroundColor: '#f5f5f5',
        borderRight: '1px solid #e0e0e0',
        transition: 'width 0.3s ease',
      }}
    >
      <List>
        {menuItems.map((item, index) => (
          <ListItem
            button
            key={index}
            onClick={() => navigate(item.path)}
            sx={{
              '&:hover': {
                backgroundColor: '#eeeeee',
              },
            }}
          >
            <ListItemIcon sx={{ color: '#FF4757' }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItem>
        ))}
      </List>
    </Box>
  );
};

export default Sidebar;
