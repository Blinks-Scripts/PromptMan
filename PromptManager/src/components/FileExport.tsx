import { Prompt, PromptCategory } from "../popup/PopupApp";
import { ButtonBorderWrapper } from "./ButtonBorderWrapper";

/**
 * Exports an object as a .csv
 * @param param0
 */
export const CSVExporter = ({data}: {data: {[key in PromptCategory]: Prompt[]}}) => {
  return (
    <div className="p-4">
      <ButtonBorderWrapper>
        <button
          className="button"
          onClick={() => {
            let csv = `title,prompt,type\n`;
            csv +=
              Object.entries(data).map(([key, value]) => {
                if ( value.length === 0  || !key ) return '';
                return  (
                  value.map((prompt) =>
                    `${prompt.title},${prompt.prompt},${key}\n`
                  ).join('')
                );
              }).join('');
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'data.csv';
            a.click();
            URL.revokeObjectURL(url);
          }}
        >
          Export to CSV
        </button>
      </ButtonBorderWrapper>
    </div>
  );
}