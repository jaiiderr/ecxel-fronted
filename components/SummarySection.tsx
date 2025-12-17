import React, { useState } from "react";
import UniqueValuesModal from "./UniqueValuesModal";
import ColumnOperationModal from "./ColumnOperationModal";
import DeleteRowsColumnsModal from "./DeleteRowsColumnsModal";
import CleanDataModal from "./CleanDataModal";
import DownloadModal from "./DownloadModal";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

type CleanPayload = {
  sheet_name: string;
  remove_duplicates: boolean;
  categorical: {
    [column: string]: {
      fill_empty_with_mode?: boolean;
      replace_values?: string[];
    };
  };
  numeric: {
    [column: string]: {
      strategy: "mean" | "median";
    };
  };
};


interface SheetInfo {
  name: string;
  rows: number;
  columns: number;
  filledCells: number;
  emptyCells: number;
  emptyPercentageByColumn: Record<string, number>;
  columnsWithEmpty: Record<string, number>;
  dataTypes: Record<string, string>;
  uniqueValues: Record<string, number>;
  duplicatedRows: number;
  numericSummary: Record<string, any>;
  maxTextLength: Record<string, number>;
  preview: Record<string, any>[];
  uniqueValuesList: Record<string, string[]>;

}

interface Props {
  fileName: string;
  fileSize: string;
  sheets: SheetInfo[];
  onSheetUpdate: (sheet: SheetInfo) => void;  // <-- AGREGA ESTA LÍNEA
}


export default function SummarySection({ fileName, fileSize, sheets, onSheetUpdate }: Props) {
  const [activeTab, setActiveTab] = useState("General");
  const [showDownload, setShowDownload] = useState(false);



  const totalFilled = sheets.reduce((a, s) => a + s.filledCells, 0);
  const totalEmpty = sheets.reduce((a, s) => a + s.emptyCells, 0);
  const totalCells = sheets.reduce((a, s) => a + s.rows * s.columns, 0);

  const tabs = ["General", ...sheets.map((s) => s.name)];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-2">

      {/* TABS */}
      <div className="flex flex-wrap gap-3 mb-6">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`
              px-5 py-3 rounded-lg border text-sm font-medium transition
              ${activeTab === tab
                ? "bg-blue-600 text-white shadow-md border-blue-700"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200 border-gray-300"
              }
            `}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* TAB CONTENT */}
      {activeTab === "General" ? (
        <GeneralTab
          fileName={fileName}
          fileSize={fileSize}
          sheets={sheets}
          totalFilled={totalFilled}
          totalEmpty={totalEmpty}
          totalCells={totalCells}
        />
      ) : (
        <SheetTab
          sheet={sheets.find((s) => s.name === activeTab)!}
          onSheetUpdate={onSheetUpdate}
          onDownload={() => setShowDownload(true)}
        />


      )}

      {showDownload && (
        <DownloadModal
          sheets={sheets.map((s) => s.name)}
          onClose={() => setShowDownload(false)}
        />
      )}


    </div>

  );

}

/* ------------------------------------------------------------------ */
/* --------------------------- TAB GENERAL --------------------------- */
/* ------------------------------------------------------------------ */

function GeneralTab({
  fileName,
  fileSize,
  sheets,
  totalFilled,
  totalEmpty,
  totalCells,
}: {
  fileName: string;
  fileSize: string;
  sheets: SheetInfo[];
  totalFilled: number;
  totalEmpty: number;
  totalCells: number;
}) {
  const pieData = [
    { name: "Celdas Llenas", value: totalFilled },
    { name: "Celdas Vacías", value: totalEmpty },
  ];
  const COLORS = ["#60A5FA", "#FCA5A5"]; // azul pastel / rojo pastel

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

      {/* IZQUIERDA - CARDS (60%) */}
      <div className="lg:col-span-3 grid grid-cols-2 gap-4">
        <Card label="Archivo" value={fileName} color="green" />
        <Card label="Tamaño" value={fileSize} color="blue" />
        <Card label="Hojas" value={sheets.length} color="purple" />
        <Card label="Total de Celdas" value={totalCells} color="orange" />
        <Card label="Celdas con Datos" value={totalFilled} color="teal" />
        <Card label="Celdas Vacías" value={totalEmpty} color="red" />
      </div>

      {/* DERECHA - GRÁFICA (40%) */}
      <div className="lg:col-span-2 bg-white border border-gray-200 rounded-lg p-4 shadow-sm flex flex-col justify-center">
        <h3 className="font-semibold text-gray-900 mb-2 text-center">
          Celdas Llenas vs Vacías
        </h3>

        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={pieData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={80}
              label
            >
              {pieData.map((entry, index) => (
                <Cell
                  key={index}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

    </div>
  );


}

/* ------------------------------------------------------------------ */
/* ---------------------------- TAB HOJA ---------------------------- */
/* ------------------------------------------------------------------ */

function SheetTab({
  sheet,
  onSheetUpdate,
  onDownload,
}: {
  sheet: SheetInfo;
  onSheetUpdate: (sheet: SheetInfo) => void;
  onDownload: () => void;
}) {
  const totalCells = sheet.rows * sheet.columns;
  const [showUniqueValues, setShowUniqueValues] = useState(false);
  const [showOperation, setShowOperation] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showClean, setShowClean] = useState(false);





  // Pie data: Celdas llenas vs vacías
  const pieData = [
    { name: "Celdas Llenas", value: sheet.filledCells },
    { name: "Celdas Vacías", value: sheet.emptyCells },
  ];
  const pieColors = ["#60A5FA", "#FCA5A5"];

  // Bar data: número de celdas vacías por columna
  const barData = Object.entries(sheet.columnsWithEmpty).map(
    ([col, val]) => ({ column: col, vacias: val })
  );

  return (
    <div className="flex gap-6 relative">

      {/* CONTENIDO PRINCIPAL */}
      <div className="flex-1">
        {/* TARJETAS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card label="Nombre de la Hoja" value={sheet.name} color="blue" />
          <Card label="Filas" value={sheet.rows} color="green" />
          <Card label="Columnas" value={sheet.columns} color="purple" />
          <Card label="Total Celdas" value={totalCells} color="orange" />
        </div>

        {/* GRAFICOS */}
        <div className="flex w-full gap-12 mt-4">

          {/* GRAFICO BARRAS */}
          <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm w-[48%] h-[80%]">
            <h3 className="font-semibold text-gray-900 mb-2 text-center">
              Celdas Vacías por Columna
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData}>
                <XAxis dataKey="column" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="vacias" fill="#60A5FA" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* GRAFICO PIE */}
          <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm w-[48%] h-[80%]">
            <h3 className="font-semibold text-gray-900 mb-2 text-center">
              Celdas Llenas vs Vacías
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {pieData.map((entry, index) => (
                    <Cell
                      key={index}
                      fill={pieColors[index % pieColors.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* BARRA LATERAL DE BOTONES */}
      <div className="flex flex-col gap-4 items-center">


        {/* 1. Valores Únicos */}
        <button
          className="p-3 rounded-full bg-gray-100 hover:bg-green-100 border border-gray-300 hover:border-green-400 transition"
          title="Valores Únicos"
          onClick={() => setShowUniqueValues(true)}
        >
          <svg xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6 text-green-600" fill="none"
            viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M3 7h18M3 12h10m-10 5h18" />
          </svg>
        </button>

        {/* 2. Limpiar Datos */}
        <button
          className="p-3 rounded-full bg-gray-100 hover:bg-blue-100 border border-gray-300 hover:border-blue-400 transition"
          title="Limpiar Datos"
          onClick={() => setShowClean(true)}

        >
          <svg xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6 text-blue-600" fill="none"
            viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M9 13h6m-6 4h6m2 5H7a2 2 0 01-2-2V7h14v13a2 2 0 01-2 2zM9 7V4h6v3" />
          </svg>
        </button>

        {/* 3. Operación Entre Columnas */}
        <button
          className="p-3 rounded-full bg-gray-100 hover:bg-purple-100 border border-gray-300 hover:border-purple-400 transition"
          title="Operación Entre Columnas"
          onClick={() => setShowOperation(true)}
        >
          <svg xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6 text-purple-600" fill="none"
            viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M4 12h16M12 4v16" />
          </svg>
        </button>

        {/* 4. Eliminar Filas o Columnas */}
        <button
          className="p-3 rounded-full bg-gray-100 hover:bg-red-100 border border-gray-300 hover:border-red-400 transition"
          title="Eliminar Filas o Columnas"
          onClick={() => setShowDelete(true)}

        >
          <svg xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6 text-red-600" fill="none"
            viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* 5. Descargar Documento */}
        <button
          className="p-3 rounded-full bg-gray-100 hover:bg-yellow-100 border border-gray-300 hover:border-yellow-400 transition"
          title="Descargar Documento"
          onClick={onDownload}
        >
          <svg xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6 text-yellow-600" fill="none"
            viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M12 3v12m0 0l-4-4m4 4l4-4m-4 4v6" />
          </svg>
        </button>
      </div>


      {showUniqueValues && (
        <UniqueValuesModal
          sheetName={sheet.name}
          uniqueValuesList={sheet.uniqueValuesList}
          onClose={() => setShowUniqueValues(false)}
        />
      )}

      {showOperation && (
        <ColumnOperationModal
          sheetName={sheet.name}
          columns={Object.keys(sheet.dataTypes)}
          dataTypes={sheet.dataTypes}
          onClose={() => setShowOperation(false)}
          onApply={async (payload) => {
            const res = await fetch("http://localhost:8000/excel/operate-column", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });

            if (!res.ok) {
              const text = await res.text();
              throw new Error(text);
            }

            const data = await res.json();

            onSheetUpdate(data.sheet);

            if (data.errors > 0) {
              alert(`⚠ ${data.errors} valores inválidos convertidos a null`);
            }
          }}

        />
      )}

      {showDelete && (
        <DeleteRowsColumnsModal
          sheetName={sheet.name}
          dataTypes={sheet.dataTypes}
          uniqueValuesList={sheet.uniqueValuesList}
          numericSummary={sheet.numericSummary}
          onClose={() => setShowDelete(false)}
          onApply={async (payload) => {
            const res = await fetch("http://localhost:8000/excel/delete", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });

            const data = await res.json();
            onSheetUpdate(data.sheet);
            alert(`🗑️ Eliminados: ${data.deleted}`);
            setShowDelete(false);
          }}
        />
      )}

      {showClean && (
        <CleanDataModal
          sheet={sheet}
          onClose={() => setShowClean(false)}
          onApply={async (payload: CleanPayload) => {
            const res = await fetch("http://localhost:8000/excel/clean", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });

            const data = await res.json();
            onSheetUpdate(data.sheet);
            setShowClean(false);
          }}
        />
      )}







    </div>
  );
}





/* ------------------------------------------------------------------ */
/* ---------------------------- COMPONENTES ------------------------- */
/* ------------------------------------------------------------------ */

function Card({
  label,
  value,
  color,
}: {
  label: string;
  value: string | number;
  color: string;
}) {
  const styles: any = {
    green: "bg-green-50 border-green-300 text-green-900",
    blue: "bg-blue-50 border-blue-300 text-blue-900",
    purple: "bg-purple-50 border-purple-300 text-purple-900",
    orange: "bg-orange-50 border-orange-300 text-orange-900",
    red: "bg-red-50 border-red-300 text-red-900",
    teal: "bg-teal-50 border-teal-300 text-teal-900",
    yellow: "bg-yellow-50 border-yellow-300 text-yellow-900",
  };

  return (
    <div className={`p-4 rounded-lg border ${styles[color]}`}>
      <p className="text-sm font-medium">{label}</p>
      <p className="text-xl font-semibold">{value}</p>
    </div>
  );
}
