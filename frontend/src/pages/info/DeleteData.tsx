import { ConfirmButton } from '../../components/ConfirmButton';

/** Removes everything this app saved in the browser, then starts again. */
export function DeleteData() {
  return (
    <><p>This removes every project you made, every change to the samples and your light or dark choice from this browser. It cannot be undone.</p>
      <ConfirmButton label="Delete everything" ask="Delete it all for good?" onConfirm={() => {
        dispatchEvent(new Event('clarityai-delete'));
        try { localStorage.removeItem('clarityai-1'); localStorage.removeItem('clarityai-theme'); Object.keys(sessionStorage).filter((k) => k.startsWith('clarityai-')).forEach((k) => sessionStorage.removeItem(k)); } catch { /* nothing was saved */ }
        location.replace(location.pathname);
      }} /></>
  );
}
