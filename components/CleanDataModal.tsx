import { useEffect, useState } from "react";

type NumericStrategy = "mean" | "median";

export default function CleanDataModal({
    sheet,
    onClose,
    onApply,
}: {
    sheet: any;
    onClose: () => void;
    onApply: (payload: any) => void;
}) {
    /* =========================
       STATE
    ========================= */

    const [removeDuplicates, setRemoveDuplicates] = useState(true);

    const [categorical, setCategorical] = useState<any>({});

    const [numericConfig, setNumericConfig] = useState<{
        [column: string]: NumericStrategy;
    }>(() => {
        const initial: any = {};

        Object.entries(sheet.numericSummary || {}).forEach(([col, stats]: any) => {
            if (!stats) return;

            const iqr = stats.q3 - stats.q1;
            const hasOutliers =
                stats.min < stats.q1 - 1.5 * iqr ||
                stats.max > stats.q3 + 1.5 * iqr;

            initial[col] = hasOutliers ? "median" : "mean";
        });

        return initial;
    });


    /* =========================
       COLUMN TYPES
    ========================= */

    const categoricalColumns = Object.entries(sheet.dataTypes)
        .filter(([, t]: any) => t === "object")
        .map(([c]) => c);

    const numericColumns = Object.entries(sheet.dataTypes)
        .filter(([, t]: any) => t.includes("int") || t.includes("float"))
        .map(([c]) => c);

    const numericSummary = sheet.numericSummary || {};




    /* =========================
       APPLY
    ========================= */

    const apply = () => {
        if (!confirm("⚠️ Esta acción modificará los datos. ¿Continuar?")) return;

        const numericPayload = Object.fromEntries(
            Object.entries(numericConfig).map(([col, strategy]) => [
                col,
                { strategy },
            ])
        );

        onApply({
            sheet_name: sheet.name,
            remove_duplicates: removeDuplicates,
            categorical,
            numeric: numericPayload,
        });
    };

    /* =========================
       RENDER
    ========================= */

    return (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white w-[720px] rounded-2xl p-6 shadow-xl overflow-y-auto max-h-[90vh]">

                {/* HEADER */}
                <h2 className="text-xl font-semibold text-gray-800 mb-6 pb-3">
                    Limpiar Datos
                </h2>

                {/* DUPLICADOS */}
                <div className="mb-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <label className="flex items-center gap-3 text-sm font-medium text-black">
                        <input
                            type="checkbox"
                            checked={removeDuplicates}
                            onChange={(e) => setRemoveDuplicates(e.target.checked)}
                            className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                        />
                        Eliminar filas duplicadas
                        <span className="text-xs text-gray-500">
                            ({sheet.duplicatedRows})
                        </span>
                    </label>
                </div>

                {/* CATEGORICAS */}
                <h3 className="text-sm font-semibold text-gray-800 mb-3">
                    Columnas categóricas
                </h3>

                {categoricalColumns.map((col) => (
                    <div
                        key={col}
                        className="border border-gray-200 rounded-lg p-4 mb-4 bg-white"
                    >
                        <div className="mb-2">
                            <p className="font-medium text-black">{col}</p>
                            <p className="text-xs text-gray-500">
                                Moda sugerida:{" "}
                                <span className="font-semibold text-gray-700">
                                    {sheet.uniqueValuesList[col]?.[0] ?? "—"}
                                </span>
                            </p>
                        </div>

                        <label className="flex items-center gap-2 mt-3 text-sm text-gray-700">
                            <input
                                type="checkbox"
                                className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                                onChange={(e) =>
                                    setCategorical((prev: any) => ({
                                        ...prev,
                                        [col]: {
                                            ...prev[col],
                                            fill_empty_with_mode: e.target.checked,
                                        },
                                    }))
                                }
                            />
                            Reemplazar vacíos (NaN) con la moda
                        </label>

                         <input
                            className="mt-3 w-full rounded-md border border-gray-300 px-3 py-2 text-sm
             text-gray-900 font-medium placeholder-gray-400
             focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Valores a reemplazar por la moda (ej: NULL, N/A)"
                            onChange={(e) =>
                                setCategorical((prev: any) => ({
                                    ...prev,
                                    [col]: {
                                        ...prev[col],
                                        replace_values: e.target.value
                                            .split(",")
                                            .map((v) => v.trim())
                                            .filter(Boolean),
                                    },
                                }))
                            }
                        />

                        

                    </div>
                ))}

                {/* NUMERICAS */}
                <h3 className="text-sm font-semibold text-gray-800 mt-6 mb-3">
                    Columnas numéricas
                </h3>

                {numericColumns.map((col) => {
                    const stats = numericSummary[col];
                    const strategy = numericConfig[col];

                    const iqr =
                        stats && stats.q3 !== undefined
                            ? stats.q3 - stats.q1
                            : 0;

                    const hasOutliers =
                        stats &&
                        (stats.min < stats.q1 - 1.5 * iqr ||
                            stats.max > stats.q3 + 1.5 * iqr);

                    return (
                        <div
                            key={col}
                            className="border border-gray-200 rounded-lg p-4 mb-3 bg-gray-50"
                        >
                            <div className="flex justify-between items-center mb-3">
                                <span className="font-medium text-gray-800">{col}</span>
                                <span className="text-xs text-gray-500">
                                    Recomendado:{" "}
                                    <span className="font-semibold text-blue-600">
                                        {hasOutliers ? "Mediana" : "Media"}
                                    </span>
                                </span>
                            </div>

                            <div className="flex gap-6">
                                <label className="flex items-center gap-2 text-sm text-gray-700">
                                    <input
                                        type="radio"
                                        name={`strategy-${col}`}
                                        checked={strategy === "mean"}
                                        className="text-blue-600 focus:ring-blue-500"
                                        onChange={() =>
                                            setNumericConfig((prev) => ({
                                                ...prev,
                                                [col]: "mean",
                                            }))
                                        }
                                    />
                                    Media
                                </label>

                                <label className="flex items-center gap-2 text-sm text-gray-700">
                                    <input
                                        type="radio"
                                        name={`strategy-${col}`}
                                        checked={strategy === "median"}
                                        className="text-blue-600 focus:ring-blue-500"
                                        onChange={() =>
                                            setNumericConfig((prev) => ({
                                                ...prev,
                                                [col]: "median",
                                            }))
                                        }
                                    />
                                    Mediana
                                </label>
                            </div>
                        </div>
                    );
                })}

                {/* ACTIONS */}
                <div className="flex justify-end gap-3 mt-8 border-t pt-4">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100"
                    >
                        Cancelar
                    </button>
                    <button
                        className="bg-blue-600 text-white px-5 py-2 text-sm rounded-md hover:bg-blue-700"
                        onClick={apply}
                    >
                        Limpiar
                    </button>
                </div>

            </div>
        </div>
    );

}
