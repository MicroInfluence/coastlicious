"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download, QrCode } from "lucide-react";

export function AdminQrCard({ defaultMenuUrl }: { defaultMenuUrl: string }) {
  const [targetUrl, setTargetUrl] = useState(defaultMenuUrl);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(targetUrl || defaultMenuUrl, {
      width: 640,
      margin: 2,
      color: {
        dark: "#4D3423",
        light: "#FFFFFF",
      },
    })
      .then((url: string) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        // Ignore invalid intermediate URL while typing
      });
    return () => {
      active = false;
    };
  }, [targetUrl, defaultMenuUrl]);

  function downloadQrPng() {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = "coast-menu-qr.png";
    link.click();
  }

  async function downloadPrintPoster() {
    const cleanQr = await QRCode.toDataURL(targetUrl || defaultMenuUrl, {
      width: 720,
      margin: 2,
      color: {
        dark: "#4D3423",
        light: "#FFFFFF",
      },
    });

    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 1600;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Warm COAST parchment background
    ctx.fillStyle = "#FAF7F2";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Outer border
    ctx.strokeStyle = "#5C1E2B";
    ctx.lineWidth = 10;
    ctx.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);

    function loadImage(src: string): Promise<HTMLImageElement> {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      });
    }

    try {
      const logoImg = await loadImage("/images/coast-logo.png");
      const logoH = 210;
      const logoW = Math.round((logoImg.width / logoImg.height) * logoH);
      ctx.drawImage(logoImg, Math.round((canvas.width - logoW) / 2), 82, logoW, logoH);
    } catch {
      ctx.fillStyle = "#4D3423";
      ctx.textAlign = "center";
      ctx.font = "600 96px Georgia, serif";
      ctx.fillText("COAST", 600, 210);
    }

    ctx.textAlign = "center";
    ctx.fillStyle = "#5C1E2B";
    ctx.font = "italic 42px Georgia, serif";
    ctx.fillText("A little escape, served fresh.", 600, 345);

    ctx.fillStyle = "#4D3423";
    ctx.font = "700 40px sans-serif";
    ctx.fillText("SCAN TO VIEW MENU & ORDER", 600, 435);

    // White QR card container
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(220, 485, 760, 760);
    ctx.strokeStyle = "#DFD3C0";
    ctx.lineWidth = 4;
    ctx.strokeRect(220, 485, 760, 760);

    const qrImg = await loadImage(cleanQr);
    ctx.drawImage(qrImg, 260, 525, 680, 680);

    ctx.fillStyle = "#5C1E2B";
    ctx.font = "600 32px sans-serif";
    ctx.fillText("No account needed · Order & Pay on your phone", 600, 1345);

    ctx.fillStyle = "#786557";
    ctx.font = "500 28px monospace";
    ctx.fillText((targetUrl || defaultMenuUrl).replace(/^https?:\/\//, ""), 600, 1415);

    const posterUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = posterUrl;
    link.download = "coast-menu-poster.png";
    link.click();
  }

  return (
    <div className="rounded-3xl border border-[#EDE5D8] bg-white p-6 space-y-4">
      <div className="flex items-center gap-2">
        <QrCode className="h-5 w-5 text-[#5C1E2B]" />
        <h2 className="font-serif-display text-2xl font-semibold text-[#4D3423]">
          In-Shop Menu QR Code
        </h2>
      </div>
      <p className="text-xs text-[#786557]">
        Print for tables or counter so walk-in guests scan straight into the menu.
      </p>

      <label className="block space-y-1 text-xs">
        <span className="font-medium text-[#4D3423]">Destination URL</span>
        <input
          type="url"
          value={targetUrl}
          onChange={(e) => setTargetUrl(e.target.value)}
          className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3 py-2 text-xs text-[#4D3423]"
        />
      </label>

      {qrDataUrl && (
        <div className="flex justify-center rounded-2xl border border-[#EDE5D8] bg-[#FAF7F2] p-5">
          <img src={qrDataUrl} alt="COAST Menu QR Code" className="h-52 w-52 rounded-xl bg-white p-2" />
        </div>
      )}

      <div className="grid gap-2.5 sm:grid-cols-2">
        <button
          type="button"
          onClick={downloadQrPng}
          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#DFD3C0] bg-[#FAF7F2] px-4 py-2.5 text-xs font-semibold text-[#4D3423] hover:border-[#5C1E2B]"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Download QR (PNG)</span>
        </button>
        <button
          type="button"
          onClick={() => void downloadPrintPoster()}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#5C1E2B] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#43131e]"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Download Print Poster</span>
        </button>
      </div>
    </div>
  );
}
