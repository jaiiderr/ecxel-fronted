import { useState } from "react";

export default function DownloadModal({
  sheets,
  onClose,
}: {
  sheets: string[];
  onClose: () => void;
}) {
  const [selectedSheets, setSelectedSheets] = useState<string[]>(sheets);
  const [filename, setFilename] = useState("archivo_modificado");

  const toggleSheet = (sheet: string) => {
    setSelectedSheets((prev) =>
      prev.includes(sheet)
        ? prev.filter((s) => s !== sheet)
        : [...prev, sheet]
    );
  };

  const download = async () => {
    const res = await fetch("http://localhost:8000/excel/download", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sheets: selectedSheets,
        filename,
      }),
    });

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}.xlsx`;
    a.click();

    window.URL.revokeObjectURL(url);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl w-[420px] shadow-xl">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Descargar documento
        </h2>

        {/* Nombre archivo */}
        <label className="block mb-1 text-sm font-medium text-gray-800">
          Nombre del archivo
        </label>
        <input
          className="
          w-full mb-4 px-3 py-2
          border border-gray-300 rounded-lg
          text-gray-900 bg-gray-50
          placeholder-gray-400
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
        "
          value={filename}
          onChange={(e) => setFilename(e.target.value)}
          placeholder="ej: reporte_final"
        />

        {/* Hojas */}
        <p className="text-sm font-medium text-gray-800 mb-2">
          Hojas a incluir
        </p>

        <div className="space-y-2 max-h-40 overflow-y-auto">
          {sheets.map((s) => (
            <label
              key={s}
              className="
              flex items-center gap-2
              text-gray-900 text-sm
              cursor-pointer
            "
            >
              <input
                type="checkbox"
                checked={selectedSheets.includes(s)}
                onChange={() => toggleSheet(s)}
                className="
                w-4 h-4
                accent-blue-600
                cursor-pointer
              "
              />
              <span>{s}</span>
            </label>
          ))}
        </div>

        {/* Acciones */}
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="
            px-4 py-2 rounded-lg
            text-gray-700
            hover:bg-gray-100
            focus:outline-none focus:ring-2 focus:ring-gray-300
          "
          >
            Cancelar
          </button>

          <button
            onClick={download}
            className="
            px-4 py-2 rounded-lg
            bg-blue-600 text-white
            hover:bg-blue-700
            focus:outline-none focus:ring-2 focus:ring-blue-400
          "
          >
            Descargar
          </button>
        </div>
      </div>
    </div>
  );

}
