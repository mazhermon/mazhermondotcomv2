'use client'

import Nav from '@/components/layout/Nav'
import MazFaceRow from '@/components/face/MazFaceRow'
import ScrollHint from '@/components/layout/ScrollHint'
import AboutSection from '@/components/about/AboutSection'
import ProjectSection from '@/components/sections/ProjectSection'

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
      <ProjectSection
        title="Conference Talk Archive"
        url="#"
        background="#2E6B58"
      >
        <p>
          A curated record of talks and workshops from years of speaking at
          international web conferences. Built to make sessions searchable,
          watchable, and shareable.
        </p>
      </ProjectSection>
      <ProjectSection
        title="Interactive Web Experiments"
        url="#"
        background="#C83040"
      >
        <p>
          A collection of creative front-end experiments pushing the limits of
          CSS, SVG, and browser APIs. Each one started as a question: what
          happens if you do this?
        </p>
      </ProjectSection>
    </>
  )
}
