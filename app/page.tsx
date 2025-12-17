"use client";

import { useState } from "react";
import Header from "@/components/Header";
import UploadSection from "@/components/UploadSection";
import SummarySection from "@/components/SummarySection";

export default function Page() {
  const [file, setFile] = useState<File | null>(null);

  const [fileName, setFileName] = useState<string>("");
  const [fileSize, setFileSize] = useState<string>("");
  const [sheets, setSheets] = useState<any[]>([]);


  const sendToBackend = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("http://localhost:8000/analyze", {
      method: "POST",
      body: formData,
    });


    const data = await res.json();
    setFileName(data.file_name);
    setFileSize(data.file_size);
    setSheets(data.sheets);
    console.log(data);

  };

  const handleFileSelected = async (f: File) => {
    setFile(f);
    await sendToBackend(f);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">

        {!file && <UploadSection onFileSelected={handleFileSelected} />}

        {sheets.length > 0 && (
          <SummarySection
            fileName={fileName}
            fileSize={fileSize}
            sheets={sheets}
            onSheetUpdate={(updatedSheet) => {
              setSheets((prev) =>
                prev.map((s) =>
                  s.name === updatedSheet.name ? updatedSheet : s
                )
              );
            }}
          />
        )}


      </main>
    </div>
  );
}

