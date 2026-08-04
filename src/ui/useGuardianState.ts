import { useEffect, useState } from "react";
import type { GuardianState } from "../shared/types";
import { send } from "./shared";

/** Loads the single extension state shared by every extension page. */
export function useGuardianState(): [GuardianState | undefined, (state: GuardianState) => void] {
  const [state, setState] = useState<GuardianState>();

  useEffect(() => {
    void send<GuardianState>({ type: "get-state" }).then(setState);
  }, []);

  return [state, setState];
}
