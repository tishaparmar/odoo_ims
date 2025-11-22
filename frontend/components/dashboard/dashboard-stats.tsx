"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { ArrowDownToLine, ArrowUpFromLine, Package, AlertTriangle, TrendingUp, TrendingDown, Minus } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { Area, AreaChart, ResponsiveContainer } from "recharts"

interface StatsCardProps {
  title: string
  value: string
  description: string
  icon: React.ElementType
  trend?: "up" | "down" | "neutral"
  trendValue?: string
  className?: string
  index?: number
  chartData?: number[]
  chartColor?: string
}

// Simple sparkline chart component
function Sparkline({ data, color }: { data: number[]; color: string }) {
  const chartData = data.map((val, i) => ({ i, val }))

  return (
    <div className="h-[40px] w-[80px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <Area type="monotone" dataKey="val" stroke={color} fill={color} fillOpacity={0.2} strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

function CountUp({ value, duration = 2 }: { value: string; duration?: number }) {
  const [count, setCount] = useState("0")
  const numericValue = Number.parseInt(value.replace(/,/g, ""), 10)
  const isNumber = !isNaN(numericValue)

  useEffect(() => {
    if (!isNumber) {
      setCount(value)
      return
    }

    let startTime: number
    let animationFrame: number

    const updateCount = (timestamp: number) => {
      if (!startTime) startTime = timestamp
      const progress = timestamp - startTime
      const percentage = Math.min(progress / (duration * 1000), 1)

      const currentCount = Math.floor(numericValue * percentage)
      setCount(currentCount.toLocaleString())

      if (progress < duration * 1000) {
        animationFrame = requestAnimationFrame(updateCount)
      } else {
        setCount(value)
      }
    }

    animationFrame = requestAnimationFrame(updateCount)
    return () => cancelAnimationFrame(animationFrame)
  }, [value, duration, numericValue, isNumber])

  return <span>{count}</span>
}

function StatsCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  trendValue,
  className,
  index = 0,
  chartData,
  chartColor = "#8884d8",
}: StatsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <Card
        className={cn(
          "overflow-hidden border-border/50 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 group relative",
          className,
        )}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
          <CardTitle className="text-sm font-medium text-muted-foreground group-hover:text-primary transition-colors">
            {title}
          </CardTitle>
          <div
            className={cn(
              "rounded-xl p-2.5 transition-colors",
              trend === "down" && title === "Low Stock"
                ? "bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400"
                : "bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground shadow-sm",
            )}
          >
            <Icon className="h-4 w-4" />
          </div>
        </CardHeader>
        <CardContent className="relative z-10">
          <div className="flex justify-between items-end">
            <div>
              <div className="text-3xl font-bold tracking-tight">
                <CountUp value={value} />
              </div>
              <div className="flex items-center gap-2 mt-2">
                {trend && (
                  <div
                    className={cn(
                      "flex items-center text-xs font-medium px-1.5 py-0.5 rounded-md",
                      trend === "up"
                        ? "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                        : trend === "down"
                          ? "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400"
                          : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400",
                    )}
                  >
                    {trend === "up" ? (
                      <TrendingUp className="mr-1 h-3 w-3" />
                    ) : trend === "down" ? (
                      <TrendingDown className="mr-1 h-3 w-3" />
                    ) : (
                      <Minus className="mr-1 h-3 w-3" />
                    )}
                    {trendValue}
                  </div>
                )}
                <p className="text-xs text-muted-foreground truncate">{description}</p>
              </div>
            </div>

            {chartData && (
              <div className="mb-1">
                <Sparkline data={chartData} color={chartColor} />
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

export function DashboardStats() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatsCard
        title="To Receive"
        value="12"
        description="orders pending"
        icon={ArrowDownToLine}
        trend="down"
        trendValue="-2"
        index={0}
        chartData={[5, 8, 12, 10, 15, 12]}
        chartColor="#3b82f6" // blue
      />
      <StatsCard
        title="To Deliver"
        value="24"
        description="awaiting dispatch"
        icon={ArrowUpFromLine}
        trend="up"
        trendValue="+8"
        index={1}
        chartData={[10, 15, 12, 18, 20, 24]}
        chartColor="#22c55e" // green
      />
      <StatsCard
        title="Total SKUs"
        value="1,284"
        description="active products"
        icon={Package}
        trend="neutral"
        trendValue="+12"
        index={2}
        chartData={[1200, 1220, 1240, 1250, 1270, 1284]}
        chartColor="#f59e0b" // amber
      />
      <StatsCard
        title="Low Stock"
        value="7"
        description="requires attention"
        icon={AlertTriangle}
        trend="down"
        trendValue="-3"
        className="border-red-200/50 bg-red-50/30 dark:border-red-900/30 dark:bg-red-900/5"
        index={3}
        chartData={[12, 10, 8, 10, 8, 7]}
        chartColor="#ef4444" // red
      />
    </div>
  )
}
