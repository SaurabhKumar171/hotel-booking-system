// Utility file handling mapping, distance matrices, and allocations

export const generateInitialRooms = () => {
  const hotel = [];
  // Floors 1 to 9
  for (let floor = 1; floor <= 9; floor++) {
    for (let r = 1; r <= 10; r++) {
      const id = floor * 100 + r;
      hotel.push({
        id,
        floor,
        roomIndex: r - 1,
        isAvailable: true,
        justBooked: false,
      });
    }
  }
  // Floor 10
  for (let r = 1; r <= 7; r++) {
    hotel.push({
      id: 1000 + r,
      floor: 10,
      roomIndex: r - 1,
      isAvailable: true,
      justBooked: false,
    });
  }
  return hotel;
};

export const randomizeOccupancy = () => {
  const initial = generateInitialRooms();
  return initial.map((room) => ({
    ...room,
    // ~45% random occupancy rate
    isAvailable: Math.random() > 0.45,
  }));
};

// Calculate travel time between two rooms
const calculateTravelTime = (roomA, roomB) => {
  const verticalTime = Math.abs(roomA.floor - roomB.floor) * 2;
  const horizontalTime = Math.abs(roomA.roomIndex - roomB.roomIndex);
  return verticalTime + horizontalTime;
};

// Calculate total max spread metric of selected cluster
const getClusterTravelCost = (selectedRooms) => {
  let maxTime = 0;
  for (let i = 0; i < selectedRooms.length; i++) {
    for (let j = i + 1; j < selectedRooms.length; j++) {
      const time = calculateTravelTime(selectedRooms[i], selectedRooms[j]);
      if (time > maxTime) maxTime = time;
    }
  }
  return maxTime;
};

export const allocateRooms = (currentRooms, count) => {
  // Clear past 'justBooked' highlighting flags safely
  let cleanRooms = currentRooms.map((r) => ({ ...r, justBooked: false }));

  let bestSelection = null;
  let minCost = Infinity;

  // PRIORITY 1 & 2: Same Floor Check
  for (let f = 1; f <= 10; f++) {
    const floorAvailableRooms = cleanRooms.filter(
      (r) => r.floor === f && r.isAvailable,
    );
    if (floorAvailableRooms.length >= count) {
      // Find combinations on this single floor to locate the single best tight cluster
      const combinations = getCombinations(floorAvailableRooms, count);
      for (const comb of combinations) {
        const cost = getClusterTravelCost(comb);
        if (cost < minCost) {
          minCost = cost;
          bestSelection = comb;
        }
      }
    }
  }

  // PRIORITY 3 & 4: Cross Floor Global Optimization
  if (!bestSelection) {
    const allAvailable = cleanRooms.filter((r) => r.isAvailable);
    if (allAvailable.length >= count) {
      // Sort items by proximity to base (lift/stairs floor 1)
      allAvailable.sort(
        (a, b) => a.floor + a.roomIndex - (b.floor + b.roomIndex),
      );

      // Slotted window checks for closest global proximity clusters
      for (let i = 0; i <= allAvailable.length - count; i++) {
        const candidateCluster = allAvailable.slice(i, i + count);
        const cost = getClusterTravelCost(candidateCluster);
        if (cost < minCost) {
          minCost = cost;
          bestSelection = candidateCluster;
        }
      }
    }
  }

  if (bestSelection) {
    const bookedIds = bestSelection.map((r) => r.id);
    const updatedRooms = cleanRooms.map((room) => {
      if (bookedIds.includes(room.id)) {
        return { ...room, isAvailable: false, justBooked: true };
      }
      return room;
    });

    return {
      updatedRooms,
      success: true,
      bookedRoomIds: bookedIds,
      travelTime: minCost,
    };
  }

  return {
    updatedRooms: currentRooms,
    success: false,
    bookedRoomIds: [],
    travelTime: 0,
  };
};

// Simple Helper to extract standard mathematical combinations
function getCombinations(array, size) {
  const result = [];
  function fork(t, i) {
    if (t.length === size) {
      result.push(t);
      return;
    }
    if (i === array.length) return;
    fork([...t, array[i]], i + 1);
    fork(t, i + 1);
  }
  fork([], 0);
  return result;
}
