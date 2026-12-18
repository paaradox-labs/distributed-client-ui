
"use client"

import { useEffect } from 'react'
import { Tenant } from '@/lib/types';
import { SelectTrigger, SelectValue, SelectContent, SelectGroup, SelectItem, Select } from '../ui/select'
import { useRouter, useSearchParams } from 'next/navigation';

const TenantSelector = ({restaurants}: {restaurants: {data: Tenant[]}}) => {
    const router = useRouter();
    const searchParams = useSearchParams()
    // The URL is the single source of truth for the selected tenant, so no
    // local state is needed and the effect below never calls setState.
    const value = searchParams.get("restaurantId") ?? ""

    useEffect(() => {
        const urlId = searchParams.get("restaurantId")
        const storedId = localStorage.getItem('restaurantId')
        if (urlId && restaurants.data.some(restaurant => String(restaurant.id) === urlId)) {
            localStorage.setItem('restaurantId', urlId)
            document.cookie = `restaurantId=${encodeURIComponent(urlId)}; path=/; max-age=2592000`
        } else if (storedId && !urlId && restaurants.data.some(restaurant => String(restaurant.id) === storedId)) {
            // Effects should update external systems; the URL here acts as
            // one. The Select re-renders from the updated searchParams.
            const params = new URLSearchParams(searchParams.toString())
            params.set('restaurantId', storedId)
            router.replace(`?${params.toString()}`)
        }
    }, [searchParams, router, restaurants.data])

    const handleValueChange = (value:string) => {
        localStorage.setItem('restaurantId', value)
        document.cookie = `restaurantId=${value}; path=/; max-age=${60 * 60 * 24 * 30}`
        router.push(`/?restaurantId=${value}`)
    }

  return (
         <Select value={value} onValueChange={handleValueChange}>
            <SelectTrigger aria-label="Restaurant" className="max-w-[31vw] sm:max-w-52 text-xs sm:text-sm [&_[data-slot=select-value]]:truncate">
              <SelectValue placeholder="Restaurant" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {
                  restaurants.data.map((restaurant) => {
                    return <SelectItem key={restaurant.id} value={String(restaurant.id)}>{restaurant.name}</SelectItem>
                  })
                }
              </SelectGroup>
            </SelectContent>
          </Select>
  )
}

export default TenantSelector