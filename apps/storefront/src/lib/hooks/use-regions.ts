import { useQuery } from "@tanstack/react-query"
import { queryKeys } from "@/lib/utils/query-keys"
import { listRegions } from "@/lib/data/regions"

export const useRegions = ({ fields }: { fields?: string } = {}) => {
  return useQuery({
    queryKey: queryKeys.regions.list(),
    queryFn: async () => {
      const regions = await listRegions({ fields })
      return regions
    },
  })
}

export const useRegion = ({
  country_code,
  fields,
}: {
  country_code: string
  fields?: string
}) => {
  return useQuery({
    queryKey: queryKeys.regions.detail(country_code),
    queryFn: async () => {
      const regions = await listRegions({ fields })
      return (
        regions.find((region) =>
          region.countries?.some(
            (country) => country.iso_2 === country_code.toLowerCase()
          )
        ) || null
      )
    },
  })
}
