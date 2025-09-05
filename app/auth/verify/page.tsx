import { Suspense } from 'react'
import { VerifyEmailContent } from '@/components/auth/verify-email-content'

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 dark:from-emerald-950 dark:to-blue-950">
      <div className="container mx-auto px-4 py-8">
        <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
          <div className="w-full max-w-md">
            <Suspense fallback={<VerificationLoading />}>
              <VerifyEmailContent />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  )
}

function VerificationLoading() {
  return (
    <div className="space-y-6 text-center">
      <div className="mx-auto w-16 h-16 bg-emerald-600 rounded-2xl flex items-center justify-center mb-4 animate-pulse">
        <div className="w-8 h-8 bg-white rounded opacity-75"></div>
      </div>
      <div className="space-y-2">
        <div className="h-6 bg-gray-300 rounded animate-pulse"></div>
        <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
      </div>
    </div>
  )
}
