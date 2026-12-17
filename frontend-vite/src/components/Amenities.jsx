import { Wifi, Snowflake, Tv, Coffee, Wine, Bath, TreePalm } from 'lucide-react'

const ICONS = {
  wifi: { Icon: Wifi, label: 'Wi-Fi' },
  ac: { Icon: Snowflake, label: 'AC' },
  tv: { Icon: Tv, label: 'TV' },
  breakfast: { Icon: Coffee, label: 'Breakfast' },
  minibar: { Icon: Wine, label: 'Mini Bar' },
  jacuzzi: { Icon: Bath, label: 'Jacuzzi' },
  balcony: { Icon: TreePalm, label: 'Balcony' },
}

export default function Amenities({ list }) {
  return (
    <div className="amenities">
      {list.map((key) => {
        const item = ICONS[key]
        if (!item) return null
        const { Icon, label } = item
        return (
          <div key={key} className="amenity" title={label}>
            <Icon size={14} />
            <span>{label}</span>
          </div>
        )
      })}
    </div>
  )
}
