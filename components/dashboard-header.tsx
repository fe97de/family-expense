"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useRouter } from "next/navigation"
import { Crown } from "lucide-react"

export function DashboardHeader() {
  const [user, setUser] = useState<{ name: string; email: string } | null>(null)
  const [subscription, setSubscription] = useState<"free" | "premium" | "family">("free")
  const router = useRouter()

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (userData) {
      setUser(JSON.parse(userData))
    } else {
      router.push("/")
    }

    // Get subscription status from localStorage or API
    const subData = localStorage.getItem("subscription")
    if (subData) {
      setSubscription(JSON.parse(subData).plan)
    }
  }, [router])

  const handleSignOut = () => {
    localStorage.removeItem("user")
    localStorage.removeItem("subscription")
    router.push("/")
  }

  const planColors = {
    free: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
    premium: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200",
    family: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  }

  const planNames = {
    free: "Gratuito",
    premium: "Premium",
    family: "Familiar",
  }

  if (!user) return null

  return (
    <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">FamilyExpense</h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">Hola, {user.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Badge className={`${planColors[subscription]} flex items-center gap-1`}>
                {subscription !== "free" && <Crown className="w-3 h-3" />}
                {planNames[subscription]}
              </Badge>
              {subscription === "free" && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push("/subscription")}
                  className="text-emerald-600 border-emerald-600 hover:bg-emerald-50"
                >
                  Actualizar
                </Button>
              )}
            </div>

            <Avatar>
              <AvatarFallback className="bg-emerald-100 text-emerald-700">
                {user.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <Button variant="outline" size="sm" onClick={handleSignOut}>
              Salir
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}
