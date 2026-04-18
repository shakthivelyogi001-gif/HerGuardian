import React from 'react';
import { Box, Typography, Card, CardContent, Grid } from '@mui/material';

const SOSHistoryPage = () => {
  const sosEvents = [
    {
      id: 1,
      user: 'Jane Doe',
      timestamp: '2024-01-15 16:45',
      location: '42.3601° N, 71.0589° W',
      status: 'Resolved',
      contacts: 3,
    },
    {
      id: 2,
      user: 'Sarah Smith',
      timestamp: '2024-01-15 15:20',
      location: '40.7128° N, 74.0060° W',
      status: 'Acknowledged',
      contacts: 2,
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" sx={{ mb: 3, fontWeight: 'bold' }}>
        📋 SOS Alert History
      </Typography>

      <Grid container spacing={2}>
        {sosEvents.map((event) => (
          <Grid item xs={12} md={6} key={event.id}>
            <Card>
              <CardContent>
                <Typography variant="h6">{event.user}</Typography>
                <Typography color="textSecondary">{event.location}</Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  🕐 {event.timestamp}
                </Typography>
                <Typography variant="body2">
                  📞 {event.contacts} contacts notified
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    mt: 1,
                    color: event.status === 'Resolved' ? '#00A651' : '#FF9800',
                    fontWeight: 'bold',
                  }}
                >
                  {event.status}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default SOSHistoryPage;
