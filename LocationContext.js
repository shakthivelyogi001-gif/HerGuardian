import React, { createContext, useState, useCallback } from 'react';

export const LocationContext = createContext();

export const LocationProvider = ({ children }) => {
  const [currentLocation, setCurrentLocation] = useState(null);
  const [isLocationSharing, setIsLocationSharing] = useState(false);
  const [trustedContactsLocations, setTrustedContactsLocations] = useState({});
  const [locationHistory, setLocationHistory] = useState([]);

  const updateCurrentLocation = useCallback((latitude, longitude, accuracy = null) => {
    setCurrentLocation({
      latitude,
      longitude,
      accuracy,
      timestamp: new Date().toISOString(),
    });
  }, []);

  const addTrustedContactLocation = useCallback((contactId, latitude, longitude) => {
    setTrustedContactsLocations((prev) => ({
      ...prev,
      [contactId]: {
        latitude,
        longitude,
        timestamp: new Date().toISOString(),
      },
    }));
  }, []);

  const startSharing = useCallback(() => {
    setIsLocationSharing(true);
  }, []);

  const stopSharing = useCallback(() => {
    setIsLocationSharing(false);
  }, []);

  return (
    <LocationContext.Provider
      value={{
        currentLocation,
        isLocationSharing,
        trustedContactsLocations,
        locationHistory,
        updateCurrentLocation,
        addTrustedContactLocation,
        startSharing,
        stopSharing,
        setLocationHistory,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};
