export type SceneKind = 'campus' | 'demo' | 'studio' | 'shop' | 'workbench'
export type Destination = {
  id: SceneKind
  label: string
  title: string
  period: string
  story: string
  position: [number, number]
  view: [number, number, number]
  focusHeight: number
  desktopViewOffset?: number
  width: number
}

// Active panel measured on the normalized LG C9 mesh, just forward of its glass.
export const panelCenter = { y: 0.797, z: 0.148 }

const imageBase = import.meta.env.BASE_URL + 'images/journey/'
export const hackathonPhotos = [
  { src: imageBase + 'team-session.jpg', alt: 'Teammates sharing a table with open laptops.' },
  { src: imageBase + 'workshop.jpg', alt: 'Two participants working side by side at computers during a workshop.' },
]

export const destinations: Destination[] = [
  {
    id: 'campus', label: 'Education', title: 'Starting at PUP', period: '2022 onward · Manila',
    story: 'I studied information and communication technology at the Polytechnic University of the Philippines. In 2024, I stayed at PUP Manila to pursue computer science.',
    position: [-5, 1.6], view: [0.912, 0.6, 2.91], focusHeight: 0.65, width: 2.52,
  },
  {
    id: 'studio', label: 'Experience', title: 'Working in production', period: 'Freelance since 2023',
    story: 'I started building web and mobile apps for clients in 2023. As a full-stack intern on Marion from July to October 2026, I worked on everything from sign-in to the content calendar.',
    position: [-3.2, -2.3], view: [-2.8, 1.043, 0.833], focusHeight: 0.82, width: 2,
  },
  {
    id: 'demo', label: 'Hackathons', title: 'Hackathons', period: 'Stock photo preview',
    story: '',
    position: [0.2, 0.75], view: [2.548, 0.676, -1.534], focusHeight: 0.86, width: 2.7,
  },
  {
    id: 'shop', label: 'Co-founder', title: 'On the other side of the counter', period: 'Co-founder · Kalinga Spa and Laundry King MNL',
    story: 'As a co-founder, I build for the people on both sides of the counter. At Kalinga Spa, an appointment has to make sense to the customer booking it and to the staff managing the day.',
    position: [2.9, -2.25], view: [-2.75, 1.18, -1.6], focusHeight: 0.92, desktopViewOffset: 0.25, width: 2,
  },
  {
    id: 'workbench', label: 'Startups', title: 'Building startups that solve real problems', period: 'Now · With my team',
    story: 'My team and I build startups around problems we see firsthand. We try ideas, learn from the ones that fall short, and use that experience to decide what to build next.',
    position: [5, 1.8], view: [1.68, 0.912, -2.964], focusHeight: 0.73, width: 2.69,
  },
]

export function smooth(t: number) {
  const x = Math.max(0, Math.min(1, t))
  return x * x * (3 - 2 * x)
}

// A travel interval followed by a dwell at each destination. The last dwell lasts to the exit.
export const routeStart = 0.25

export function itinerary(progress: number) {
  const step = 0.67 / destinations.length
  const position = Math.max(0, (progress - routeStart) / step)
  const index = Math.min(destinations.length - 1, Math.floor(position))
  const local = position - index
  const opacity =
    smooth((local - 0.43) / 0.06) * (index === destinations.length - 1 ? 1 : smooth((1 - local) / 0.1))
  return { index, local, travel: smooth(local / 0.43), note: local >= 0.43 ? index : -1, opacity }
}

export function screenFocus(index: number, local: number) {
  return destinations[index].id === 'demo'
    ? smooth((local - 0.28) / 0.26) * (1 - smooth((local - 0.90) / 0.10))
    : 0
}
