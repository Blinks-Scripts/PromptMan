import React, { useState } from "react";
import Papa from "papaparse";

export const CSVImporter = ({data, handleSetData}: {data: any, handleSetData: (data: any) => void}) => {

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true, // assumes first row is headers
      skipEmptyLines: true,
      complete: (results: any) => {
        console.log("Parsed CSV:", results.data);
        handleSetData(results.data);
      },
    });
  };

  return (
    <div className="p-4">
      <input
        type="file"
        accept=".csv"
        onChange={handleFileChange}
      />
      {/* {data.length > 0 && (
        <pre className="mt-4 bg-gray-100 p-2 rounded text-xs">
          {JSON.stringify(data, null, 2)}
        </pre>
      )} */}
    </div>
  );
};
