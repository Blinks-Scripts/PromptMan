import React, { useState, useEffect } from "react";
import Papa from "papaparse";
import { ButtonBorderWrapper } from "./ButtonBorderWrapper";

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
  const handleButtonClick = () => {
    const fileInput = document.createElement('input');
    fileInput.setAttribute('type', 'file');
    fileInput.setAttribute('accept', '.csv');
    fileInput.addEventListener('change', (e) => handleFileChange(e as unknown as React.ChangeEvent<HTMLInputElement>));
    fileInput.click();
  };

  return (
    <div className="p-4">
      <ButtonBorderWrapper>
      <button
        className="button"
        onClick={handleButtonClick}
      >
        Import CSV file
      </button>
      </ButtonBorderWrapper>
    </div>
  );
};
