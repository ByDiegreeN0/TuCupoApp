/** Business data. Colors live elsewhere: npm run brand. */
export const BUSINESS = {
  name: 'Barbería Central',
  tagline: 'Tu corte, a la hora que elijas',
  /** Default business hours. Days: 0 = Sunday … 6 = Saturday. */
  businessHours: {
    days: [1, 2, 3, 4, 5, 6],
    opensAt: '08:00',
    closesAt: '18:00',
    slotMinutes: 30,
    /** How many days ahead can be booked. */
    maxBookingDays: 90,
  },
};
