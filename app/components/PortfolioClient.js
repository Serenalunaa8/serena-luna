"use client";

import { useEffect, useRef } from "react";
import { PORTFOLIO_HTML } from "../data/portfolioHtml";
import { ME, STATS, SKILLS, WORK, TOOLS } from "../data/portfolioData";
import { initPortfolio } from "../lib/initPortfolio";

export default function PortfolioClient() {
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    initPortfolio({ ME, STATS, SKILLS, WORK, TOOLS });
  }, []);

  return (
    <div
      dangerouslySetInnerHTML={{ __html: PORTFOLIO_HTML }}
      suppressHydrationWarning
    />
  );
}
