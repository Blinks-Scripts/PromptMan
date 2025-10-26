import React, { useState, useEffect } from "react";
import Papa from "papaparse";

export const CSVImporter = ({data, handleSetData}: {data: any, handleSetData: (data: any) => void}) => {
  const [toggleElement, setToggleElement] = useState(false);

  useEffect(() => {
    if (data.length == 0) {
      setToggleElement(p => !p);
    }
  }, [data]);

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
      {
        toggleElement &&
        <input
          type="file"
          accept=".csv"
          onChange={handleFileChange}
        />
      }
      {
        !toggleElement &&
        <input
          type="file"
          accept=".csv"
          onChange={handleFileChange}
        />
      }
    </div>
  );
};
