import React, { useEffect, useMemo, useState } from "react";

interface Props {
    sheetName: string;
    columns: string[];
    dataTypes: Record<string, string>;
    onClose: () => void;
    onApply: (payload: any) => Promise<void>;
}

export default function ColumnOperationModal({
    sheetName,
    columns,
    dataTypes,
    onClose,
    onApply,
}: Props) {
    const numericColumns = useMemo(
        () =>
            columns.filter(
                (col) =>
                    dataTypes[col]?.includes("int") ||
                    dataTypes[col]?.includes("float")
            ),
        [columns, dataTypes]
    );

    const [leftColumn, setLeftColumn] = useState("");
    const [operator, setOperator] = useState("+");

    const [useValue, setUseValue] = useState(false);
    const [rightColumn, setRightColumn] = useState("");
    const [rightValue, setRightValue] = useState<number | "">("");

    const [newColumnName, setNewColumnName] = useState("");
    const [insertAfter, setInsertAfter] = useState("");

    const [loading, setLoading] = useState(false);

    /* Nombre automático */
    useEffect(() => {
        if (!leftColumn) return;

        if (useValue && rightValue !== "") {
            setNewColumnName(`${leftColumn}_${operator}_${rightValue}`);
        } else if (!useValue && rightColumn) {
            setNewColumnName(`${leftColumn}_${operator}_${rightColumn}`);
        }
    }, [leftColumn, operator, rightColumn, rightValue, useValue]);

    /* Validación */
    const isValid =
        leftColumn &&
        operator &&
        (useValue ? rightValue !== "" : rightColumn) &&
        newColumnName;

    const handleApply = async () => {
        if (!isValid) return;

        const payload = {
            sheet_name: sheetName,
            left_column: leftColumn,
            operator,
            right_column: useValue ? null : rightColumn,
            right_value: useValue ? Number(rightValue) : null,
            new_column_name: newColumnName,
            insert_after: insertAfter || null,
        };

        try {
            setLoading(true);
            await onApply(payload);
            onClose();
        } catch (err) {
            console.error(err);
            alert("Error al aplicar la operación");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-xl p-6">

                <h2 className="text-lg font-semibold mb-4 text-gray-900">
                    Operación entre columnas – {sheetName}
                </h2>

                {/* Columna izquierda */}
                <div className="mb-3">
                    <label className="text-sm font-medium text-gray-900">Columna izquierda</label>
                    <select
                        className="w-full border border-gray-300 rounded p-2 mt-1 text-gray-900 bg-white placeholder-gray-400"
                        value={leftColumn}
                        onChange={(e) => setLeftColumn(e.target.value)}
                    >
                        <option value="" className="text-gray-400">Seleccionar columna</option>
                        {numericColumns.map((col) => (
                            <option key={col} value={col} className="text-gray-900">
                                {col}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Operador */}
                <div className="mb-3">
                    <label className="text-sm font-medium text-gray-900">Operador</label>
                    <select
                        className="w-full border border-gray-300 rounded p-2 mt-1 text-gray-900 bg-white"
                        value={operator}
                        onChange={(e) => setOperator(e.target.value)}
                    >
                        <option value="+">Suma (+)</option>
                        <option value="-">Resta (-)</option>
                        <option value="*">Multiplicación (*)</option>
                        <option value="/">División (/)</option>
                    </select>
                </div>

                {/* Tipo de operación */}
                <div className="flex gap-4 mb-3 text-gray-900">
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="radio"
                            checked={!useValue}
                            onChange={() => setUseValue(false)}
                            className="cursor-pointer"
                        />
                        Columna
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="radio"
                            checked={useValue}
                            onChange={() => setUseValue(true)}
                            className="cursor-pointer"
                        />
                        Valor
                    </label>
                </div>

                {/* Columna o valor derecho */}
                {!useValue ? (
                    <div className="mb-3">
                        <label className="text-sm font-medium text-gray-900">Columna derecha</label>
                        <select
                            className="w-full border border-gray-300 rounded p-2 mt-1 text-gray-900 bg-white placeholder-gray-400"
                            value={rightColumn}
                            onChange={(e) => setRightColumn(e.target.value)}
                        >
                            <option value="" className="text-gray-400">Seleccionar columna</option>
                            {numericColumns.map((col) => (
                                <option key={col} value={col} className="text-gray-900">
                                    {col}
                                </option>
                            ))}
                        </select>
                    </div>
                ) : (
                    <div className="mb-3">
                        <label className="text-sm font-medium text-gray-900">Valor numérico</label>
                        <input
                            type="number"
                            className="w-full border border-gray-300 rounded p-2 mt-1 text-gray-900 bg-white placeholder-gray-400"
                            value={rightValue}
                            onChange={(e) => setRightValue(e.target.valueAsNumber)}
                            placeholder="Ingrese un valor"
                        />
                    </div>
                )}

                {/* Nombre columna */}
                <div className="mb-3">
                    <label className="text-sm font-medium text-gray-900">Nombre nueva columna</label>
                    <input
                        className="w-full border border-gray-300 rounded p-2 mt-1 text-gray-900 bg-white placeholder-gray-400"
                        value={newColumnName}
                        onChange={(e) => setNewColumnName(e.target.value)}
                        placeholder="Nombre de la nueva columna"
                    />
                </div>

                {/* Insertar después */}
                <div className="mb-4">
                    <label className="text-sm font-medium text-gray-900">
                        Insertar después de (opcional)
                    </label>
                    <select
                        className="w-full border border-gray-300 rounded p-2 mt-1 text-gray-900 bg-white placeholder-gray-400"
                        value={insertAfter}
                        onChange={(e) => setInsertAfter(e.target.value)}
                    >
                        <option value="" className="text-gray-400">Al final</option>
                        {columns.map((col) => (
                            <option key={col} value={col} className="text-gray-900">
                                {col}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Botones */}
                <div className="flex justify-end gap-3">
                    <button
                        className="px-4 py-2 rounded bg-gray-300 text-gray-800 hover:bg-gray-400 transition-colors cursor-pointer"
                        onClick={onClose}
                    >
                        Cancelar
                    </button>

                    <button
                        className={`px-4 py-2 rounded text-white ${isValid
                            ? "bg-blue-600 hover:bg-blue-700"
                            : "bg-blue-300 cursor-not-allowed"
                            }`}
                        disabled={!isValid || loading}
                        onClick={handleApply}
                    >
                        {loading ? "Aplicando..." : "Aplicar"}
                    </button>
                </div>
            </div>
        </div>
    );

}
