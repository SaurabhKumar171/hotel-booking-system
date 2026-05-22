export default function FloorGrid({ rooms }) {
  // Group rooms by floors in reverse order (Floor 10 at top, Floor 1 at bottom)
  const floorRows = [];
  for (let f = 10; f >= 1; f--) {
    const floorRooms = rooms
      .filter((r) => r.floor === f)
      .sort((a, b) => a.roomIndex - b.roomIndex);
    if (floorRooms.length > 0) {
      floorRows.push({ floorNum: f, roomsOnFloor: floorRooms });
    }
  }

  return (
    <div className="space-y-3 bg-gray-950 p-4 rounded-lg border border-gray-800 overflow-x-auto">
      {floorRows.map(({ floorNum, roomsOnFloor }) => (
        <div
          key={floorNum}
          className="flex items-center space-x-4 min-w-[700px]"
        >
          {/* Vertical Lift/Staircase Label Axis Indicator */}
          <div className="w-20 text-xs font-bold text-gray-400 tracking-wider uppercase flex justify-between items-center border-r border-gray-800 pr-2">
            <span>FL {floorNum}</span>
            <span className="text-[10px] text-blue-500">║ Lift</span>
          </div>

          {/* Horizontally rendered rooms ordered left to right */}
          <div className="flex gap-2 flex-1">
            {roomsOnFloor.map((room) => {
              let statusClass =
                "bg-emerald-500 text-white hover:bg-emerald-400";
              if (!room.isAvailable) {
                statusClass = room.justBooked
                  ? "bg-blue-600 border-2 border-blue-400 text-white animate-pulse"
                  : "bg-red-500/20 border border-red-500/40 text-red-400 cursor-not-allowed";
              }

              return (
                <div
                  key={room.id}
                  className={`text-xs font-semibold py-2.5 px-1 flex-1 text-center rounded transition-all duration-200 select-none ${statusClass}`}
                  title={`Room ${room.id} (Floor ${room.floor}, Index ${room.roomIndex})`}
                >
                  {room.id}
                </div>
              );
            })}
            {/* Flex spacer element to retain structural integrity for Floor 10 layout */}
            {roomsOnFloor.length < 10 && (
              <div className="flex-[3] grid grid-cols-3 gap-2 pointer-events-none opacity-10">
                <div className="bg-gray-800 rounded"></div>
                <div className="bg-gray-800 rounded"></div>
                <div className="bg-gray-800 rounded"></div>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
