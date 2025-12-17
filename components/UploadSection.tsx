// components/UploadSection.tsx
import React, { useRef } from "react";

interface Props {
  onFileSelected: (file: File) => void;
}

export default function UploadSection({ onFileSelected }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) {
      onFileSelected(e.target.files[0]);
    }
  };

  return (
    <div className="mb-8">
      <div
        id="drop-zone"
        className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center bg-white cursor-pointer"
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="space-y-4">

          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
            </svg>
          </div>

          <div>
            <p className="text-lg text-gray-600 mb-2">
              Arrastra tu archivo Excel aquí o haz clic para seleccionar
            </p>
            <p className="text-sm text-gray-500">Formatos soportados: .xlsx, .xls</p>
          </div>

          <button
            className="inline-flex items-center px-6 py-3 text-white bg-green-600 rounded-md hover:bg-green-700"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
            </svg>
            Seleccionar Archivo
          </button>
        </div>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        accept=".xlsx,.xls"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
