"use client"

import { useState, useEffect } from "react"
import { PageContainer } from "@/components/layout/page-container"
import { PageHeader } from "@/components/layout/page-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { QrCode, History, ArrowRight } from "lucide-react"
import { QRScanner } from "@/components/common/qr-scanner"
import { motion } from "framer-motion"

export default function ScanPage() {
  const [isScannerOpen, setIsScannerOpen] = useState(false)
  const [lastScan, setLastScan] = useState<string | null>(null)

  // Auto-open scanner when visiting the page for the first time
  useEffect(() => {
    const timer = setTimeout(() => setIsScannerOpen(true), 500)
    return () => clearTimeout(timer)
  }, [])

  const handleScan = (result: string) => {
    setLastScan(result)
    // Here you would typically route to the relevant page or perform an action
    console.log("Scanned result:", result)
  }

  return (
    <PageContainer>
      <PageHeader title="Scan QR Code" description="Scan products, locations, or documents to quickly access them." />

      <div className="grid gap-6 md:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <Card className="h-full border-primary/20 shadow-lg shadow-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <QrCode className="h-5 w-5 text-primary" />
                Scanner
              </CardTitle>
              <CardDescription>
                Use your camera to scan QR codes for products, locations, or operations.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center py-10">
              <div className="mb-6 rounded-full bg-primary/10 p-6">
                <QrCode className="h-12 w-12 text-primary" />
              </div>
              <Button
                size="lg"
                onClick={() => setIsScannerOpen(true)}
                className="w-full max-w-xs text-lg h-12 shadow-xl shadow-primary/20"
              >
                Open Scanner
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5 text-muted-foreground" />
                Last Scan Result
              </CardTitle>
              <CardDescription>The most recent item you scanned.</CardDescription>
            </CardHeader>
            <CardContent>
              {lastScan ? (
                <div className="space-y-4">
                  <div className="rounded-lg bg-muted p-4 font-mono text-sm">{lastScan}</div>
                  <div className="flex gap-2">
                    <Button variant="secondary" className="w-full">
                      View Details <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
                  <p>No recent scans</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <QRScanner open={isScannerOpen} onOpenChange={setIsScannerOpen} onScan={handleScan} />
    </PageContainer>
  )
}
