import React from 'react';
import { Box, Typography, Card, CardContent, Grid } from '@mui/material';

const IncidentsPage = () => {
  const incidents = [
    {
      id: 1,
      category: 'Harassment',
      location: '42.3601° N, 71.0589° W',
      timestamp: '2024-01-15 14:32',
      status: 'Verified',
    },
    {
      id: 2,
      category: 'Theft',
      location: '40.7128° N, 74.0060° W',
      timestamp: '2024-01-15 13:15',
      status: 'Under Review',
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" sx={{ mb: 3, fontWeight: 'bold' }}>
        🚨 Reported Incidents
      </Typography>

      <Grid container spacing={2}>
        {incidents.map((incident) => (
          <Grid item xs={12} md={6} key={incident.id}>
            <Card>
              <CardContent>
                <Typography variant="h6">{incident.category}</Typography>
                <Typography color="textSecondary">{incident.location}</Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  📅 {incident.timestamp}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    mt: 1,
                    color: incident.status === 'Verified' ? '#00A651' : '#FF9800',
                  }}
                >
                  Status: {incident.status}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default IncidentsPage;
