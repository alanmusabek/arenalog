import { useEffect, useState } from "react";

// Returns `value`, but only after it stopped changing for `delay` ms.
// The search box uses it: the request is sent once the user stops typing.
export function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer); // the value changed again -> cancel the old timer
  }, [value, delay]);

  return debounced;
}
