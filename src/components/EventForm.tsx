"use client";

import { EventDetails } from "@/lib/types";

interface EventFormProps {
  eventDetails: EventDetails;
  onChange: (details: EventDetails) => void;
  isExcel: boolean;
}

export default function EventForm({ eventDetails, onChange, isExcel }: EventFormProps) {
  const update = (field: keyof EventDetails, value: string) => {
    onChange({ ...eventDetails, [field]: value });
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-800">Event Details</h2>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Event Name
        </label>
        <input
          type="text"
          value={eventDetails.eventName}
          onChange={(e) => update("eventName", e.target.value)}
          placeholder="Code Your Career"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Date of Event
        </label>
        <input
          type="date"
          value={eventDetails.eventDate}
          onChange={(e) => update("eventDate", e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            From Time
          </label>
          <input
            type="text"
            value={eventDetails.fromTime}
            onChange={(e) => update("fromTime", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            To Time
          </label>
          <input
            type="text"
            value={eventDetails.toTime}
            onChange={(e) => update("toTime", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Event Coordinator Name
        </label>
        <input
          type="text"
          value={eventDetails.coordinatorName}
          onChange={(e) => update("coordinatorName", e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
        />
      </div>

      {/* For CSV files, show a manual toggle since there are no sheets to select from */}
      {!isExcel && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Document Label
          </label>
          <div className="flex gap-2">
            <button
              onClick={() => update("sheetType", "Participants")}
              className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                eventDetails.sheetType === "Participants"
                  ? "bg-indigo-500 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              Participants
            </button>
            <button
              onClick={() => update("sheetType", "Registrations")}
              className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                eventDetails.sheetType === "Registrations"
                  ? "bg-indigo-500 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              Registrations
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Used in the summary heading and file name
          </p>
        </div>
      )}

      {isExcel && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Document Label
          </label>
          <p className="text-sm text-gray-500 bg-gray-50 px-3 py-2 rounded-lg">
            Using selected sheet: <span className="font-medium text-indigo-600">{eventDetails.sheetType}</span>
          </p>
        </div>
      )}
    </div>
  );
}
