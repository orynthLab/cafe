"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { LoadingScreen } from "@/components/loading/loading-screen";

export function LoadingScreenPreview() {
  const [visible, setVisible] = useState(false);

  function handlePreview() {
    setVisible(true);
    window.setTimeout(() => setVisible(false), 2500);
  }

  return (
    <>
      <Button onClick={handlePreview}>Preview loading screen</Button>
      {visible && (
        <LoadingScreen progress={70} message="Preparing your table..." />
      )}
    </>
  );
}
