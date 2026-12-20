// only touches the page when the text really changes, so it's fine to call every frame
export function write(ref, text) {
  if (ref?.current && ref.current.textContent !== text) ref.current.textContent = text
}
