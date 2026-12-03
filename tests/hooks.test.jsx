import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useDebounce } from "../src/hooks/useDebounce";
import { useFetch } from "../src/hooks/useFetch";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import networkReducer from "../src/features/network/networkSlice";

// useFetch reads the online status from Redux, so it needs a store — but only the network
// slice (the full store would load Firebase, which has no keys in the CI test step).
const wrapper = ({ children }) => <Provider store={configureStore({ reducer: { network: networkReducer } })}>{children}</Provider>;

describe("useDebounce", () => {
  it("updates only after the delay", () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 300), { initialProps: { value: "a" } });
    rerender({ value: "ab" });
    rerender({ value: "abc" });
    expect(result.current).toBe("a");
    act(() => vi.advanceTimersByTime(300));
    expect(result.current).toBe("abc");
    vi.useRealTimers();
  });
});

describe("useFetch", () => {
  it("gives loading, then data", async () => {
    const { result } = renderHook(() => useFetch("k1", () => Promise.resolve(42)), { wrapper });
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.data).toBe(42));
    expect(result.current.loading).toBe(false);
  });

  it("ignores an old answer that arrives after a newer one", async () => {
    let finishSlow;
    const slow = () => new Promise((resolve) => (finishSlow = () => resolve("old")));
    const fast = () => Promise.resolve("new");

    const { result, rerender } = renderHook(({ key, fetcher }) => useFetch(key, fetcher), { initialProps: { key: "slow", fetcher: slow }, wrapper });
    rerender({ key: "fast", fetcher: fast });
    await waitFor(() => expect(result.current.data).toBe("new"));

    await act(async () => finishSlow()); // the slow, outdated answer arrives last
    expect(result.current.data).toBe("new");
  });

  it("keeps the error and can retry", async () => {
    const fetcher = vi.fn().mockRejectedValueOnce(new Error("boom")).mockResolvedValueOnce("ok");
    const { result } = renderHook(() => useFetch("k2", fetcher), { wrapper });
    await waitFor(() => expect(result.current.error?.message).toBe("boom"));
    act(() => result.current.refetch());
    await waitFor(() => expect(result.current.data).toBe("ok"));
  });
});
