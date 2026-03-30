import { useEffect } from "react";

export const useAutoScroll = (ref, dependency) => {
  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: "smooth" });
  }, [dependency]);
};
