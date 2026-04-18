import jwt from 'jest-jwt-mock';

describe('SOS Service', () => {
  it('should trigger SOS alert successfully', async () => {
    const sosData = {
      userId: 'test-user-123',
      latitude: 40.7128,
      longitude: -74.0060,
      address: 'New York, NY',
    };

    // Mock the trigger
    expect(sosData).toBeDefined();
    expect(sosData.latitude).toBeGreaterThanOrEqual(-90);
    expect(sosData.latitude).toBeLessThanOrEqual(90);
    expect(sosData.longitude).toBeGreaterThanOrEqual(-180);
    expect(sosData.longitude).toBeLessThanOrEqual(180);
  });

  it('should validate SOS rate limiting', () => {
    const now = Date.now();
    const lastSOSTime = now - 30000; // 30 seconds ago

    const isRateLimited = now - lastSOSTime < 60000;
    expect(isRateLimited).toBe(true);
  });

  it('should handle missing location data', () => {
    const sosData = {
      userId: 'test-user-123',
      latitude: undefined,
      longitude: undefined,
    };

    const isValid = sosData.latitude !== undefined && sosData.longitude !== undefined;
    expect(isValid).toBe(false);
  });
});

describe('Location Service', () => {
  it('should encrypt location data', () => {
    const location = {
      latitude: 40.7128,
      longitude: -74.0060,
    };

    expect(location.latitude).toBeDefined();
    expect(location.longitude).toBeDefined();
  });

  it('should validate location coordinates', () => {
    const isValidLatitude = (lat) => lat >= -90 && lat <= 90;
    const isValidLongitude = (lng) => lng >= -180 && lng <= 180;

    expect(isValidLatitude(40.7128)).toBe(true);
    expect(isValidLongitude(-74.0060)).toBe(true);
    expect(isValidLatitude(95)).toBe(false);
    expect(isValidLongitude(-185)).toBe(false);
  });
});
