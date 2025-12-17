import React from "react";

type Props = {
  sheetName: string;
  uniqueValuesList: Record<string, string[]>;
  onClose: () => void;
};

export default function UniqueValuesModal({
  sheetName,
  uniqueValuesList,
  onClose,
}: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="relative w-11/12 md:w-3/4 max-h-[80vh] bg-white rounded-xl shadow-xl flex flex-col">

        {/* HEADER */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-2xl font-bold text-gray-800">
            Valores únicos
            <span className="ml-2 text-sm font-normal text-gray-500">
              — Hoja: {sheetName}
            </span>
          </h2>

          <button
            onClick={onClose}
            aria-label="Cerrar modal"
            className="p-2 rounded-md text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition"
          >
            ✕
          </button>
        </div>

        {/* CONTENT */}
        <div className="px-6 py-4 overflow-y-auto space-y-4">
          {Object.entries(uniqueValuesList).map(([col, values]) => (
            <div
              key={col}
              className="border rounded-lg p-4 shadow-sm hover:shadow-md transition"
            >
              {/* COLUMN HEADER */}
              <h3 className="text-lg font-semibold text-gray-800">
                {col}
                <span className="ml-2 text-sm font-normal text-gray-500">
                  ({values.length})
                </span>
              </h3>

              {/* VALUES */}
              <div className="flex flex-wrap gap-2 mt-3">
                {values.length > 0 ? (
                  values.map((v, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 text-sm bg-blue-50 text-blue-700 rounded-full border border-blue-100"
                    >
                      {String(v)}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-gray-400 italic">
                    Sin datos
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

