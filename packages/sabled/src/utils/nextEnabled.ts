/** Walk once around a list, starting at the first or last row when no row is active. */
export function nextEnabled(
  options: readonly { disabled?: boolean }[],
  from: number,
  step: 1 | -1,
) {
  let index = from < 0 && step < 0 ? 0 : from;
  for (let i = 0; i < options.length; i++) {
    index = (index + step + options.length) % options.length;
    if (!options[index].disabled) return index;
  }
  return -1;
}
