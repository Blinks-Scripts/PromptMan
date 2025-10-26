
export function onDoubleClick(fn: (e: React.MouseEvent<HTMLDivElement>) => any, delay = 250) {
  let clickTimeout: number | NodeJS.Timeout | null = null;
  return (e: React.MouseEvent<HTMLDivElement>) => {
    if (clickTimeout) {
      clearTimeout(clickTimeout);
      clickTimeout = null;
      return fn(e); // execute on double-click
    } else {
      clickTimeout = setTimeout(() => {
        clickTimeout = null;
      }, delay);
    }
  };
}