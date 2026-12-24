"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { useDashboardTour } from "./DashboardTourProvider";
import {
  ChevronRight,
  ChevronLeft,
  X,
  Compass,
  Lightbulb,
  Building2,
  Calendar,
  BarChart3,
  TrendingUp,
  Table2,
  HelpCircle,
  CheckCircle2,
  LayoutGrid,
  Target,
  Briefcase,
  Lock,
  FileText,
  Search,
} from "lucide-react";

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
  bottom: number;
  right: number;
}

interface TooltipLayout {
  top: number;
  left: number;
  width: number;
  placement: "top" | "bottom" | "none";
  arrowLeft: number;
}

const VIEWPORT_MARGIN = 12;
const TARGET_GAP = 12;

export function InteractiveTourModal() {
  const {
    currentStepIndex,
    currentStep,
    totalSteps,
    nextStep,
    prevStep,
    skipTour,
    completeTour,
  } = useDashboardTour();

  const [targetRect, setTargetRect] = useState<TargetRect | null>(null);
  const [tooltipLayout, setTooltipLayout] = useState<TooltipLayout>({
    top: 80,
    left: VIEWPORT_MARGIN,
    width: 380,
    placement: "bottom",
    arrowLeft: 40,
  });
  const [isReady, setIsReady] = useState(false);

  const tooltipRef = useRef<HTMLDivElement>(null);
  const isWelcomeStep = currentStep.id === "welcome";
  const isLastStep = currentStepIndex === totalSteps - 1;

  const computeLayout = useCallback(
    (el: HTMLElement | null) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const tooltipWidth = Math.min(400, vw - VIEWPORT_MARGIN * 2);

      if (!el) {
        setTargetRect(null);
        setTooltipLayout({
          top: Math.max(VIEWPORT_MARGIN, Math.round((vh - 280) / 2)),
          left: Math.max(VIEWPORT_MARGIN, Math.round((vw - tooltipWidth) / 2)),
          width: tooltipWidth,
          placement: "none",
          arrowLeft: tooltipWidth / 2,
        });
        setIsReady(true);
        return;
      }

      const rect = el.getBoundingClientRect();
      const pad = 6;
      const computedRect: TargetRect = {
        top: Math.max(4, rect.top - pad),
        left: Math.max(4, rect.left - pad),
        width: rect.width + pad * 2,
        height: rect.height + pad * 2,
        bottom: Math.min(vh - 4, rect.bottom + pad),
        right: Math.min(vw - 4, rect.right + pad),
      };
      setTargetRect(computedRect);

      const measuredHeight = tooltipRef.current?.offsetHeight || 260;
      const spaceBelow = vh - computedRect.bottom - TARGET_GAP - VIEWPORT_MARGIN;
      const spaceAbove = computedRect.top - TARGET_GAP - VIEWPORT_MARGIN;

      let placement: "top" | "bottom" | "none" = "bottom";
      let top = computedRect.bottom + TARGET_GAP;

      if (spaceBelow >= measuredHeight || spaceBelow >= spaceAbove) {
        placement = "bottom";
        top = computedRect.bottom + TARGET_GAP;
        if (top + measuredHeight > vh - VIEWPORT_MARGIN) {
          top = vh - measuredHeight - VIEWPORT_MARGIN;
        }
      } else {
        placement = "top";
        top = computedRect.top - measuredHeight - TARGET_GAP;
        if (top < VIEWPORT_MARGIN) {
          top = VIEWPORT_MARGIN;
        }
      }

      top = Math.max(VIEWPORT_MARGIN, Math.min(vh - measuredHeight - VIEWPORT_MARGIN, top));

      // Align horizontally with target center, strictly clamped inside viewport
      const targetCenterX = computedRect.left + computedRect.width / 2;
      let left = targetCenterX - tooltipWidth / 2;
      left = Math.max(VIEWPORT_MARGIN, Math.min(vw - tooltipWidth - VIEWPORT_MARGIN, left));

      // Arrow position relative to tooltip left edge
      const rawArrowLeft = targetCenterX - left;
      const arrowLeft = Math.max(20, Math.min(tooltipWidth - 20, rawArrowLeft));

      setTooltipLayout({
        top: Math.round(top),
        left: Math.round(left),
        width: Math.round(tooltipWidth),
        placement,
        arrowLeft: Math.round(arrowLeft),
      });
      setIsReady(true);
    },
    []
  );

  const findTarget = useCallback((): HTMLElement | null => {
    if (isWelcomeStep || !currentStep.targetSelector) return null;
    const isVisible = (el: HTMLElement | null) => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };

    const primary = document.querySelector(currentStep.targetSelector) as HTMLElement | null;
    if (isVisible(primary)) return primary;

    if (currentStep.mobileTargetSelector) {
      const mobile = document.querySelector(currentStep.mobileTargetSelector) as HTMLElement | null;
      if (isVisible(mobile)) return mobile;
    }

    return null;
  }, [isWelcomeStep, currentStep]);

  // Reposition whenever step changes, scrolling only for non-sticky/non-header elements
  useEffect(() => {
    if (isWelcomeStep) {
      setTargetRect(null);
      setIsReady(true);
      return;
    }

    setIsReady(false);
    const el = findTarget();
    const isInsideHeader = el ? Boolean(el.closest("header")) : false;

    if (el && !isInsideHeader) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    const raf = requestAnimationFrame(() => computeLayout(el));
    const t1 = window.setTimeout(() => computeLayout(findTarget()), 220);
    const t2 = window.setTimeout(() => computeLayout(findTarget()), 480);

    const handleResizeOrScroll = () => computeLayout(findTarget());
    window.addEventListener("resize", handleResizeOrScroll);
    window.addEventListener("scroll", handleResizeOrScroll, true);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener("resize", handleResizeOrScroll);
      window.removeEventListener("scroll", handleResizeOrScroll, true);
    };
  }, [currentStepIndex, isWelcomeStep, findTarget, computeLayout]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        skipTour();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        nextStep();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prevStep();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [nextStep, prevStep, skipTour]);

  const renderStepIcon = () => {
    switch (currentStep.id) {
      case "branch-filter":
        return <Building2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />;
      case "nav-category-eksekutif":
        return <LayoutGrid className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />;
      case "nav-category-sosial":
        return <TrendingUp className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />;
      case "nav-category-riset":
        return <Target className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />;
      case "nav-category-kemitraan":
        return <Briefcase className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />;
      case "nav-pill-finance":
        return <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      case "nav-pill-proposal":
        return <FileText className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />;
      case "nav-button-search":
        return <Search className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />;
      case "date-range":
        return <Calendar className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />;
      case "kpi-metrics":
        return <BarChart3 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />;
      case "performance-chart":
        return <TrendingUp className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />;
      case "campaign-table":
        return <Table2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />;
      case "tour-help-button":
        return <HelpCircle className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />;
      default:
        return <Compass className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />;
    }
  };

  // =========================================================================
  // CASE 1: CLEAN WELCOME MODAL (No star icon, no eyebrow text above title)
  // =========================================================================
  if (isWelcomeStep) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Panduan Selamat Datang IMI"
        className="fixed inset-0 z-[99990] flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm"
      >
        <div className="w-full max-w-md bg-surface dark:bg-[#121E19] border border-[#124734]/20 dark:border-emerald-500/30 rounded-2xl shadow-2xl overflow-hidden p-6 relative">
          <button
            type="button"
            onClick={skipTour}
            className="absolute top-4 right-4 p-1.5 rounded-full text-foreground-muted hover:text-foreground hover:bg-surface-secondary transition-colors cursor-pointer"
            title="Lewati panduan (Esc)"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3.5 mb-4 pr-8">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/imi-icon.png"
              alt="Optik I See You"
              className="w-11 h-11 rounded-xl object-contain bg-white border border-[#124734]/15 shadow-xs shrink-0"
            />
            <h2 className="text-lg sm:text-xl font-bold text-foreground tracking-tight leading-snug">
              {currentStep.title.replace(/—|–/g, "-")}
            </h2>
          </div>

          <p className="text-sm text-foreground-secondary leading-relaxed mb-5">
            {currentStep.description.replace(/—|–/g, "-")}
          </p>

          <div className="grid grid-cols-2 gap-2.5 mb-6 text-xs text-foreground-secondary">
            <div className="p-2.5 rounded-xl bg-surface-secondary/70 border border-border/70 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#124734] dark:text-emerald-400 shrink-0" />
              <span className="font-medium">5 Cabang Terintegrasi</span>
            </div>
            <div className="p-2.5 rounded-xl bg-surface-secondary/70 border border-border/70 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#124734] dark:text-emerald-400 shrink-0" />
              <span className="font-medium">Audit Harian Sheets</span>
            </div>
            <div className="p-2.5 rounded-xl bg-surface-secondary/70 border border-border/70 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#124734] dark:text-emerald-400 shrink-0" />
              <span className="font-medium">GSC &amp; Antrian Cek Mata</span>
            </div>
            <div className="p-2.5 rounded-xl bg-surface-secondary/70 border border-border/70 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#124734] dark:text-emerald-400 shrink-0" />
              <span className="font-medium">Panduan Menu Lengkap</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-border/70 gap-3">
            <button
              type="button"
              onClick={skipTour}
              className="text-xs font-semibold text-foreground-muted hover:text-foreground transition-colors cursor-pointer"
            >
              Lewati
            </button>

            <button
              type="button"
              onClick={nextStep}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#124734] hover:bg-[#0E3829] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              <span>Mulai Panduan</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // CASE 2: VIEWPORT-CLAMPED SPOTLIGHT GUIDED WALKTHROUGH
  // =========================================================================
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Panduan Langkah ${currentStepIndex + 1}: ${currentStep.title}`}
      className="fixed inset-0 z-[99990] pointer-events-auto"
    >
      {/* SVG Mask Spotlight Dimming */}
      <svg className="fixed inset-0 w-full h-full pointer-events-none">
        <defs>
          <mask id="tour-spotlight-mask">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {targetRect && (
              <rect
                x={targetRect.left}
                y={targetRect.top}
                width={targetRect.width}
                height={targetRect.height}
                rx="12"
                ry="12"
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="rgba(10, 18, 14, 0.68)"
          mask="url(#tour-spotlight-mask)"
        />
      </svg>

      {/* Target Highlight Ring */}
      {targetRect && (
        <div
          className="fixed pointer-events-none rounded-xl border-2 border-emerald-400 shadow-[0_0_0_4px_rgba(16,185,129,0.2),0_0_24px_rgba(16,185,129,0.45)] transition-[top,left,width,height] duration-200 z-[99992]"
          style={{
            top: targetRect.top,
            left: targetRect.left,
            width: targetRect.width,
            height: targetRect.height,
          }}
        />
      )}

      {/* Floating Tooltip Card — strictly clamped inside viewport */}
      <div
        ref={tooltipRef}
        className={`fixed z-[99995] bg-surface dark:bg-[#121E19] border border-[#124734]/20 dark:border-emerald-500/40 rounded-2xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.28)] p-5 text-foreground overflow-y-auto transition-opacity duration-150 ${
          isReady ? "opacity-100" : "opacity-0"
        }`}
        style={{
          top: `${tooltipLayout.top}px`,
          left: `${tooltipLayout.left}px`,
          width: `${tooltipLayout.width}px`,
          maxHeight: "calc(100vh - 24px)",
        }}
      >
        {/* Pointer Arrow */}
        {targetRect && tooltipLayout.placement === "bottom" && (
          <div
            aria-hidden="true"
            className="absolute -top-2 w-4 h-4 rotate-45 bg-surface dark:bg-[#121E19] border-l border-t border-[#124734]/20 dark:border-emerald-500/40"
            style={{ left: `${tooltipLayout.arrowLeft - 8}px` }}
          />
        )}
        {targetRect && tooltipLayout.placement === "top" && (
          <div
            aria-hidden="true"
            className="absolute -bottom-2 w-4 h-4 rotate-45 bg-surface dark:bg-[#121E19] border-r border-b border-[#124734]/20 dark:border-emerald-500/40"
            style={{ left: `${tooltipLayout.arrowLeft - 8}px` }}
          />
        )}

        {/* Step Badge & Close */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center shrink-0">
              {renderStepIcon()}
            </span>
            <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 px-2.5 py-0.5 rounded-full border border-emerald-200/80 dark:border-emerald-500/25">
              Langkah {currentStepIndex + 1} / {totalSteps}
            </span>
          </div>

          <button
            type="button"
            onClick={skipTour}
            className="p-1 rounded-full text-foreground-muted hover:text-foreground hover:bg-surface-secondary transition-colors cursor-pointer"
            title="Tutup panduan (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Title */}
        <h3 className="text-[15px] font-bold text-foreground tracking-tight leading-snug mb-1.5">
          {currentStep.title.replace(/—|–/g, "-")}
        </h3>

        {/* Description */}
        <p className="text-xs text-foreground-secondary leading-relaxed mb-3">
          {currentStep.description.replace(/—|–/g, "-")}
        </p>

        {/* Sub-Items List */}
        {currentStep.subItems && currentStep.subItems.length > 0 && (
          <div className="space-y-1.5 my-3 max-h-48 overflow-y-auto pr-1">
            {currentStep.subItems.map((item, idx) => (
              <div
                key={idx}
                className="p-2 rounded-xl bg-surface-secondary/70 border border-border/60 flex items-start gap-2"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 mt-1.5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-semibold text-foreground block">
                    {item.label}
                  </span>
                  <span className="text-[10px] text-foreground-secondary leading-tight block">
                    {item.desc}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tip Box */}
        {currentStep.tip && (
          <div className="p-2.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-500/20 flex items-start gap-2 mb-4 text-[11px] text-foreground-secondary">
            <Lightbulb className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
            <span>{currentStep.tip.replace(/—|–/g, "-")}</span>
          </div>
        )}

        {/* Progress Dots & Navigation Buttons */}
        <div className="pt-3 border-t border-border/70 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 overflow-x-auto max-w-[140px] py-1">
            {Array.from({ length: totalSteps }).map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-200 shrink-0 ${
                  idx === currentStepIndex
                    ? "w-4 bg-[#124734] dark:bg-emerald-400"
                    : idx < currentStepIndex
                    ? "w-1.5 bg-[#124734]/40 dark:bg-emerald-400/40"
                    : "w-1.5 bg-border"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {currentStepIndex > 1 && (
              <button
                type="button"
                onClick={prevStep}
                className="p-1.5 rounded-lg border border-border text-foreground-secondary hover:text-foreground hover:bg-surface-secondary text-xs transition-colors cursor-pointer"
                title="Langkah sebelumnya (Panah Kiri)"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={isLastStep ? completeTour : nextStep}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-[#124734] hover:bg-[#0E3829] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
            >
              <span>{isLastStep ? "Selesai" : "Lanjut"}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
