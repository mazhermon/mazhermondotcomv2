'use client'

import Nav from '@/components/layout/Nav'
import MazFaceRow from '@/components/face/MazFaceRow'
import ScrollHint from '@/components/layout/ScrollHint'
import AboutSection from '@/components/about/AboutSection'

export default function Home() {
  return (
    <>
      <h1 className="visually-hidden">
        Portfolio site for Maz Hermon, front-end web developer.
      </h1>
      <Nav />
      <MazFaceRow />
      <ScrollHint />
      <AboutSection />
    </>
  )
}
