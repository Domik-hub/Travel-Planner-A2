function calculateTrip(trip) {
  const fuelLitres = trip.distance * trip.consumption / 100;
  const fuelCost = fuelLitres * trip.fuelPrice;
  const totalCost = fuelCost + trip.tolls;
  const costPerPassenger = totalCost / trip.passengers;
  const roundTripCost = totalCost * 2;

  let category = 'Toll-free';
  if (trip.tolls > 0) {
    category = 'With tolls';
  }

  return {
    fuelLitres,
    totalCost,
    costPerPassenger,
    roundTripCost,
    category
  };
}

module.exports = { calculateTrip };
