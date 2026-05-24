import { PrismaClient, Role, TruckType, TripStatus, BookingStatus, PaymentStatus } from '@prisma/client';
import { roadDistanceKm } from '../src/utils/distance';

const prisma = new PrismaClient();

const CITIES: Record<string, { state: string; lat: number; lng: number }> = {
  Delhi: { state: 'Delhi', lat: 28.6139, lng: 77.209 },
  Mumbai: { state: 'Maharashtra', lat: 19.076, lng: 72.8777 },
  Bangalore: { state: 'Karnataka', lat: 12.9716, lng: 77.5946 },
  Kolkata: { state: 'West Bengal', lat: 22.5726, lng: 88.3639 },
  Chennai: { state: 'Tamil Nadu', lat: 13.0827, lng: 80.2707 },
  Hyderabad: { state: 'Telangana', lat: 17.385, lng: 78.4867 },
  Pune: { state: 'Maharashtra', lat: 18.5204, lng: 73.8567 },
  Ahmedabad: { state: 'Gujarat', lat: 23.0225, lng: 72.5714 },
  Jaipur: { state: 'Rajasthan', lat: 26.9124, lng: 75.7873 },
  Lucknow: { state: 'Uttar Pradesh', lat: 26.8467, lng: 80.9462 },
  Indore: { state: 'Madhya Pradesh', lat: 22.7196, lng: 75.8577 },
  Nagpur: { state: 'Maharashtra', lat: 21.1458, lng: 79.0882 },
};

function daysFromNow(d: number) {
  return new Date(Date.now() + d * 24 * 60 * 60 * 1000);
}

async function main() {
  console.log('🌱 Seeding TruckConnect database...');

  // Clear in dependency order
  await prisma.notification.deleteMany();
  await prisma.review.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.location.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.trip.deleteMany();
  await prisma.truck.deleteMany();
  await prisma.oTP.deleteMany();
  await prisma.user.deleteMany();

  // --- Admin ---
  const admin = await prisma.user.create({
    data: {
      name: 'Admin',
      phone: '9999999999',
      email: 'admin@truckconnect.in',
      role: Role.ADMIN,
      city: 'Delhi',
      isVerified: true,
    },
  });

  // --- Truck owners ---
  const ownersData = [
    { name: 'Rajesh Kumar', phone: '9000000001', city: 'Delhi' },
    { name: 'Mohammed Imran', phone: '9000000002', city: 'Mumbai' },
    { name: 'Suresh Singh', phone: '9000000003', city: 'Bangalore' },
    { name: 'Pradeep Yadav', phone: '9000000004', city: 'Pune' },
    { name: 'Anil Tiwari', phone: '9000000005', city: 'Kolkata' },
  ];
  const owners = await Promise.all(
    ownersData.map((d) =>
      prisma.user.create({
        data: {
          ...d,
          role: Role.TRUCK_OWNER,
          isVerified: true,
          averageRating: 4 + Math.random(),
          totalRatings: Math.floor(Math.random() * 30) + 5,
        },
      })
    )
  );

  // --- Cargo senders ---
  const sendersData = [
    { name: 'Amit Sharma', phone: '9100000001', city: 'Delhi' },
    { name: 'Priya Patel', phone: '9100000002', city: 'Mumbai' },
    { name: 'Rahul Verma', phone: '9100000003', city: 'Bangalore' },
    { name: 'Sneha Reddy', phone: '9100000004', city: 'Hyderabad' },
    { name: 'Vikram Joshi', phone: '9100000005', city: 'Pune' },
    { name: 'Kavita Iyer', phone: '9100000006', city: 'Chennai' },
    { name: 'Arjun Mehta', phone: '9100000007', city: 'Ahmedabad' },
    { name: 'Deepak Gupta', phone: '9100000008', city: 'Jaipur' },
  ];
  const senders = await Promise.all(
    sendersData.map((d) =>
      prisma.user.create({
        data: {
          ...d,
          role: Role.CARGO_SENDER,
          isVerified: true,
          averageRating: 4 + Math.random() * 0.8,
          totalRatings: Math.floor(Math.random() * 15) + 2,
        },
      })
    )
  );

  // --- Trucks ---
  const trucksData = [
    { ownerId: owners[0].id, truckNumber: 'DL01AB1234', truckType: TruckType.FULL_TRUCK, capacityTons: 12, bodyType: 'Closed Container' },
    { ownerId: owners[0].id, truckNumber: 'DL05CD5678', truckType: TruckType.MINI_TRUCK, capacityTons: 7, bodyType: 'Open Body' },
    { ownerId: owners[1].id, truckNumber: 'MH02EF9012', truckType: TruckType.MINI_TRUCK, capacityTons: 8, bodyType: 'Closed Container' },
    { ownerId: owners[1].id, truckNumber: 'MH04GH3456', truckType: TruckType.CHHOTA_HAATHI, capacityTons: 3, bodyType: 'Open Body' },
    { ownerId: owners[2].id, truckNumber: 'KA03IJ7890', truckType: TruckType.PICKUP, capacityTons: 1.5, bodyType: 'Pickup' },
    { ownerId: owners[2].id, truckNumber: 'KA05KL2345', truckType: TruckType.FULL_TRUCK, capacityTons: 14, bodyType: 'Flatbed' },
    { ownerId: owners[3].id, truckNumber: 'MH12MN6789', truckType: TruckType.CHHOTA_HAATHI, capacityTons: 4, bodyType: 'Closed Container' },
    { ownerId: owners[4].id, truckNumber: 'WB07OP4567', truckType: TruckType.MINI_TRUCK, capacityTons: 6, bodyType: 'Open Body' },
  ];
  const trucks = await Promise.all(
    trucksData.map((t) => prisma.truck.create({ data: { ...t, isVerified: true } }))
  );

  // --- Active Trips ---
  const tripDefs = [
    { from: 'Delhi', to: 'Mumbai', truck: trucks[0], avail: 8, price: 850, days: 1 },
    { from: 'Mumbai', to: 'Bangalore', truck: trucks[2], avail: 3, price: 1200, days: 3 },
    { from: 'Delhi', to: 'Kolkata', truck: trucks[1], avail: 5, price: 750, days: 2 },
    { from: 'Bangalore', to: 'Chennai', truck: trucks[4], avail: 1, price: 1500, days: 1 },
    { from: 'Mumbai', to: 'Pune', truck: trucks[3], avail: 2, price: 600, days: 0 },
    { from: 'Jaipur', to: 'Delhi', truck: trucks[6], avail: 4, price: 500, days: 1 },
  ];
  const activeTrips: any[] = [];
  for (const t of tripDefs) {
    const from = CITIES[t.from];
    const to = CITIES[t.to];
    const distance = roadDistanceKm(from.lat, from.lng, to.lat, to.lng);
    const departure = daysFromNow(t.days);
    const arrival = new Date(departure.getTime() + (distance / 60) * 60 * 60 * 1000);
    const trip = await prisma.trip.create({
      data: {
        truckId: t.truck.id,
        ownerId: t.truck.ownerId,
        fromCity: t.from,
        fromState: from.state,
        fromLat: from.lat,
        fromLng: from.lng,
        toCity: t.to,
        toState: to.state,
        toLat: to.lat,
        toLng: to.lng,
        distanceKm: distance,
        departureDate: departure,
        estimatedArrival: arrival,
        availableCapacity: t.avail,
        totalCapacity: t.truck.capacityTons,
        pricePerTon: t.price,
        status: TripStatus.AVAILABLE,
      },
    });
    activeTrips.push(trip);
  }

  // --- Completed trips with reviews ---
  for (let i = 0; i < 10; i++) {
    const cityNames = Object.keys(CITIES);
    const fromName = cityNames[Math.floor(Math.random() * cityNames.length)];
    let toName = fromName;
    while (toName === fromName) toName = cityNames[Math.floor(Math.random() * cityNames.length)];
    const from = CITIES[fromName];
    const to = CITIES[toName];
    const distance = roadDistanceKm(from.lat, from.lng, to.lat, to.lng);
    const truck = trucks[Math.floor(Math.random() * trucks.length)];
    const departure = daysFromNow(-(7 + i));
    const arrival = new Date(departure.getTime() + (distance / 60) * 60 * 60 * 1000);
    const sender = senders[Math.floor(Math.random() * senders.length)];
    const weight = Math.min(truck.capacityTons - 0.5, 1 + Math.random() * 5);
    const price = 500 + Math.random() * 1000;

    const trip = await prisma.trip.create({
      data: {
        truckId: truck.id,
        ownerId: truck.ownerId,
        fromCity: fromName,
        fromState: from.state,
        fromLat: from.lat,
        fromLng: from.lng,
        toCity: toName,
        toState: to.state,
        toLat: to.lat,
        toLng: to.lng,
        distanceKm: distance,
        departureDate: departure,
        estimatedArrival: arrival,
        availableCapacity: 0,
        totalCapacity: truck.capacityTons,
        pricePerTon: price,
        status: TripStatus.COMPLETED,
      },
    });

    const booking = await prisma.booking.create({
      data: {
        tripId: trip.id,
        senderId: sender.id,
        pickupCity: fromName,
        dropCity: toName,
        cargoWeight: weight,
        cargoType: 'General Goods',
        agreedPrice: Math.round(weight * price),
        advanceAmount: Math.round(weight * price * 0.25),
        status: BookingStatus.DELIVERED,
        paymentStatus: PaymentStatus.FULLY_PAID,
      },
    });

    await prisma.review.create({
      data: {
        bookingId: booking.id,
        reviewerId: sender.id,
        revieweeId: truck.ownerId,
        rating: 4 + Math.floor(Math.random() * 2),
        comment: ['Smooth delivery, on time!', 'Great driver, very professional.', 'Reasonable pricing and friendly.'][i % 3],
      },
    });
  }

  // --- Active bookings on first trip ---
  const sender = senders[0];
  const t1 = activeTrips[0];
  await prisma.booking.create({
    data: {
      tripId: t1.id,
      senderId: sender.id,
      pickupCity: t1.fromCity,
      dropCity: t1.toCity,
      cargoWeight: 2,
      cargoType: 'Electronics',
      cargoDescription: 'Industrial machine parts — handle carefully',
      agreedPrice: t1.pricePerTon * 2,
      advanceAmount: Math.round(t1.pricePerTon * 2 * 0.25),
      status: BookingStatus.PENDING,
    },
  });

  await prisma.booking.create({
    data: {
      tripId: activeTrips[1].id,
      senderId: senders[1].id,
      pickupCity: activeTrips[1].fromCity,
      dropCity: activeTrips[1].toCity,
      cargoWeight: 1.5,
      cargoType: 'Furniture',
      agreedPrice: activeTrips[1].pricePerTon * 1.5,
      advanceAmount: Math.round(activeTrips[1].pricePerTon * 1.5 * 0.25),
      status: BookingStatus.CONFIRMED,
    },
  });

  await prisma.booking.create({
    data: {
      tripId: activeTrips[2].id,
      senderId: senders[2].id,
      pickupCity: activeTrips[2].fromCity,
      dropCity: activeTrips[2].toCity,
      cargoWeight: 3,
      cargoType: 'Textile',
      agreedPrice: activeTrips[2].pricePerTon * 3,
      advanceAmount: Math.round(activeTrips[2].pricePerTon * 3 * 0.25),
      status: BookingStatus.ADVANCE_PAID,
      paymentStatus: PaymentStatus.ADVANCE_PAID,
    },
  });

  // --- Notifications ---
  await prisma.notification.create({
    data: {
      userId: owners[0].id,
      title: 'New Booking Request',
      titleHindi: 'नई बुकिंग रिक्वेस्ट',
      message: `${senders[0].name} wants to book 2 tons on your Delhi → Mumbai trip`,
      messageHindi: `${senders[0].name} ने 2 टन माल बुक करना चाहा है आपकी Delhi → Mumbai यात्रा पर`,
      type: 'booking_request',
    },
  });

  await prisma.notification.create({
    data: {
      userId: senders[0].id,
      title: 'Welcome to TruckConnect!',
      titleHindi: 'TruckConnect में आपका स्वागत है!',
      message: 'Start searching for trucks on your route.',
      messageHindi: 'अपने रूट पर ट्रक खोजना शुरू करें।',
      type: 'welcome',
    },
  });

  console.log(`✅ Seed complete!`);
  console.log(`   Admin:        9999999999 (OTP: 123456)`);
  console.log(`   Truck Owner:  9000000001 (Rajesh Kumar, Delhi)`);
  console.log(`   Cargo Sender: 9100000001 (Amit Sharma, Delhi)`);
  console.log(`   Total: ${owners.length} owners, ${senders.length} senders, ${trucks.length} trucks, ${activeTrips.length} active trips`);
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
