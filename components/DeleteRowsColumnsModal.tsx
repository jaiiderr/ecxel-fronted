import { useState } from "react";

interface Props {
    sheetName: string;
    dataTypes: Record<string, string>;
    uniqueValuesList: Record<string, string[]>;
    numericSummary: Record<string, any>;
    onClose: () => void;
    onApply: (payload: any) => void;
}

export default function DeleteRowsColumnsModal({
    sheetName,
    dataTypes,
    uniqueValuesList,
    numericSummary,
    onClose,
    onApply,
}: Props) {
    const [mode, setMode] = useState<"rows" | "columns">("rows");
    const [columnType, setColumnType] = useState<"numeric" | "categorical">("categorical");

    const numericColumns = Object.keys(dataTypes).filter(
        (c) => dataTypes[c].includes("int") || dataTypes[c].includes("float")
    );
    const categoricalColumns = Object.keys(dataTypes).filter(
        (c) => dataTypes[c] === "object"
    );

    // COLUMNAS
    const [selectedColumns, setSelectedColumns] = useState<string[]>([]);

    // FILAS
    const [column, setColumn] = useState("");
    const [values, setValues] = useState<string[]>([]);
    const [condition, setCondition] = useState(">");
    const [value, setValue] = useState<number>(0);
    const [min, setMin] = useState<number>(0);
    const [max, setMax] = useState<number>(0);

    const confirmAndApply = () => {
        if (!confirm("⚠️ Esta acción es irreversible. ¿Deseas continuar?")) return;

        if (mode === "columns") {
            onApply({
                sheet_name: sheetName,
                action: "columns",
                columns: selectedColumns,
            });
        } else {
            if (columnType === "categorical") {
                onApply({
                    sheet_name: sheetName,
                    action: "rows",
                    column,
                    column_type: "categorical",
                    values,
                });
            } else {
                onApply({
                    sheet_name: sheetName,
                    action: "rows",
                    column,
                    column_type: "numeric",
                    condition,
                    value,
                    min,
                    max,
                });
            }
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white w-[600px] rounded-xl p-6 shadow-xl">

                {/* TÍTULO */}
                <h2 className="text-xl font-semibold mb-6 text-gray-800">
                    Eliminar Filas o Columnas
                </h2>

                {/* MODO */}
                <div className="flex gap-2 mb-6">
                    <button
                        onClick={() => setMode("rows")}
                        className={`px-4 py-2 rounded-lg text-sm transition
            ${mode === "rows"
                                ? "bg-blue-600 text-white font-semibold"
                                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                            }`}
                    >
                        Filas
                    </button>

                    <button
                        onClick={() => setMode("columns")}
                        className={`px-4 py-2 rounded-lg text-sm transition
            ${mode === "columns"
                                ? "bg-blue-600 text-white font-semibold"
                                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                            }`}
                    >
                        Columnas
                    </button>
                </div>

                {/* CONTENIDO */}
                <div className="border rounded-lg p-4 bg-gray-50 max-h-[350px] overflow-y-auto">

                    {/* COLUMNAS */}
                    {mode === "columns" && (
                        <>
                            <p className="font-medium text-gray-700 mb-3">
                                Selecciona columnas
                            </p>

                            {[...numericColumns, ...categoricalColumns].map((c) => (
                                <label
                                    key={c}
                                    className="flex items-center gap-2 py-1 text-sm text-gray-700"
                                >
                                    <input
                                        type="checkbox"
                                        className="w-4 h-4 accent-blue-600"
                                        checked={selectedColumns.includes(c)}
                                        onChange={() =>
                                            setSelectedColumns((prev) =>
                                                prev.includes(c)
                                                    ? prev.filter((x) => x !== c)
                                                    : [...prev, c]
                                            )
                                        }
                                    />
                                    {c}
                                </label>
                            ))}
                        </>
                    )}

                    {/* FILAS */}
                    {mode === "rows" && (
                        <>
                            {/* TIPO */}
                            <div className="flex gap-2 mb-4">
                                <button
                                    onClick={() => setColumnType("categorical")}
                                    className={`px-3 py-1.5 rounded-md text-sm transition
                  ${columnType === "categorical"
                                            ? "bg-blue-500 text-white"
                                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                        }`}
                                >
                                    Categórica
                                </button>

                                <button
                                    onClick={() => setColumnType("numeric")}
                                    className={`px-3 py-1.5 rounded-md text-sm transition
                  ${columnType === "numeric"
                                            ? "bg-blue-500 text-white"
                                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                        }`}
                                >
                                    Numérica
                                </button>
                            </div>

                            {/* CATEGÓRICA */}
                            {columnType === "categorical" && (
                                <>
                                    <select
                                        onChange={(e) => setColumn(e.target.value)}
                                        className="w-full px-3 py-2 mb-3 rounded-md border border-gray-300
                             bg-white text-sm text-gray-700
                             focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="">Columna</option>
                                        {categoricalColumns.map((c) => (
                                            <option key={c}>{c}</option>
                                        ))}
                                    </select>

                                    {column && uniqueValuesList[column]?.map((v) => (
                                        <label
                                            key={v}
                                            className="flex items-center gap-2 py-1 text-sm text-gray-700"
                                        >
                                            <input
                                                type="checkbox"
                                                className="w-4 h-4 accent-blue-600"
                                                onChange={() =>
                                                    setValues((prev) =>
                                                        prev.includes(v)
                                                            ? prev.filter((x) => x !== v)
                                                            : [...prev, v]
                                                    )
                                                }
                                            />
                                            {v}
                                        </label>
                                    ))}
                                </>
                            )}

                            {/* NUMÉRICA */}
                            {columnType === "numeric" && (
                                <>
                                    <select
                                        onChange={(e) => {
                                            setColumn(e.target.value);
                                            const stats = numericSummary[e.target.value];
                                            setMin(stats?.min ?? 0);
                                            setMax(stats?.max ?? 0);
                                        }}
                                        className="w-full px-3 py-2 mb-2 rounded-md border border-gray-300
                             bg-white text-sm text-gray-700
                             focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="">Columna</option>
                                        {numericColumns.map((c) => (
                                            <option key={c}>{c}</option>
                                        ))}
                                    </select>

                                    <p className="text-xs text-gray-500 mb-2">
                                        Mín: {min} | Máx: {max}
                                    </p>

                                    <select
                                        onChange={(e) => setCondition(e.target.value)}
                                        className="w-full px-3 py-2 mb-2 rounded-md border border-gray-300
                             bg-white text-sm text-gray-700
                             focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value=">">Mayor que</option>
                                        <option value="<">Menor que</option>
                                        <option value=">=">Mayor o igual</option>
                                        <option value="<=">Menor o igual</option>
                                        <option value="between">Entre</option>
                                    </select>

                                    {condition === "between" ? (
                                        <div className="flex gap-2">
                                            <input
                                                type="number"
                                                placeholder="Min"
                                                onChange={(e) => setMin(+e.target.value)}
                                                className="w-full px-3 py-2 rounded-md border border-gray-300
                                 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                            <input
                                                type="number"
                                                placeholder="Max"
                                                onChange={(e) => setMax(+e.target.value)}
                                                className="w-full px-3 py-2 rounded-md border border-gray-300
                                 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        </div>
                                    ) : (
                                        <input
                                            type="number"
                                            onChange={(e) => setValue(+e.target.value)}
                                            className="w-full px-3 py-2 rounded-md border border-gray-300
                               text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    )}
                                </>
                            )}
                        </>
                    )}
                </div>

                {/* FOOTER */}
                <div className="flex justify-end gap-4 mt-6">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg text-sm font-medium
                     text-gray-600 hover:text-gray-800
                     hover:bg-gray-100 transition"
                    >
                        Cancelar
                    </button>

                    <button
                        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
                        onClick={confirmAndApply}
                    >
                        Eliminar
                    </button>
                </div>

            </div>
        </div>
    );


}
