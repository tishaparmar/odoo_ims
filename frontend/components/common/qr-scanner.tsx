"use client"

import { useState, useEffect, useRef } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { QrCode, Camera, RefreshCw, CheckCircle2, Smartphone } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

interface QRScannerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onScan: (result: string) => void
}

export function QRScanner({ open, onOpenChange, onScan }: QRScannerProps) {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null)
  const [scannedData, setScannedData] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  useEffect(() => {
    if (open) {
      startCamera()
    } else {
      stopCamera()
      setScannedData(null)
    }
    return () => {
      stopCamera()
    }
  }, [open])

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
      setHasPermission(true)
    } catch (err) {
      console.error("Failed to access camera", err)
      setHasPermission(false)
    }
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
  }

  const simulateScan = () => {
    // Hardcoded example as requested
    const mockResult = JSON.stringify({ type: "product", id: "demo123" }, null, 2)
    setScannedData(mockResult)
  }

  const handleConfirm = () => {
    if (scannedData) {
      onScan(scannedData)
      onOpenChange(false)
      setScannedData(null)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md border-border/60 bg-background/95 backdrop-blur-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5 text-primary" />
            Scan QR Code
          </DialogTitle>
          <DialogDescription>Align the QR code within the frame to scan.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-6 py-4">
          <AnimatePresence mode="wait">
            {!scannedData ? (
              <motion.div
                key="scanner"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="relative overflow-hidden rounded-3xl border-2 border-primary/20 bg-black shadow-2xl"
                style={{ width: "280px", height: "280px" }}
              >
                {hasPermission === true ? (
                  <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover opacity-80" />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-zinc-900 text-zinc-500">
                    <Camera className="mb-2 h-10 w-10 opacity-50" />
                    <span className="text-xs">Camera feed unavailable</span>
                  </div>
                )}

                {/* Scanning Overlay */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative h-48 w-48 rounded-2xl border-2 border-primary/50 shadow-[0_0_0_999px_rgba(0,0,0,0.6)]">
                    <div className="absolute inset-0 rounded-xl border border-primary/20" />
                    {/* Corner Markers */}
                    <div className="absolute -left-1 -top-1 h-6 w-6 border-l-4 border-t-4 border-primary" />
                    <div className="absolute -right-1 -top-1 h-6 w-6 border-r-4 border-t-4 border-primary" />
                    <div className="absolute -bottom-1 -left-1 h-6 w-6 border-b-4 border-l-4 border-primary" />
                    <div className="absolute -bottom-1 -right-1 h-6 w-6 border-b-4 border-r-4 border-primary" />

                    {/* Animated Scan Line */}
                    <motion.div
                      initial={{ top: 0, opacity: 0 }}
                      animate={{ top: "100%", opacity: [0, 1, 0] }}
                      transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                      className="absolute left-0 right-0 h-0.5 bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]"
                    />
                  </div>
                </div>

                <div className="absolute bottom-4 left-0 right-0 text-center">
                  <p className="text-xs font-medium text-white/80 shadow-black drop-shadow-md">Scanning...</p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center rounded-3xl border border-border/60 bg-card p-6 shadow-lg"
                style={{ width: "280px", height: "280px" }}
              >
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                  <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
                </div>
                <h3 className="mb-2 text-lg font-semibold text-foreground">Scan Successful!</h3>
                <div className="w-full rounded-lg bg-muted/50 p-3">
                  <pre className="overflow-auto text-xs font-mono text-muted-foreground">{scannedData}</pre>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex w-full max-w-[280px] flex-col gap-2">
            {!scannedData ? (
              <Button onClick={simulateScan} size="lg" className="w-full shadow-lg shadow-primary/20">
                <Smartphone className="mr-2 h-4 w-4" />
                Simulate Scan
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setScannedData(null)} className="flex-1">
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Rescan
                </Button>
                <Button onClick={handleConfirm} className="flex-1 shadow-lg shadow-primary/20">
                  Use This Value
                </Button>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
