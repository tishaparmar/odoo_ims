"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"

export function NotificationSettings() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>Configure how you receive notifications.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between space-x-2">
          <Label htmlFor="stock-alerts" className="flex flex-col space-y-1">
            <span>Low Stock Alerts</span>
            <span className="font-normal text-xs text-muted-foreground">
              Receive emails when items fall below reorder level.
            </span>
          </Label>
          <Switch id="stock-alerts" defaultChecked />
        </div>
        <div className="flex items-center justify-between space-x-2">
          <Label htmlFor="order-updates" className="flex flex-col space-y-1">
            <span>Order Updates</span>
            <span className="font-normal text-xs text-muted-foreground">
              Receive notifications about new orders and status changes.
            </span>
          </Label>
          <Switch id="order-updates" defaultChecked />
        </div>
        <div className="flex items-center justify-between space-x-2">
          <Label htmlFor="marketing-emails" className="flex flex-col space-y-1">
            <span>Marketing Emails</span>
            <span className="font-normal text-xs text-muted-foreground">
              Receive emails about new features and promotions.
            </span>
          </Label>
          <Switch id="marketing-emails" />
        </div>
      </CardContent>
      <CardFooter>
        <Button>Save preferences</Button>
      </CardFooter>
    </Card>
  )
}
