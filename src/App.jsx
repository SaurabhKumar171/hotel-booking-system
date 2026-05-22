import { useState, useEffect } from "react";
import {
  generateInitialRooms,
  allocateRooms,
  randomizeOccupancy,
} from "./data/utils";
import FloorGrid from "./components/FloorGrid";

function App() {
  const [rooms, setRooms] = useState([]);
  const [bookingCount, setBookingCount] = useState(1);
  const [message, setMessage] = useState("");

  // Initialize hotel rooms
  useEffect(() => {
    setRooms(generateInitialRooms());
  }, []);

  const handleBook = () => {
    const count = parseInt(bookingCount, 10);
    if (isNaN(count) || count < 1 || count > 5) {
      setMessage("⚠️ You can only book between 1 and 5 rooms at a time.");
      return;
    }

    const { updatedRooms, success, bookedRoomIds, travelTime } = allocateRooms(
      rooms,
      count,
    );

    if (success) {
      setRooms(updatedRooms);
      setMessage(
        `✅ Successfully booked rooms: ${bookedRoomIds.join(", ")}. Total cluster travel time metric: ${travelTime} mins.`,
      );
    } else {
      setMessage(
        "❌ Sorry, not enough optimal adjacent rooms available for this request.",
      );
    }
  };

  const handleReset = () => {
    setRooms(generateInitialRooms());
    setMessage("🔄 System reset successfully. All rooms are now vacant.");
  };

  const handleRandomize = () => {
    setRooms(randomizeOccupancy());
    setMessage("🎲 Random occupancy generated across the hotel.");
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-6 font-sans">
      <header className="max-w-6xl mx-auto mb-8 border-b border-gray-800 pb-4 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-blue-400 tracking-tight">
            Unstop Hotel Reservation System
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            SDE-3 Assessment • Proximity-based Allocation Engine
          </p>
        </div>
        <div className="text-right text-xs text-gray-500">
          Left Side: Lift/Stairs (Travel: 2m/floor vertical, 1m/room horizontal)
        </div>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Control Panel */}
        <div className="lg:col-span-1 bg-gray-800 p-6 rounded-xl border border-gray-700 h-fit space-y-6">
          <h2 className="text-xl font-bold text-white mb-4">
            Reservation Desk
          </h2>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Number of Rooms (1-5)
            </label>
            <input
              type="number"
              min="1"
              max="5"
              value={bookingCount}
              onChange={(e) => setBookingCount(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            onClick={handleBook}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 px-4 rounded-lg transition dynamic-shadow"
          >
            Book Rooms
          </button>

          <div className="border-t border-gray-700 my-4 pt-4 space-y-3">
            <button
              onClick={handleRandomize}
              className="w-full bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/50 text-purple-300 font-medium py-2 px-4 rounded-lg transition"
            >
              Random Occupancy
            </button>
            <button
              onClick={handleReset}
              className="w-full bg-gray-700 hover:bg-gray-600 text-gray-300 font-medium py-2 px-4 rounded-lg transition"
            >
              Reset All
            </button>
          </div>

          {message && (
            <div
              className={`p-4 rounded-lg text-sm border ${
                message.includes("✅")
                  ? "bg-green-950/40 border-green-800 text-green-300"
                  : message.includes("⚠️")
                    ? "bg-yellow-950/40 border-yellow-800 text-yellow-300"
                    : "bg-red-950/40 border-red-800 text-red-300"
              }`}
            >
              {message}
            </div>
          )}
        </div>

        {/* Dynamic Matrix Map Visualizer */}
        <div className="lg:col-span-3 bg-gray-800 p-6 rounded-xl border border-gray-700">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-white">
              Hotel Grid Matrix Visualizer
            </h2>
            <div className="flex space-x-4 text-xs">
              <span className="flex items-center">
                <span className="w-3 h-3 bg-emerald-500 rounded mr-1"></span>{" "}
                Vacant
              </span>
              <span className="flex items-center">
                <span className="w-3 h-3 bg-red-500/40 border border-red-500 rounded mr-1"></span>{" "}
                Occupied
              </span>
              <span className="flex items-center">
                <span className="w-3 h-3 bg-blue-500 animate-pulse rounded mr-1"></span>{" "}
                Just Booked
              </span>
            </div>
          </div>

          <FloorGrid rooms={rooms} />
        </div>
      </main>
    </div>
  );
}

export default App;
