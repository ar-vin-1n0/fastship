import { useState, type FormEvent } from "react"
import { isAxiosError } from "axios"
import { Link, useNavigate } from "react-router"
import { toast } from "sonner"

import { Button } from "~/components/ui/button"
import { Card, CardContent } from "~/components/ui/card"
import { Input } from "~/components/ui/input"
import { Label } from "~/components/ui/label"
import type { UserType } from "~/contexts/AuthContext"
import api from "~/lib/api"
import { cn } from "~/lib/utils"

function registrationErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    if (!error.response) {
      return "Could not reach the server. Please check your connection and try again."
    }

    const responseData: unknown = error.response.data
    if (typeof responseData === "object" && responseData !== null && "detail" in responseData) {
      const { detail } = responseData

      if (typeof detail === "string") {
        return detail
      }

      if (Array.isArray(detail)) {
        const messages = detail.flatMap((item: unknown) => {
          if (typeof item === "object" && item !== null && "msg" in item && typeof item.msg === "string") {
            return [item.msg]
          }
          return []
        })

        if (messages.length > 0) {
          return messages.join(". ")
        }
      }
    }
  }

  return "Could not create your account. Please try again."
}

function parseZipCodes(value: string): number[] | null {
  const entries = value.split(",").map((entry) => entry.trim())
  if (entries.length === 0 || entries.some((entry) => !/^\d+$/.test(entry))) {
    return null
  }

  const zipCodes = entries.map(Number)
  return zipCodes.every(Number.isSafeInteger) ? zipCodes : null
}

export function SignupForm({
  className,
  user,
  ...props
}: { user: UserType } & React.ComponentProps<"div">) {
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isSeller = user === "seller"
  const accountType = isSeller ? "Seller" : "Delivery Partner"

  async function registerAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = formData.get("name")?.toString().trim()
    const email = formData.get("email")?.toString().trim()
    const password = formData.get("password")?.toString()

    if (!name || !email || !password) {
      toast.error("Please complete all required fields.")
      return
    }

    let submitSignup: () => Promise<unknown>

    if (isSeller) {
      const address = formData.get("address")?.toString().trim()
      const zipCodeValue = formData.get("zip_code")?.toString() ?? ""
      const zipCode = Number(zipCodeValue)

      if (!address || !zipCodeValue || !Number.isSafeInteger(zipCode) || zipCode < 0) {
        toast.error("Enter a valid address and ZIP code.")
        return
      }

      submitSignup = () =>
        api.seller.registerSeller({
          name,
          email,
          password,
          address,
          zip_code: zipCode,
        })
    } else {
      const zipCodesValue = formData.get("serviceable_zip_codes")?.toString() ?? ""
      const capacityValue = formData.get("max_handling_capacity")?.toString() ?? ""
      const serviceableZipCodes = parseZipCodes(zipCodesValue)
      const maxHandlingCapacity = Number(capacityValue)

      if (!serviceableZipCodes || serviceableZipCodes.length === 0) {
        toast.error("Enter serviceable ZIP codes separated by commas.")
        return
      }

      if (
        !capacityValue ||
        !Number.isSafeInteger(maxHandlingCapacity) ||
        maxHandlingCapacity < 1
      ) {
        toast.error("Enter a valid handling capacity greater than zero.")
        return
      }

      submitSignup = () =>
        api.partner.registerDeliveryPartner({
          name,
          email,
          password,
          serviceable_zip_codes: serviceableZipCodes,
          max_handling_capacity: maxHandlingCapacity,
        })
    }

    setIsSubmitting(true)
    try {
      await submitSignup()
      toast.success("Account created. Check your email to verify it before logging in.")
      navigate(`/${user}/login`)
    } catch (error) {
      toast.error(registrationErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form className="p-6 md:p-8" onSubmit={registerAccount}>
            <div className="flex flex-col gap-6">
              <div className="flex flex-col items-center text-center">
                <h1 className="text-2xl font-bold">Create your {accountType} account</h1>
                <p className="text-muted-foreground text-balance">
                  Join FastShip to get started
                </p>
              </div>
              <div className="grid gap-3">
                <Label htmlFor="signup-name">Full name</Label>
                <Input id="signup-name" name="name" autoComplete="name" required />
              </div>
              <div className="grid gap-3">
                <Label htmlFor="signup-email">Email</Label>
                <Input
                  id="signup-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="m@example.com"
                  required
                />
              </div>
              <div className="grid gap-3">
                <Label htmlFor="signup-password">Password</Label>
                <Input
                  id="signup-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                />
              </div>
              {isSeller ? (
                <>
                  <div className="grid gap-3">
                    <Label htmlFor="signup-address">Address</Label>
                    <Input id="signup-address" name="address" autoComplete="street-address" required />
                  </div>
                  <div className="grid gap-3">
                    <Label htmlFor="signup-zip-code">ZIP code</Label>
                    <Input
                      id="signup-zip-code"
                      name="zip_code"
                      type="number"
                      min="0"
                      step="1"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      required
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="grid gap-3">
                    <Label htmlFor="signup-serviceable-zip-codes">Serviceable ZIP codes</Label>
                    <Input
                      id="signup-serviceable-zip-codes"
                      name="serviceable_zip_codes"
                      placeholder="e.g. 11001, 11002"
                      inputMode="numeric"
                      required
                    />
                    <p className="text-muted-foreground text-sm">
                      Separate codes with commas; each ZIP code must be supported by FastShip.
                    </p>
                  </div>
                  <div className="grid gap-3">
                    <Label htmlFor="signup-max-handling-capacity">Maximum handling capacity</Label>
                    <Input
                      id="signup-max-handling-capacity"
                      name="max_handling_capacity"
                      type="number"
                      min="1"
                      step="1"
                      required
                    />
                  </div>
                </>
              )}
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Creating account..." : "Sign up"}
              </Button>
              <div className="text-center text-sm">
                Already have an account?{" "}
                <Link to={`/${user}/login`} className="underline underline-offset-4">
                  Log in
                </Link>
              </div>
            </div>
          </form>
          <div className="bg-muted relative hidden md:block">
            <img
              src="/rider.jpeg"
              alt="Delivery rider on a scooter"
              className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
